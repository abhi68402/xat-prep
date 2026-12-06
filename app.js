/* XAT Prep — past papers, shuffled mocks and topic practice. Plain JS, no build step. */
(function () {
  'use strict';

  const Q = (window.XAT_DATA || []).filter(q => /^[A-E]$/.test(q.answer || ''));
  const BY_ID = Object.fromEntries(Q.map(q => [q.id, q]));
  const SECTIONS = ['Verbal & LR', 'Decision Making', 'Quant & DI', 'General Knowledge'];
  const SEC_SHORT = { 'Verbal & LR': 'VALR', 'Decision Making': 'DM', 'Quant & DI': 'QA & DI', 'General Knowledge': 'GK' };
  const YEARS = [...new Set(Q.map(q => q.year))].sort();
  const app = document.getElementById('app');

  // ---------- storage ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('xat.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('xat.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem('xat.' + k); } catch (e) { /* ignore */ } }
  };

  // ---------- helpers ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtTime = s => { s = Math.max(0, Math.round(s)); const hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (hh ? hh + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); };
  const fmtDate = t => new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const topicsOf = sec => [...new Set(Q.filter(q => q.section === sec).map(q => q.topic))].sort();
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const groupKey = q => q.group ? q.year + ':' + q.group : null;

  // per-question history: { id: {a: attempts, c: correct, last: 'A'} }
  function recordAttempt(q, ans) {
    const st = store.get('qstats', {});
    const s = st[q.id] || { a: 0, c: 0 };
    s.a++; if (ans === q.answer) s.c++; s.last = ans;
    st[q.id] = s; store.set('qstats', st);
  }

  // ---------- marking (XAT scheme) ----------
  // +1 correct, -0.25 wrong, -0.10 for every unanswered beyond 8 (GK: +1 only, not counted in total)
  function score(session) {
    const res = { total: 0, correct: 0, wrong: 0, skipped: 0, bySec: {}, byTopic: {}, byYear: {} };
    const bump = (obj, key, k) => { obj[key] = obj[key] || { n: 0, correct: 0, wrong: 0, skipped: 0, score: 0 }; obj[key][k]++; return obj[key]; };
    let scoredSkips = 0;
    session.qids.forEach(id => {
      const q = BY_ID[id]; if (!q) return;
      const a = session.answers[id];
      const k = !a ? 'skipped' : a === q.answer ? 'correct' : 'wrong';
      const gk = q.section === 'General Knowledge';
      const pts = k === 'correct' ? 1 : (k === 'wrong' && !gk ? -0.25 : 0);
      if (!gk && k === 'skipped') scoredSkips++;
      [[res.bySec, q.section], [res.byTopic, q.topic], [res.byYear, q.year]].forEach(([o, key]) => {
        const r = bump(o, key, 'n'); r[k]++; r.score += pts;
      });
      res[k]++;
      if (!gk) res.total += pts;
    });
    res.skipPenalty = Math.max(0, scoredSkips - 8) * 0.1;
    res.total -= res.skipPenalty;
    return res;
  }

  // ---------- session ----------
  function newSession(opts) {
    const s = Object.assign({ id: uid(), answers: {}, marked: {}, revealed: {}, cur: 0, startedAt: Date.now(), elapsed: 0, submitted: false }, opts);
    store.set('session', s);
    location.hash = '#/test';
  }
  const activeSession = () => store.get('session', null);

  function pickMock(cfg) {
    // cfg: { counts: {section: n}, years: [..], preferUnseen: bool }
    const stats = store.get('qstats', {});
    let ids = [];
    SECTIONS.forEach(sec => {
      const want = cfg.counts[sec] || 0; if (!want) return;
      const pool = Q.filter(q => q.section === sec && cfg.years.includes(q.year));
      // build units: question sets stay together
      const units = {}; pool.forEach(q => { const k = groupKey(q) || q.id; (units[k] = units[k] || []).push(q); });
      let list = shuffle(Object.values(units));
      if (cfg.preferUnseen) list.sort((a, b) => (a.some(q => stats[q.id]) ? 1 : 0) - (b.some(q => stats[q.id]) ? 1 : 0));
      const chosen = []; let n = 0;
      for (const u of list) {
        if (n >= want) break;
        if (n + u.length > want) continue;  // set doesn't fit; try smaller units
        chosen.push(u); n += u.length;
      }
      // still short (only big sets left): take part of one set to hit the exact count
      if (n < want) {
        const u = list.find(x => !chosen.includes(x));
        if (u) chosen.push(u.slice().sort((a, b) => a.n - b.n).slice(0, want - n));
      }
      shuffle(chosen).forEach(u => u.sort((a, b) => a.n - b.n).forEach(q => ids.push(q.id)));
    });
    return ids;
  }

  // ---------- router ----------
  let timerHandle = null;
  function route() {
    clearInterval(timerHandle);
    document.body.classList.remove('in-test');
    const parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const [p0, p1, p2] = parts;
    document.querySelectorAll('.mainnav a').forEach(a => a.classList.toggle('on', a.dataset.nav === (p0 === 'paper' ? 'papers' : p0 === 'topic' ? 'topics' : p0 === 'result' ? 'history' : p0)));
    window.scrollTo(0, 0);
    if (!p0) return viewHome();
    if (p0 === 'papers') return viewPapers();
    if (p0 === 'mock') return viewMock();
    if (p0 === 'topics') return viewTopics();
    if (p0 === 'topic') return viewTopic(p1, p2);
    if (p0 === 'test') return viewTest();
    if (p0 === 'result') return viewResult(p1);
    if (p0 === 'history') return viewHistory();
    if (p0 === 'bookmarks') return viewBookmarks();
    viewHome();
  }
  window.addEventListener('hashchange', route);

  function render(html) { app.innerHTML = ''; app.appendChild(h(html)); }

  function resumeBanner() {
    const s = activeSession();
    if (!s || s.submitted) return '';
    const done = Object.keys(s.answers).length;
    return `<div class="card resume-banner"><div><b>Unfinished: ${esc(s.title)}</b><div class="small muted">${done}/${s.qids.length} answered · started ${fmtDate(s.startedAt)}</div></div>
      <div class="row"><a class="btn primary" href="#/test">Resume</a><button class="btn ghost" data-act="discard">Discard</button></div></div>`;
  }
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-act="discard"]');
    if (b && confirm('Discard the unfinished test?')) { store.del('session'); route(); }
  });

  // ---------- home ----------
  function viewHome() {
    const hist = store.get('history', []);
    const qstats = store.get('qstats', {});
    const attempted = Object.keys(qstats).length;
    render(`
      ${resumeBanner()}
      <section class="hero">
        <div>
          <h1>Every XAT paper from 2019 to 2026, in one place.</h1>
          <p>Practise full past papers, take shuffled mocks built from all of them (each question shows which year it came from), or drill one topic at a time.</p>
        </div>
        <div class="stats">
          <div class="stat"><b>${Q.length}</b><span>Questions</span></div>
          <div class="stat"><b>${YEARS.length}</b><span>Papers</span></div>
          <div class="stat"><b>${attempted}</b><span>Attempted</span></div>
        </div>
      </section>
      <div class="grid cols-3">
        <a class="card mode-card" href="#/mock"><span class="tag">Mock test</span><h2>Shuffled mock</h2><p>Questions drawn at random from all papers, in XAT's section pattern, timed and scored with XAT marking.</p></a>
        <a class="card mode-card" href="#/papers"><span class="tag">Past papers</span><h2>Year-wise papers</h2><p>Attempt any year exactly as it was set, as a timed exam or in practice mode with solutions.</p></a>
        <a class="card mode-card" href="#/topics"><span class="tag">Topic-wise</span><h2>Topic practice</h2><p>${SECTIONS.reduce((n, s) => n + topicsOf(s).length, 0)} topics across the four sections. Check each answer as you go.</p></a>
      </div>
      <div class="section-title"><h2>Recent attempts</h2><a href="#/history" class="small">All history</a></div>
      ${hist.length ? historyTable(hist.slice(0, 5)) : '<div class="card empty">No attempts yet. Start with a mock or a past paper.</div>'}
    `);
  }

  function historyTable(list) {
    return `<div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Test</th><th>Date</th><th class="num">Score</th><th class="num">Correct</th><th class="num">Wrong</th><th></th></tr></thead><tbody>
      ${list.map(r => `<tr><td>${esc(r.title)}</td><td class="muted">${fmtDate(r.at)}</td><td class="num"><b>${r.score.toFixed(2)}</b></td><td class="num">${r.correct}</td><td class="num">${r.wrong}</td><td class="num"><a href="#/result/${r.id}">Review</a></td></tr>`).join('')}
    </tbody></table></div>`;
  }

  // ---------- papers ----------
  function viewPapers() {
    const hist = store.get('history', []);
    render(`
      ${resumeBanner()}
      <div class="page-head"><h1>Past papers</h1><p>Each paper in its original order. Exam mode is timed and shows answers only at the end; practice mode lets you check each answer and see the solution.</p></div>
      <div class="grid cols-4">
        ${YEARS.slice().reverse().map(y => {
          const qs = Q.filter(q => q.year === y);
          const secs = SECTIONS.map(s => [s, qs.filter(q => q.section === s).length]).filter(x => x[1]);
          const best = hist.filter(r => r.kind === 'paper' && r.year === y).sort((a, b) => b.score - a.score)[0];
          return `<div class="card paper-card">
            <h2>XAT ${y}</h2>
            <div class="secs">${secs.map(([s, n]) => `<span class="pill">${SEC_SHORT[s]} ${n}</span>`).join('')}</div>
            <div class="best">${best ? `Best: <b>${best.score.toFixed(2)}</b>` : y === 2021 ? 'Quant section only' : qs.length + ' questions'}</div>
            <div class="row"><button class="btn primary sm" data-paper="${y}" data-mode="exam">Exam</button><button class="btn sm" data-paper="${y}" data-mode="practice">Practice</button></div>
          </div>`;
        }).join('')}
      </div>`);
    app.querySelectorAll('[data-paper]').forEach(b => b.onclick = () => {
      const y = +b.dataset.paper, mode = b.dataset.mode;
      const qs = Q.filter(q => q.year === y).sort((a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) || a.n - b.n);
      const nonGk = qs.filter(q => q.section !== 'General Knowledge').length, gk = qs.length - nonGk;
      const dur = Math.round(nonGk * 170 / 75 + gk * 1) * 60;
      newSession({ kind: 'paper', year: y, mode, title: `XAT ${y} ${mode === 'exam' ? 'paper' : 'practice'}`, qids: qs.map(q => q.id), duration: mode === 'exam' ? dur : 0 });
    });
  }

  // ---------- mock ----------
  const PRESETS = [
    { key: 'full', name: 'Full XAT mock', desc: '75 Qs + GK · 3h 15m', counts: { 'Verbal & LR': 26, 'Decision Making': 21, 'Quant & DI': 28, 'General Knowledge': 20 }, mins: 195 },
    { key: 'part1', name: 'Part 1 only', desc: '75 Qs · 170 min', counts: { 'Verbal & LR': 26, 'Decision Making': 21, 'Quant & DI': 28, 'General Knowledge': 0 }, mins: 170 },
    { key: 'half', name: 'Half mock', desc: '38 Qs · 85 min', counts: { 'Verbal & LR': 13, 'Decision Making': 11, 'Quant & DI': 14, 'General Knowledge': 0 }, mins: 85 },
    { key: 'quick', name: 'Quick 20', desc: '20 Qs · 40 min', counts: { 'Verbal & LR': 7, 'Decision Making': 6, 'Quant & DI': 7, 'General Knowledge': 0 }, mins: 40 },
    { key: 'qa', name: 'Quant sectional', desc: '28 Qs · 65 min', counts: { 'Verbal & LR': 0, 'Decision Making': 0, 'Quant & DI': 28, 'General Knowledge': 0 }, mins: 65 },
    { key: 'va', name: 'Verbal sectional', desc: '26 Qs · 55 min', counts: { 'Verbal & LR': 26, 'Decision Making': 0, 'Quant & DI': 0, 'General Knowledge': 0 }, mins: 55 },
    { key: 'dm', name: 'DM sectional', desc: '21 Qs · 50 min', counts: { 'Verbal & LR': 0, 'Decision Making': 21, 'Quant & DI': 0, 'General Knowledge': 0 }, mins: 50 },
    { key: 'gk', name: 'GK sectional', desc: '25 Qs · 20 min', counts: { 'Verbal & LR': 0, 'Decision Making': 0, 'Quant & DI': 0, 'General Knowledge': 25 }, mins: 20 }
  ];
  function viewMock() {
    const saved = store.get('mockcfg', null);
    const cfg = saved || { preset: 'part1', counts: Object.assign({}, PRESETS[1].counts), mins: 170, years: YEARS.slice(), preferUnseen: true, mode: 'exam' };
    cfg.years = cfg.years.filter(y => YEARS.includes(y));
    render(`
      ${resumeBanner()}
      <div class="page-head"><h1>Mock test</h1><p>Questions are shuffled from every paper you select. Reading and DI sets stay together, and each question shows the year it came from.</p></div>
      <div class="form-grid">
        <div class="card">
          <div class="field"><span class="lbl">Pattern</span><div class="presets">${PRESETS.map(p => `<button class="preset${cfg.preset === p.key ? ' on' : ''}" data-preset="${p.key}"><b>${p.name}</b><span>${p.desc}</span></button>`).join('')}</div></div>
          <div class="field"><span class="lbl">Questions per section</span>
            ${SECTIONS.map(s => { const max = Q.filter(q => q.section === s).length; return `<div class="count-row"><span>${s}</span><input type="number" min="0" max="${max}" data-count="${s}" value="${cfg.counts[s] || 0}"><span class="small muted">/${max}</span></div>`; }).join('')}
          </div>
          <div class="field"><label for="mins">Time (minutes)</label><input class="input" id="mins" type="number" min="5" max="400" value="${cfg.mins}" style="max-width:140px"></div>
          <div class="field"><span class="lbl">Draw from papers</span><div class="chips" id="yearChips">${YEARS.map(y => `<span class="chip${cfg.years.includes(y) ? ' on' : ''}" data-year="${y}">${y}</span>`).join('')}</div></div>
          <div class="field"><span class="lbl">Options</span>
            <label class="toggle"><input type="checkbox" id="unseen" ${cfg.preferUnseen ? 'checked' : ''}> Prefer questions I haven't attempted yet</label>
            <label class="toggle"><input type="checkbox" id="practiceMode" ${cfg.mode === 'practice' ? 'checked' : ''}> Practice mode (check answers as I go, no timer)</label>
          </div>
        </div>
        <div class="card summary-box">
          <div class="muted small">This mock</div>
          <div class="big" id="sumQ">0 questions</div>
          <div class="muted" id="sumT"></div>
          <p class="small muted">Scoring follows XAT: +1 correct, −0.25 wrong, −0.10 for each unanswered question after the first 8. GK is scored separately.</p>
          <button class="btn primary" id="startMock" style="width:100%">Start mock</button>
        </div>
      </div>`);
    const upd = () => {
      SECTIONS.forEach(s => cfg.counts[s] = Math.max(0, +app.querySelector(`[data-count="${s}"]`).value || 0));
      cfg.mins = +app.querySelector('#mins').value || 0;
      cfg.preferUnseen = app.querySelector('#unseen').checked;
      cfg.mode = app.querySelector('#practiceMode').checked ? 'practice' : 'exam';
      const total = SECTIONS.reduce((n, s) => n + cfg.counts[s], 0);
      const avail = Q.filter(q => cfg.years.includes(q.year)).length;
      app.querySelector('#sumQ').textContent = total + ' questions';
      app.querySelector('#sumT').textContent = cfg.mode === 'practice' ? 'Untimed practice' : cfg.mins + ' minutes · from ' + cfg.years.length + ' paper' + (cfg.years.length === 1 ? '' : 's') + ' (' + avail + ' Qs)';
      app.querySelector('#startMock').disabled = !total || !cfg.years.length;
      store.set('mockcfg', cfg);
    };
    app.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
      const p = PRESETS.find(x => x.key === b.dataset.preset);
      cfg.preset = p.key; cfg.mins = p.mins;
      SECTIONS.forEach(s => app.querySelector(`[data-count="${s}"]`).value = p.counts[s]);
      app.querySelector('#mins').value = p.mins;
      app.querySelectorAll('[data-preset]').forEach(x => x.classList.toggle('on', x === b));
      upd();
    });
    app.querySelectorAll('[data-year]').forEach(c => c.onclick = () => {
      const y = +c.dataset.year;
      cfg.years = cfg.years.includes(y) ? cfg.years.filter(x => x !== y) : cfg.years.concat(y).sort();
      c.classList.toggle('on'); upd();
    });
    app.querySelectorAll('input').forEach(i => i.oninput = () => { if (i.dataset.count || i.id === 'mins') { cfg.preset = null; app.querySelectorAll('[data-preset]').forEach(x => x.classList.remove('on')); } upd(); });
    app.querySelector('#startMock').onclick = () => {
      upd();
      const ids = pickMock(cfg);
      if (!ids.length) return alert('No questions match these settings.');
      const n = (store.get('mockCount', 0) || 0) + 1; store.set('mockCount', n);
      newSession({ kind: 'mock', mode: cfg.mode, title: `Mock #${n}`, qids: ids, duration: cfg.mode === 'exam' ? cfg.mins * 60 : 0 });
    };
    upd();
  }

  // ---------- topics ----------
  function viewTopics() {
    const st = store.get('qstats', {});
    render(`
      ${resumeBanner()}
      <div class="page-head"><h1>Topic-wise practice</h1><p>Every question from the past papers, grouped by topic. Topics were assigned automatically from the question text, so a few may sit in a neighbouring topic.</p></div>
      ${SECTIONS.map(sec => `<div class="topic-sec"><h2>${sec} <span class="muted small">${Q.filter(q => q.section === sec).length} questions</span></h2>
        <div class="grid cols-4">${topicsOf(sec).map(t => {
          const qs = Q.filter(q => q.section === sec && q.topic === t);
          const done = qs.filter(q => st[q.id]); const right = done.filter(q => st[q.id].last === q.answer).length;
          const perYear = YEARS.map(y => qs.filter(q => q.year === y).length); const mx = Math.max(...perYear, 1);
          return `<a class="card topic-card" href="#/topic/${slug(sec)}/${slug(t)}">
            <h3>${esc(t)}</h3>
            <div class="row" style="justify-content:space-between;align-items:end"><span class="count">${qs.length}</span>
            <div class="yearbars" style="width:110px" title="Questions per year ${YEARS.join(', ')}">${perYear.map(n => `<i style="height:${n / mx * 100}%"></i>`).join('')}</div></div>
            <div class="bar"><i style="width:${qs.length ? done.length / qs.length * 100 : 0}%"></i></div>
            <span class="small muted">${done.length ? `${done.length} attempted · ${Math.round(right / done.length * 100)}% right` : 'Not started'}</span>
          </a>`;
        }).join('')}</div></div>`).join('')}`);
  }

  function viewTopic(secSlug, topicSlug) {
    const sec = SECTIONS.find(s => slug(s) === secSlug);
    const topic = sec && topicsOf(sec).find(t => slug(t) === topicSlug);
    if (!topic) { location.hash = '#/topics'; return; }
    const all = Q.filter(q => q.section === sec && q.topic === topic);
    const st = store.get('qstats', {});
    const tcfg = { years: YEARS.filter(y => all.some(q => q.year === y)), filter: 'all', order: 'shuffle' };
    render(`
      <div class="page-head"><a href="#/topics" class="small">← All topics</a><h1 style="margin-top:6px">${esc(topic)}</h1><p>${esc(sec)} · ${all.length} questions from ${tcfg.years.length} papers.</p></div>
      <div class="card">
        <div class="field"><span class="lbl">Papers</span><div class="chips">${tcfg.years.map(y => `<span class="chip on" data-y="${y}">${y} · ${all.filter(q => q.year === y).length}</span>`).join('')}</div></div>
        <div class="field"><span class="lbl">Which questions</span><div class="chips">
          ${[['all', 'All'], ['new', 'Not attempted'], ['wrong', 'Got wrong last time']].map(([k, l]) => `<span class="chip${k === 'all' ? ' on' : ''}" data-f="${k}">${l}</span>`).join('')}</div></div>
        <div class="field"><span class="lbl">Order</span><div class="chips">${[['shuffle', 'Shuffled'], ['year', 'By year']].map(([k, l]) => `<span class="chip${k === 'shuffle' ? ' on' : ''}" data-o="${k}">${l}</span>`).join('')}</div></div>
        <div class="row"><button class="btn primary" id="go">Start practice</button><button class="btn" id="goTimed">Timed (1.5 min/Q)</button><span class="muted small" id="cnt"></span></div>
      </div>`);
    const sel = () => all.filter(q => tcfg.years.includes(q.year)).filter(q => tcfg.filter === 'all' ? true : tcfg.filter === 'new' ? !st[q.id] : st[q.id] && st[q.id].last !== q.answer);
    const upd = () => { const n = sel().length; app.querySelector('#cnt').textContent = n + ' questions'; app.querySelector('#go').disabled = app.querySelector('#goTimed').disabled = !n; };
    app.querySelectorAll('[data-y]').forEach(c => c.onclick = () => { const y = +c.dataset.y; tcfg.years = tcfg.years.includes(y) ? tcfg.years.filter(x => x !== y) : tcfg.years.concat(y); c.classList.toggle('on'); upd(); });
    app.querySelectorAll('[data-f]').forEach(c => c.onclick = () => { tcfg.filter = c.dataset.f; app.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === c)); upd(); });
    app.querySelectorAll('[data-o]').forEach(c => c.onclick = () => { tcfg.order = c.dataset.o; app.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x === c)); });
    const start = timed => {
      let qs = sel();
      if (tcfg.order === 'year') qs.sort((a, b) => a.year - b.year || a.n - b.n);
      else {
        const units = {}; qs.forEach(q => { const k = groupKey(q) || q.id; (units[k] = units[k] || []).push(q); });
        qs = shuffle(Object.values(units)).flatMap(u => u.sort((a, b) => a.n - b.n));
      }
      newSession({ kind: 'topic', mode: timed ? 'exam' : 'practice', title: topic, qids: qs.map(q => q.id), duration: timed ? Math.ceil(qs.length * 1.5) * 60 : 0 });
    };
    app.querySelector('#go').onclick = () => start(false);
    app.querySelector('#goTimed').onclick = () => start(true);
    upd();
  }

  // ---------- image helpers ----------
  const img = (src, alt) => `<img class="qimg" src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
  document.addEventListener('click', e => {
    const im = e.target.closest('.qimg');
    const lb = document.getElementById('lightbox');
    if (im) { lb.innerHTML = `<img src="${im.getAttribute('src')}" alt="">`; lb.hidden = false; return; }
    if (e.target.closest('#lightbox')) lb.hidden = true;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.getElementById('lightbox').hidden = true; });

  function sourceLine(q) {
    return `<div class="source"><span>From <b>XAT ${q.year}</b> · Question ${q.n}</span><span class="pill">${esc(q.section)}</span><span class="pill">${esc(q.topic)}</span></div>`;
  }
  function solutionHtml(q) {
    let s = '';
    if (q.gexp) s += `<div class="qcard" style="margin-bottom:8px">${img(q.gexp, 'Set explanation')}</div>`;
    if (q.exp) s += `<div class="qcard">${img(q.exp, 'Solution')}</div>`;
    if (!s) s = `<p class="muted small">No written solution in the source paper for this question.</p>`;
    return `<div class="solution"><h3>Solution</h3>${s}</div>`;
  }

  // ---------- test ----------
  function viewTest() {
    let s = activeSession();
    if (!s || s.submitted) { location.hash = '#/'; return; }
    document.body.classList.add('in-test');
    const practice = s.mode === 'practice';
    const qs = s.qids.map(id => BY_ID[id]).filter(Boolean);
    const secsInTest = SECTIONS.filter(sec => qs.some(q => q.section === sec));
    const bookmarks = new Set(store.get('bookmarks', []));
    let paletteOpen = false;
    const save = () => store.set('session', s);

    app.innerHTML = '';
    app.style.maxWidth = 'none'; app.style.padding = '0';
    app.appendChild(h(`<div class="test">
      <div class="test-main">
        <div class="test-bar">
          <a class="btn sm ghost" href="#/" title="Leave (progress is saved)">✕</a>
          <span class="title">${esc(s.title)}</span>
          <span class="timer" id="timer"></span>
          <button class="btn sm primary" id="submitBtn">Submit</button>
        </div>
        ${secsInTest.length > 1 ? `<div class="sec-tabs" id="secTabs">${secsInTest.map(sec => `<button class="sec-tab" data-sec="${sec}">${SEC_SHORT[sec]}</button>`).join('')}</div>` : ''}
        <div class="qwrap" id="qwrap"></div>
        <div class="test-nav">
          <button class="btn" id="prevBtn">← Prev</button>
          <button class="btn ghost hide-sm" id="clearBtn">Clear</button>
          <button class="btn ghost" id="markBtn">Mark</button>
          <span class="spacer"></span>
          <button class="btn palette-toggle" id="palBtn">☰ <span id="palCount"></span></button>
          <button class="btn primary" id="nextBtn">Next →</button>
        </div>
      </div>
      <aside class="palette" id="palette"></aside>
    </div>`));

    const $ = sel => app.querySelector(sel);
    const timerEl = $('#timer');
    let lastTick = Date.now();
    const tick = () => {
      const now = Date.now(); s.elapsed += (now - lastTick) / 1000; lastTick = now;
      if (s.duration) {
        const left = s.duration - s.elapsed;
        timerEl.textContent = fmtTime(left);
        timerEl.classList.toggle('low', left < 300);
        if (left <= 0) { save(); submit(true); return; }
      } else timerEl.textContent = fmtTime(s.elapsed);
      save();
    };
    timerHandle = setInterval(tick, 1000); tick();

    function drawPalette() {
      const pal = $('#palette');
      const answered = Object.keys(s.answers).length;
      $('#palCount').textContent = answered + '/' + qs.length;
      pal.innerHTML = `<div class="small muted">${answered} of ${qs.length} answered</div>` + secsInTest.map(sec => `<h3>${sec}</h3><div class="pgrid">${qs.map((q, i) => {
        if (q.section !== sec) return '';
        const a = s.answers[q.id];
        let cls = 'pbtn';
        if (practice && s.revealed[q.id] && a) cls += a === q.answer ? ' right' : ' wrong';
        else if (a) cls += ' ans';
        if (s.marked[q.id]) cls += ' mark';
        if (i === s.cur) cls += ' cur';
        return `<button class="${cls}" data-go="${i}" title="XAT ${q.year} Q${q.n}">${i + 1}</button>`;
      }).join('')}</div>`).join('') + `<div class="legend"><span><i style="background:var(--accent)"></i>Answered</span><span><i style="box-shadow:inset 0 0 0 2px var(--mark)"></i>Marked for review</span><span><i></i>Not answered</span></div>`;
      pal.classList.toggle('open', paletteOpen);
      pal.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { s.cur = +b.dataset.go; paletteOpen = false; drawQ(); });
    }

    function drawQ() {
      const q = qs[s.cur];
      const a = s.answers[q.id];
      const revealed = practice && s.revealed[q.id];
      const setQs = q.group ? qs.filter(x => groupKey(x) === groupKey(q)) : [];
      const prevSame = s.cur > 0 && q.group && groupKey(qs[s.cur - 1]) === groupKey(q);
      const wrap = $('#qwrap');
      wrap.innerHTML = `
        <div class="qhead"><span class="qn">Question ${s.cur + 1} <span class="muted small">of ${qs.length}</span></span>
          <button class="btn sm ghost" id="bmBtn">${bookmarks.has(q.id) ? '★ Saved' : '☆ Save'}</button></div>
        ${q.passage ? `<details class="passage" ${prevSame && store.get('passageClosed', false) ? '' : 'open'}><summary>Set: questions ${setQs.map(x => qs.indexOf(x) + 1).join(', ')} share this passage</summary><div class="img-scroll">${img(q.passage, 'Passage')}</div></details>` : ''}
        <div class="qcard">${img(q.q, 'Question')}</div>
        <div class="options">${'ABCDE'.split('').map(o => {
          let cls = 'opt';
          if (revealed) { if (o === q.answer) cls += ' right'; else if (o === a) cls += ' wrong'; }
          else if (o === a) cls += ' sel';
          return `<button class="${cls}" data-opt="${o}" ${revealed ? 'disabled' : ''}>${o}</button>`;
        }).join('')}</div>
        ${sourceLine(q)}
        ${revealed ? `<div class="feedback ${a === q.answer ? 'good' : 'bad'}">${a === q.answer ? 'Correct.' : `Not quite. The answer is ${q.answer}.`}</div>${solutionHtml(q)}` : ''}
        ${practice && !revealed && a ? `<div class="row" style="margin-top:12px"><button class="btn primary" id="checkBtn">Check answer</button></div>` : ''}
        ${practice && !revealed && !a ? `<div class="row" style="margin-top:12px"><button class="btn ghost sm" id="peekBtn">Show answer &amp; solution</button></div>` : ''}
      `;
      wrap.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => {
        s.answers[q.id] = b.dataset.opt;
        if (practice) { s.revealed[q.id] = true; recordAttempt(q, b.dataset.opt); }
        save(); drawQ();
      });
      const det = wrap.querySelector('.passage');
      if (det) det.ontoggle = () => store.set('passageClosed', !det.open);
      const peek = wrap.querySelector('#peekBtn');
      if (peek) peek.onclick = () => { s.revealed[q.id] = true; save(); drawQ(); };
      wrap.querySelector('#bmBtn').onclick = () => {
        bookmarks.has(q.id) ? bookmarks.delete(q.id) : bookmarks.add(q.id);
        store.set('bookmarks', [...bookmarks]); drawQ();
      };
      $('#prevBtn').disabled = s.cur === 0;
      $('#nextBtn').textContent = s.cur === qs.length - 1 ? 'Finish' : 'Next →';
      $('#markBtn').textContent = s.marked[q.id] ? 'Unmark' : 'Mark';
      $('#clearBtn').disabled = !a || revealed;
      app.querySelectorAll('.sec-tab').forEach(t => t.classList.toggle('on', t.dataset.sec === q.section));
      drawPalette();
      window.scrollTo(0, 0);
    }

    $('#prevBtn').onclick = () => { if (s.cur > 0) { s.cur--; save(); drawQ(); } };
    $('#nextBtn').onclick = () => { if (s.cur < qs.length - 1) { s.cur++; save(); drawQ(); } else submit(false); };
    $('#clearBtn').onclick = () => { delete s.answers[qs[s.cur].id]; save(); drawQ(); };
    $('#markBtn').onclick = () => { const id = qs[s.cur].id; s.marked[id] ? delete s.marked[id] : s.marked[id] = true; save(); drawQ(); };
    $('#palBtn').onclick = () => { paletteOpen = !paletteOpen; drawPalette(); };
    $('#submitBtn').onclick = () => submit(false);
    app.querySelectorAll('.sec-tab').forEach(t => t.onclick = () => { s.cur = qs.findIndex(q => q.section === t.dataset.sec); save(); drawQ(); });

    document.onkeydown = e => {
      if (!document.body.classList.contains('in-test') || e.target.closest('input')) return;
      const k = e.key.toUpperCase();
      if ('ABCDE'.includes(k) && k.length === 1 && !e.metaKey && !e.ctrlKey) { const b = app.querySelector(`[data-opt="${k}"]:not([disabled])`); if (b) b.click(); }
      else if (e.key === 'ArrowRight') $('#nextBtn').click();
      else if (e.key === 'ArrowLeft') $('#prevBtn').click();
    };

    function submit(auto) {
      const left = qs.length - Object.keys(s.answers).length;
      if (!auto && !confirm(left ? `${left} question${left === 1 ? '' : 's'} unanswered. Submit now?` : 'Submit the test?')) return;
      clearInterval(timerHandle);
      s.submitted = true; s.finishedAt = Date.now();
      if (!practice) qs.forEach(q => { if (s.answers[q.id]) recordAttempt(q, s.answers[q.id]); });
      const r = score(s);
      const hist = store.get('history', []);
      hist.unshift({ id: s.id, kind: s.kind, year: s.year, mode: s.mode, title: s.title, at: s.finishedAt, elapsed: s.elapsed, score: r.total, correct: r.correct, wrong: r.wrong, skipped: r.skipped, qids: s.qids, answers: s.answers });
      store.set('history', hist.slice(0, 200));
      store.del('session');
      location.hash = '#/result/' + s.id;
    }

    drawQ();
  }

  // restore layout after leaving the test
  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/test')) { app.style.maxWidth = ''; app.style.padding = ''; document.onkeydown = null; } });

  // ---------- result ----------
  function viewResult(id) {
    const r = store.get('history', []).find(x => x.id === id);
    if (!r) { location.hash = '#/history'; return; }
    const sc = score(r);
    const qs = r.qids.map(i => BY_ID[i]).filter(Boolean);
    const scoredN = qs.filter(q => q.section !== 'General Knowledge').length || 1;
    const pct = Math.max(0, sc.total) / scoredN;
    const acc = sc.correct + sc.wrong ? Math.round(sc.correct / (sc.correct + sc.wrong) * 100) : 0;
    const rows = (obj, keys) => keys.filter(k => obj[k]).map(k => { const v = obj[k]; return `<tr><td>${esc(k)}</td><td class="num">${v.n}</td><td class="num">${v.correct}</td><td class="num">${v.wrong}</td><td class="num">${v.skipped}</td><td class="num">${v.correct + v.wrong ? Math.round(v.correct / (v.correct + v.wrong) * 100) + '%' : '–'}</td></tr>`; }).join('');
    const thead = first => `<thead><tr><th>${first}</th><th class="num">Qs</th><th class="num">Right</th><th class="num">Wrong</th><th class="num">Skipped</th><th class="num">Accuracy</th></tr></thead>`;
    const topicKeys = Object.keys(sc.byTopic).sort((a, b) => { const A = sc.byTopic[a], B = sc.byTopic[b]; return (A.correct / A.n) - (B.correct / B.n); });
    render(`
      <div class="page-head"><a href="#/history" class="small">← History</a><h1 style="margin-top:6px">${esc(r.title)}</h1><p>${fmtDate(r.at)} · time taken ${fmtTime(r.elapsed)}${r.mode === 'practice' ? ' · practice mode' : ''}</p></div>
      <div class="card score-hero">
        <div class="score-ring" style="background:conic-gradient(var(--accent) ${pct * 360}deg, var(--surface-2) 0)"><div><b>${sc.total.toFixed(2)}</b><span>XAT score</span></div></div>
        <div>
          <div class="row" style="gap:18px">
            <div><div class="muted small">Correct</div><b style="font-size:22px;color:var(--good)">${sc.correct}</b></div>
            <div><div class="muted small">Wrong</div><b style="font-size:22px;color:var(--bad)">${sc.wrong}</b></div>
            <div><div class="muted small">Skipped</div><b style="font-size:22px">${sc.skipped}</b></div>
            <div><div class="muted small">Accuracy</div><b style="font-size:22px">${acc}%</b></div>
          </div>
          <p class="small muted" style="margin:12px 0 0">+1 per correct, −0.25 per wrong${sc.skipPenalty ? `, −${sc.skipPenalty.toFixed(2)} for unanswered beyond 8` : ''}. ${sc.bySec['General Knowledge'] ? `GK (scored separately): ${sc.bySec['General Knowledge'].correct}/${sc.bySec['General Knowledge'].n}.` : ''}</p>
          <div class="row" style="margin-top:14px"><a class="btn primary" href="#review">Review answers</a>${r.kind === 'mock' ? '<a class="btn" href="#/mock">New mock</a>' : ''}</div>
        </div>
      </div>
      <div class="section-title"><h2>By section</h2></div>
      <div class="card tbl-wrap"><table class="tbl">${thead('Section')}<tbody>${rows(sc.bySec, SECTIONS)}</tbody></table></div>
      ${Object.keys(sc.byYear).length > 1 ? `<div class="section-title"><h2>By source paper</h2></div><div class="card tbl-wrap"><table class="tbl">${thead('Paper')}<tbody>${rows(sc.byYear, YEARS)}</tbody></table></div>` : ''}
      <div class="section-title"><h2>By topic</h2><span class="small muted">weakest first</span></div>
      <div class="card tbl-wrap"><table class="tbl">${thead('Topic')}<tbody>${rows(sc.byTopic, topicKeys)}</tbody></table></div>
      <div class="section-title" id="reviewAnchor"><h2>Review</h2><div class="chips">${[['wrong', 'Wrong'], ['skipped', 'Skipped'], ['all', 'All']].map(([k, l]) => `<span class="chip${k === 'wrong' ? ' on' : ''}" data-rf="${k}">${l}</span>`).join('')}</div></div>
      <div id="reviewList"></div>`);
    const drawReview = f => {
      const list = qs.map((q, i) => ({ q, i, a: r.answers[q.id] })).filter(x => f === 'all' ? true : f === 'wrong' ? x.a && x.a !== x.q.answer : !x.a);
      app.querySelector('#reviewList').innerHTML = list.length ? list.map(({ q, i, a }) => `
        <div class="card review-item">
          <div class="meta"><b>Q${i + 1}</b><span class="pill year">XAT ${q.year} · Q${q.n}</span><span class="pill">${esc(q.topic)}</span>
            ${a ? `<span class="pill ${a === q.answer ? 'good' : 'bad'}">You: ${a}</span>` : '<span class="pill">Skipped</span>'}<span class="pill good">Answer: ${q.answer}</span></div>
          ${q.passage ? `<details class="passage"><summary>Passage / set</summary><div class="img-scroll">${img(q.passage, 'Passage')}</div></details>` : ''}
          <div class="qcard">${img(q.q, 'Question')}</div>
          <details style="margin-top:10px"><summary class="btn sm" style="display:inline-flex">Show solution</summary>${solutionHtml(q)}</details>
        </div>`).join('') : '<div class="card empty">Nothing here.</div>';
    };
    app.querySelectorAll('[data-rf]').forEach(c => c.onclick = () => { app.querySelectorAll('[data-rf]').forEach(x => x.classList.toggle('on', x === c)); drawReview(c.dataset.rf); });
    app.querySelector('a[href="#review"]').onclick = e => { e.preventDefault(); app.querySelector('#reviewAnchor').scrollIntoView({ behavior: 'smooth' }); };
    drawReview('wrong');
  }

  // ---------- history & bookmarks ----------
  function viewHistory() {
    const hist = store.get('history', []);
    const bm = store.get('bookmarks', []);
    render(`${resumeBanner()}
      <div class="page-head"><h1>History</h1><p>Your attempts are saved in this browser only.</p></div>
      ${hist.length ? historyTable(hist) : '<div class="card empty">No attempts yet.</div>'}
      <div class="section-title"><h2>Saved questions</h2>${bm.length ? `<span class="row"><a class="btn sm" href="#/bookmarks">Review ${bm.length}</a><button class="btn sm primary" id="bmPractice">Practise them</button></span>` : ''}</div>
      ${bm.length ? '' : '<div class="card empty">Tap ☆ Save on any question to keep it here.</div>'}
      <div class="section-title"><h2>Data</h2></div>
      <div class="card row"><button class="btn sm" id="exportBtn">Export progress</button><label class="btn sm">Import progress<input type="file" id="importIn" accept=".json" hidden></label><button class="btn sm ghost" id="resetBtn">Reset all progress</button></div>`);
    const bp = app.querySelector('#bmPractice');
    if (bp) bp.onclick = () => newSession({ kind: 'topic', mode: 'practice', title: 'Saved questions', qids: bm.filter(id => BY_ID[id]), duration: 0 });
    app.querySelector('#exportBtn').onclick = () => {
      const data = {}; ['history', 'qstats', 'bookmarks', 'mockCount', 'mockcfg'].forEach(k => data[k] = store.get(k, null));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = 'xat-progress.json'; a.click();
    };
    app.querySelector('#importIn').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => { const d = JSON.parse(t); Object.keys(d).forEach(k => d[k] != null && store.set(k, d[k])); route(); }).catch(() => alert('That file could not be read.'));
    };
    app.querySelector('#resetBtn').onclick = () => { if (confirm('Delete all attempts, stats and saved questions from this browser?')) { ['history', 'qstats', 'bookmarks', 'mockCount', 'session'].forEach(store.del); route(); } };
  }

  function viewBookmarks() {
    const bm = store.get('bookmarks', []).map(id => BY_ID[id]).filter(Boolean);
    render(`<div class="page-head"><a href="#/history" class="small">← History</a><h1 style="margin-top:6px">Saved questions</h1></div>
      ${bm.length ? bm.map(q => `<div class="card review-item"><div class="meta"><span class="pill year">XAT ${q.year} · Q${q.n}</span><span class="pill">${esc(q.topic)}</span><span class="pill good">Answer: ${q.answer}</span><button class="btn sm ghost" data-unsave="${q.id}">Remove</button></div>
        ${q.passage ? `<details class="passage"><summary>Passage / set</summary><div class="img-scroll">${img(q.passage, 'Passage')}</div></details>` : ''}
        <div class="qcard">${img(q.q, 'Question')}</div>
        <details style="margin-top:10px"><summary class="btn sm" style="display:inline-flex">Show solution</summary>${solutionHtml(q)}</details></div>`).join('') : '<div class="card empty">Nothing saved yet.</div>'}`);
    app.querySelectorAll('[data-unsave]').forEach(b => b.onclick = () => { store.set('bookmarks', store.get('bookmarks', []).filter(x => x !== b.dataset.unsave)); route(); });
  }

  // ---------- theme ----------
  const themeBtn = document.getElementById('themeBtn');
  const applyTheme = t => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
  applyTheme(store.get('theme', null));
  themeBtn.onclick = () => {
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const t = dark ? 'light' : 'dark'; store.set('theme', t); applyTheme(t);
  };

  if (!Q.length) { app.innerHTML = '<div class="card empty">Question data did not load. Make sure the data folder sits next to index.html.</div>'; return; }
  route();
})();
