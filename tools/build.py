"""Combine raw extraction into questions.json with topic tags."""
import json, glob, re, sys, os, collections

DATA = sys.argv[1]
qs = []
for f in sorted(glob.glob(os.path.join(DATA, 'raw_*.json'))):
    qs += json.load(open(f))


def has(t, *words):
    return any(re.search(w, t) for w in words)


def tag(q):
    t = (q['text'] + ' ' + q.get('exptext', '')).lower()
    qt = q['text'].lower()
    sec = q['section']
    grp = 'group' in q
    if sec == 'Quant & DI':
        if grp or has(qt, r'\btable\b', r'\bchart\b', r'\bgraph\b', r'pie', r'bar ', r'the data'):
            return 'Data Interpretation'
        if has(t, r'probab', r'permutation', r'combination', r'ways', r'arrange', r'select', r'dice', r'coin', r'cards?\b', r'choose'):
            return 'P&C and Probability'
        if has(t, r'triangle', r'circle', r'radius', r'angle', r'square', r'rectangle', r'polygon', r'area', r'perimeter',
               r'cone', r'cylinder', r'sphere', r'\bcubes?\b(?! root)', r'volume', r'slope', r'coordinate', r'parallel', r'diagonal', r'chord', r'hexagon', r'tangent'):
            return 'Geometry & Mensuration'
        if has(t, r'divisib', r'remainder', r'prime', r'digit', r'factor', r'hcf', r'lcm', r'integer', r'multiple of', r'even', r'odd', r'perfect square'):
            return 'Number System'
        if has(qt, r'\blog', r'polynomial', r'equation', r'\broots?\b', r'function', r'f\(x\)', r'inequal', r'progression', r'quadratic', r'real numbers', r'\bx\s*[<>=+]', r'\by\s*='):
            return 'Algebra'
        if has(t, r'speed', r'km', r'train', r'distance', r'boat', r'stream', r'race', r'work', r'pipe', r'tank', r'days',
               r'percent', r'%', r'profit', r'loss', r'discount', r'interest', r'ratio', r'mixture', r'average', r'salary', r'price', r'cost', r'rs\.?', r'₹'):
            return 'Arithmetic'
        return 'Arithmetic'
    if sec == 'Verbal & LR':
        if has(t, r'\bpoem', r'\bpoet', r'stanza', r'\bverse'):
            return 'Poetry'
        if has(qt, r'logical sequence', r'logical order', r'rank the', r'sequence of', r'most logical', r'arrange', r'order of the sentences', r'coherent paragraph', r'proper sequence'):
            return 'Para Jumbles'
        if has(qt, r'_{3,}', r'blank', r'fill', r'antonym', r'synonym', r'meaning', r'word', r'grammatic', r'incorrect sentence', r'error'):
            return 'Vocabulary & Grammar'
        if grp:
            return 'Reading Comprehension'
        if has(t, r'argument', r'assum', r'weaken', r'strengthen', r'infer', r'conclusion', r'conclude', r'premise', r'statement', r'logic'):
            return 'Critical Reasoning'
        return 'Critical Reasoning'
    if sec == 'Decision Making':
        digits = len(re.findall(r'\d', qt))
        if digits > 12 or has(qt, r'minimum', r'maximum', r'how many', r'schedule', r'seat', r'score', r'cost', r'profit', r'rs\.?\s?\d', r'₹'):
            return 'Analytical DM'
        return 'Ethical & Managerial DM'
    if sec == 'General Knowledge':
        if has(t, r'olympic', r'cup\b', r'cricket', r'football', r'tennis', r'chess', r'medal', r'tournament', r'sport', r'athlet', r'hockey', r'badminton', r'games\b'):
            return 'Sports'
        if has(t, r'award', r'prize', r'book', r'author', r'novel', r'film', r'oscar', r'booker', r'nobel', r'written', r'movie'):
            return 'Awards, Books & Culture'
        if has(t, r'gdp', r'bank', r'rbi', r'econom', r'company', r'compan', r'market', r'inflation', r'tax', r'gst', r'currency', r'brand', r'ceo', r'startup', r'acquir', r'merger', r'stock', r'fund', r'invest', r'upi', r'budget', r'trade'):
            return 'Business & Economy'
        if has(t, r'space', r'isro', r'nasa', r'mission', r'satellite', r'vaccine', r'covid', r'virus', r'technolog', r'\bai\b', r'artificial', r'chip', r'science', r'scientist', r'element', r'disease', r'chandrayaan', r'aditya'):
            return 'Science & Technology'
        if has(t, r'constitution', r'parliament', r'minister', r'president', r'election', r'governor', r'act\b', r'bill\b', r'supreme court', r'scheme', r'government', r'g20', r'summit', r'un\b', r'united nations', r'nato', r'brics', r'treaty'):
            return 'Polity & Global Affairs'
        if has(t, r'river', r'border', r'country', r'capital', r'state', r'ocean', r'mountain', r'lake', r'island', r'city', r'national park', r'heritage', r'temple', r'dynasty', r'empire', r'histor', r'ruler', r'king', r'festival', r'dance'):
            return 'Geography, History & Heritage'
        return 'Miscellaneous GK'
    return 'Other'


for q in qs:
    q['topic'] = tag(q)
    q.pop('exptext', None)
    q['text'] = q['text'][:400]

qs.sort(key=lambda q: (q['year'], q['n']))
with open(os.path.join(DATA, 'questions.json'), 'w') as f:
    json.dump(qs, f, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(DATA, 'questions.js'), 'w') as f:
    f.write('window.XAT_DATA=' + json.dumps(qs, ensure_ascii=False, separators=(',', ':')) + ';')

c = collections.Counter((q['section'], q['topic']) for q in qs)
for k in sorted(c):
    print(k, c[k])
print('total', len(qs))
