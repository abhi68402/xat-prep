/* Local persistence (browser localStorage). Nothing leaves this machine except AI-tutor calls you enable. */
(function () {
  const KEY = "xatprep.v1";
  const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
  const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
  const diffDays = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);

  function defaults() {
    const t = today();
    return {
      settings: { startDate: t, examDate: addDays(t, 30), rules: JSON.parse(JSON.stringify(XAT.DEFAULT_RULES)), instantDefault: false, apiKey: "", model: "claude-opus-5-5", theme: "light", dailyGoal: 40, uiVersion: 2 },
      planDone: {}, activity: {}, log: [], qcache: {}, attempts: [], mistakes: {}, imported: { questions: [], passages: {} }, customLinks: [], chat: [], cards: {}
    };
  }
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || defaults(); } catch (e) { state = defaults(); }
  const d = defaults();
  for (const k in d) if (state[k] === undefined) state[k] = d[k];
  if (!state.settings.uiVersion) { state.settings.theme = "light"; state.settings.uiVersion = 2; } // new readable theme by default
  for (const k in d.settings) if (state.settings[k] === undefined) state.settings[k] = d.settings[k];
  for (const k in d.settings.rules) if (state.settings.rules[k] === undefined) state.settings.rules[k] = d.settings.rules[k];

  // Built-in questions (past papers and originals) never change, so saved attempts and the
  // mistake book keep only their id; they are looked up in the bank again on load.
  const BUILTIN = new Set(["pyq", "original"]);
  const byId = id => XAT.BANK.find(q => q.id === id);
  const pack = q => (q && BUILTIN.has(q.source) && byId(q.id)) ? { ref: q.id } : q;
  const unpack = q => (q && q.ref) ? (byId(q.ref) || null) : q;
  function packed() {
    const mistakes = {};
    Object.entries(state.mistakes).forEach(([k, m]) => { mistakes[k] = Object.assign({}, m, { q: pack(m.q) }); });
    return Object.assign({}, state, {
      mistakes,
      attempts: state.attempts.map(a => a.questions ? Object.assign({}, a, { questions: a.questions.map(pack) }) : a)
    });
  }
  function rehydrate() {
    state.attempts.forEach(a => { if (a.questions) a.questions = a.questions.map(unpack).filter(Boolean); });
    Object.keys(state.mistakes).forEach(k => { const m = state.mistakes[k]; m.q = unpack(m.q); if (!m.q) delete state.mistakes[k]; });
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(packed())); return true; }
    catch (e) { // storage full: trim the oldest question snapshots
      state.attempts.slice(0, Math.max(0, state.attempts.length - 10)).forEach(a => { a.questions = null; a.passages = null; });
      try { localStorage.setItem(KEY, JSON.stringify(packed())); return true; } catch (e2) { console.error(e2); return false; }
    }
  }

  const Store = {
    get s() { return state; },
    save, today, addDays, diffDays,
    markActive() { state.activity[today()] = true; save(); },
    streak() {
      let n = 0, day = today();
      if (!state.activity[day]) day = addDays(day, -1);
      while (state.activity[day]) { n++; day = addDays(day, -1); }
      return n;
    },
    daysToExam() { return Math.max(0, diffDays(today(), state.settings.examDate)); },
    planLength() { return Math.max(1, Math.min(60, diffDays(state.settings.startDate, state.settings.examDate))); },
    planDayIndex() { return Math.max(0, Math.min(Store.planLength() - 1, diffDays(state.settings.startDate, today()))); },
    todayLog() { const t = today(); return state.log.filter(l => new Date(l.ts).toLocaleDateString("en-CA") === t); },
    // Questions that aren't in the static bank (generated / imported) are cached so they can be revised later.
    getQ(id) { return XAT.BANK.find(q => q.id === id) || (state.qcache[id] && state.qcache[id].q) || null; },
    cacheQ(q) {
      if (XAT.BANK.some(b => b.id === q.id)) return;
      const p = q.passage && XAT.PASSAGES[q.passage];
      state.qcache[q.id] = { q: JSON.parse(JSON.stringify(q)), passage: p ? JSON.parse(JSON.stringify(p)) : null, ts: Date.now() };
      const keys = Object.keys(state.qcache);
      if (keys.length > 600) keys.sort((a, b) => state.qcache[a].ts - state.qcache[b].ts).slice(0, keys.length - 600).forEach(k => delete state.qcache[k]);
    },
    logAnswer(q, chosen, seconds, mode) {
      const ok = chosen == null ? null : chosen === q.answer;
      Store.cacheQ(q);
      state.log.push({ qid: q.id, sec: q.sec, topic: q.topic, ok, t: Math.round(seconds || 0), ts: Date.now(), mode });
      if (ok === false) Store.addMistake(q, chosen);
      if (ok === true && state.mistakes[q.id]) state.mistakes[q.id].fixed = true;
    },
    addMistake(q, chosen) {
      const p = q.passage && XAT.PASSAGES[q.passage];
      state.mistakes[q.id] = { q: JSON.parse(JSON.stringify(q)), passage: p ? JSON.parse(JSON.stringify(p)) : null, chosen, addedAt: Date.now(), fixed: false };
    },
    reset() { state = defaults(); save(); },
    exportJSON() { return JSON.stringify(state, null, 2); },
    importJSON(txt) { const obj = JSON.parse(txt); if (!obj.settings) throw new Error("Not an XAT Prep backup file"); state = obj; save(); }
  };
  window.Store = Store;

  // merge imported questions into the bank
  Object.assign(XAT.PASSAGES, state.imported.passages || {});
  (state.imported.questions || []).forEach(q => XAT.BANK.push(q));
  Object.values(state.qcache || {}).forEach(c => { if (c.passage && c.q.passage && !XAT.PASSAGES[c.q.passage]) XAT.PASSAGES[c.q.passage] = c.passage; });
  rehydrate();
})();
