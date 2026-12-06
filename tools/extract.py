"""Extract XAT questions as cropped images + metadata from Cracku PDFs."""
import json, re, sys, os, io
import pymupdf
from PIL import Image

SRC = sys.argv[1]   # dir with YEAR.pdf
OUT = sys.argv[2]   # output dir (site/data)
YEARS = [int(a) for a in sys.argv[3:]] or list(range(2019, 2027))
SCALE = 2.0

Q_RE = re.compile(r'^(\d{1,3})\.\xa0')
QS_RE = re.compile(r'^(\d{1,3})\.\s')
INS_RE = re.compile(r'^Instructions\s*\[\s*(\d+)\s*-\s*(\d+)\s*\]')
EXP_RE = re.compile(r'^(\d{1,3})\.\s?([A-E]|\d+(\.\d+)?)\s*$')
EXPG_RE = re.compile(r'^Explanation\s*\[\s*(\d+)\s*-\s*(\d+)\s*\]')
ANS_RE = re.compile(r'^(\d{1,3})\.\s?(\S+)\s*$')


HEADERS = {h.lower() for h in {'English','Quant','Quantitative Aptitude and Data Interpretation','Decision Making','Verbal Ability & Logical Reasoning','General Knowledge','Verbal Ability and Logical Reasoning','Quantitative Ability','Quantitative Aptitude','Quant & DI'}}

def norm_section(t):
    t = t.strip()
    tl = t.lower()
    if tl.startswith('quant'): return 'Quant & DI'
    if tl.startswith('decision'): return 'Decision Making'
    if tl.startswith('verbal') or tl == 'english': return 'Verbal & LR'
    if tl.startswith('general'): return 'General Knowledge'
    return None


def page_lines(page):
    d = page.get_text('dict')
    lines, imgs = [], []
    for b in d['blocks']:
        if b['type'] == 1:
            imgs.append(pymupdf.Rect(b['bbox']))
            continue
        for l in b['lines']:
            t = ''.join(s['text'] for s in l['spans'])
            if not t.strip():
                continue
            size = max(s['size'] for s in l['spans'])
            bb = pymupdf.Rect(l['bbox'])
            if bb.height < 3:  # scaled fonts report a baseline-thin bbox
                bb.y0 -= 10
            lines.append(dict(t=t, bbox=bb, size=size))
    lines.sort(key=lambda l: (round(l['bbox'].y0), l['bbox'].x0))
    merged = []
    for l in lines:
        if merged:
            m = merged[-1]
            if abs(m['bbox'].y0 - l['bbox'].y0) < 1.5 and 0 <= l['bbox'].x0 - m['bbox'].x1 < 6 and l['size'] > 0.9 and m['size'] > 0.9:
                m['t'] += l['t']; m['bbox'] = m['bbox'] | l['bbox']; continue
        merged.append(dict(l))
    return merged, imgs


def content_bounds(page, lines):
    """Top/bottom y of usable content area (excluding header/footer)."""
    H = page.rect.height
    top, bot = 30, H - 30
    for l in lines:
        t = l['t']
        y = l['bbox'].y0
        if not (y > H - 70 or y < 45):
            continue
        if 'WhatsApp' in t or 'MBA/CAT' in t or re.match(r'^\s*\d+/\d+\s*$', t):
            if y > H / 2:
                bot = min(bot, l['bbox'].y0 - 4)
            else:
                top = max(top, l['bbox'].y1 + 2)
    return top, bot


def blanks(page, lines, imgs, digest_count):
    """Rects to white out: ads, video-solution thumbnails, buttons and labels."""
    out = []
    W = page.rect.width
    for l in lines:
        if 'VIDEO SOLUTION' in l['t']:
            r = pymupdf.Rect(l['bbox'])
            out.append(pymupdf.Rect(0, r.y0 - 6, W, r.y1 + 8))
    for i in page.get_image_info(hashes=True):
        r = pymupdf.Rect(i['bbox'])
        if r.width > W * 0.85 or r.width < 3:
            continue  # page background / slivers
        thumb = abs(r.x0 - 49) < 3 and abs(r.width - 265) < 6 and 140 < r.height < 165
        if digest_count[i['digest']] >= 3 or thumb:
            out.append(pymupdf.Rect(r.x0 - 2, r.y0 - 2, r.x1 + 2, r.y1 + 2))
    for dr in page.get_drawings():
        f = dr.get('fill')
        if f and abs(f[0]) < 0.05 and 0.65 < f[1] < 0.8 and 0.75 < f[2] < 0.9:
            r = dr['rect']
            out.append(pymupdf.Rect(r.x0 - 2, r.y0 - 3, r.x1 + 2, r.y1 + 3))
    return out


def render_segments(doc, segs, blank_map):
    """segs: list of (pno, y0, y1). Returns PIL image stitched vertically."""
    parts = []
    for pno, y0, y1 in segs:
        if y1 - y0 < 3:
            continue
        page = doc[pno]
        clip = pymupdf.Rect(36, y0, page.rect.width - 30, y1)
        pix = page.get_pixmap(matrix=pymupdf.Matrix(SCALE, SCALE), clip=clip, alpha=False)
        im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
        # white out blanks
        for r in blank_map.get(pno, []):
            ir = r & clip
            if ir.is_empty: continue
            box = (int((ir.x0 - clip.x0) * SCALE), int((ir.y0 - clip.y0) * SCALE),
                   int((ir.x1 - clip.x0) * SCALE) + 1, int((ir.y1 - clip.y0) * SCALE) + 1)
            im.paste((255, 255, 255), box)
        im = trim(im)
        if im is not None:
            parts.append(im)
    if not parts:
        return None
    W = max(p.width for p in parts)
    gap = 12
    H = sum(p.height for p in parts) + gap * (len(parts) - 1)
    out = Image.new('RGB', (W, H), (255, 255, 255))
    y = 0
    for p in parts:
        out.paste(p, (0, y)); y += p.height + gap
    # pad
    pad = Image.new('RGB', (out.width + 24, out.height + 24), (255, 255, 255))
    pad.paste(out, (12, 12))
    return pad


def trim(im):
    g = im.convert('L').point(lambda v: 255 if v < 190 else 0)
    bb = g.getbbox()
    if not bb: return None
    x0, y0, x1, y1 = bb
    return im.crop((0, max(0, y0 - 4), im.width, min(im.height, y1 + 4)))


def save(im, path):
    if im.height > 16000:
        print('  !! tall image', path, im.height)
        im = im.crop((0, 0, im.width, 16000))
    im.save(path, 'WEBP', quality=72, method=6)


def extract_year(year):
    doc = pymupdf.open(os.path.join(SRC, f'{year}.pdf'))
    ydir = os.path.join(OUT, str(year)); os.makedirs(ydir, exist_ok=True)
    stream = []  # (kind, pno, y, payload)
    blank_map = {}
    bounds = {}
    phase = 'q'  # q -> ans -> exp
    answers = {}
    ans_section = None
    texts = {}
    cur_section = 'Quant & DI'
    import collections
    digest_count = collections.Counter(i['digest'] for pg in doc for i in pg.get_image_info(hashes=True))
    for pno, page in enumerate(doc):
        lines, imgs = page_lines(page)
        top, bot = content_bounds(page, lines)
        bounds[pno] = (top, bot)
        blank_map[pno] = blanks(page, lines, imgs, digest_count)
        for l in lines:
            t = l['t'].strip()
            y0 = l['bbox'].y0
            if y0 < top - 1 or y0 > bot:
                continue
            if t == 'Answers':
                phase = 'ans'; stream.append(('end', pno, y0, None)); continue
            if t == 'Explanations':
                phase = 'exp'; stream.append(('end', pno, y0, None)); continue
            sec = norm_section(t) if (t.lower() in HEADERS and (l['size'] > 12 or l['size'] < 3)) else None
            if sec:
                cur_section = sec
                stream.append(('sec', pno, y0, (phase, sec)))
                continue
            if phase == 'q':
                if l['bbox'].x0 < 60:
                    m = Q_RE.match(l['t']) or (QS_RE.match(l['t']) if l['size'] > 9.5 and l['bbox'].x0 < 55 else None)
                    if m:
                        stream.append(('q', pno, y0 - 2, (int(m.group(1)), cur_section)))
                        texts.setdefault(int(m.group(1)), '')
                    else:
                        m = INS_RE.match(t)
                        if m:
                            stream.append(('ins', pno, y0 - 2, (int(m.group(1)), int(m.group(2)), cur_section)))
                if stream:
                    last_q = next((s for s in reversed(stream) if s[0] == 'q'), None)
                    if last_q and stream[-1][0] != 'ins':
                        texts[last_q[3][0]] = texts.get(last_q[3][0], '') + ' ' + t
            elif phase == 'ans':
                m = ANS_RE.match(t)
                if m:
                    answers[int(m.group(1))] = m.group(2)
            elif phase == 'exp':
                if l['bbox'].x0 < 60:
                    m = EXP_RE.match(t)
                    if m and int(m.group(1)) in answers:
                        stream.append(('e', pno, y0 - 2, int(m.group(1))))
                        continue
                    m = EXPG_RE.match(t)
                    if m:
                        stream.append(('eg', pno, y0 - 2, (int(m.group(1)), int(m.group(2)))))
                last_e = next((s for s in reversed(stream) if s[0] == 'e'), None)
                if last_e:
                    k = ('exp', last_e[3])
                    texts[k] = texts.get(k, '') + ' ' + t
    stream.append(('end', len(doc) - 1, bounds[len(doc) - 1][1], None))

    def segs_between(a, b):
        """segments from stream item a to item b (exclusive)."""
        _, p0, y0, _ = a; _, p1, y1, _ = b
        out = []
        for p in range(p0, p1 + 1):
            top, bot = bounds[p]
            s = y0 if p == p0 else top
            e = y1 if p == p1 else bot
            out.append((p, max(s, top), min(e, bot)))
        return out

    questions = {}
    passages = {}
    exps = {}
    gexps = {}
    seen_q = set()
    for i, item in enumerate(stream[:-1]):
        nxt = stream[i + 1]
        kind = item[0]
        if kind == 'q':
            n, sec = item[3]
            if n in seen_q: continue
            seen_q.add(n)
            questions[n] = dict(n=n, section=sec, segs=segs_between(item, nxt))
        elif kind == 'ins':
            a, b, sec = item[3]
            passages[(a, b)] = segs_between(item, nxt)
        elif kind == 'e':
            exps[item[3]] = segs_between(item, nxt)
        elif kind == 'eg':
            gexps[item[3]] = segs_between(item, nxt)

    out = []
    for (a, b), segs in passages.items():
        im = render_segments(doc, segs, blank_map)
        if im: save(im, os.path.join(ydir, f'p{a}-{b}.webp'))
    for (a, b), segs in gexps.items():
        im = render_segments(doc, segs, blank_map)
        if im: save(im, os.path.join(ydir, f'ge{a}-{b}.webp'))
    for n in sorted(questions):
        q = questions[n]
        im = render_segments(doc, q['segs'], blank_map)
        if im is None:
            print('  !! empty question', year, n); continue
        save(im, os.path.join(ydir, f'q{n}.webp'))
        if (answers.get(n) or '').islower():
            continue  # essay / descriptive item
        rec = dict(id=f'{year}-{n}', year=year, n=n, section=q['section'],
                   answer=answers.get(n), text=re.sub(r'\s+', ' ', texts.get(n, '')).strip()[:1500],
                   q=f'data/{year}/q{n}.webp', qh=im.height)
        for (a, b) in passages:
            if a <= n <= b:
                rec['passage'] = f'data/{year}/p{a}-{b}.webp'; rec['group'] = f'{a}-{b}'
        if n in exps:
            eim = render_segments(doc, exps[n], blank_map)
            if eim:
                save(eim, os.path.join(ydir, f'e{n}.webp'))
                rec['exp'] = f'data/{year}/e{n}.webp'
        rec['exptext'] = re.sub(r'\s+', ' ', texts.get(('exp', n), '')).strip()[:800]
        for (a, b) in gexps:
            if a <= n <= b:
                rec['gexp'] = f'data/{year}/ge{a}-{b}.webp'
        out.append(rec)
    missing = sorted(set(answers) - set(questions))
    print(year, 'questions', len(out), 'answers', len(answers), 'passages', len(passages),
          'exps', len(exps), 'missing', missing[:20])
    return out


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    allq = []
    for y in YEARS:
        allq += extract_year(y)
    with open(os.path.join(OUT, f'raw_{"_".join(map(str, YEARS))}.json'), 'w') as f:
        json.dump(allq, f, ensure_ascii=False)
