/* Page views. */
(function () {
  const $ = id => document.getElementById(id);
  const V = {};
  XAT.Views = V;
  const SEC_KEYS = ["VALR", "DM", "QADI", "GK"];
  const secName = s => XAT.SECTIONS[s] ? XAT.SECTIONS[s].name : s;

  /* ---------- stats helpers ---------- */
  function topicStats(filterMode) {
    const m = {};
    Store.s.log.forEach(l => {
      if (filterMode && filterMode !== "all" && (filterMode === "mock" ? l.mode === "practice" || l.mode === "revise" : l.mode !== filterMode)) return;
      const k = l.sec + "|" + l.topic; const t = m[k] || (m[k] = { sec: l.sec, topic: l.topic, c: 0, w: 0, u: 0, time: 0, n: 0 });
      t.n++; t.time += l.t || 0; if (l.ok === true) t.c++; else if (l.ok === false) t.w++; else t.u++;
    });
    return Object.values(m).map(t => Object.assign(t, { acc: t.c + t.w ? Math.round(t.c / (t.c + t.w) * 100) : null, avgT: t.n ? Math.round(t.time / t.n) : 0 }));
  }
  V.topicStats = topicStats;
  V.weakTopics = function (n) {
    return topicStats().filter(t => t.c + t.w >= 3 && t.acc != null).sort((a, b) => a.acc - b.acc).slice(0, n || 5);
  };
  function overall() { let c = 0, w = 0; Store.s.log.forEach(l => { if (l.ok === true) c++; else if (l.ok === false) w++; }); return { c, w, n: Store.s.log.length, acc: c + w ? Math.round(c / (c + w) * 100) : null }; }
  const mocks = () => Store.s.attempts.filter(a => ["full", "mini", "sectional", "pyq"].includes(a.kind));

  function startSession(cfg) {
    if (!cfg.phases[0].qs.length) return toast("No questions available for this selection yet.");
    Quiz.start(cfg);
  }
  V.startSession = startSession;
  V.quickPractice = function (topic) {
    const sec = Object.keys(XAT.TOPICS).find(s => XAT.TOPICS[s].includes(topic));
    if (sec) startSession(XAT.Mock.practice(sec, topic, 10, { instant: true }));
  };

  /* ---------- plan helpers ---------- */
  function planDays() {
    const len = Store.planLength(), T = XAT.PLAN_TEMPLATE;
    return Array.from({ length: len }, (_, i) => {
      // compress / stretch the 30-day template to the actual number of days; keep the last 3 days as taper
      const ti = len === T.length ? i : (len - i <= 3 ? T.length - (len - i) : Math.min(T.length - 4, Math.floor(i * (T.length - 3) / Math.max(1, len - 3))));
      return Object.assign({ index: i, date: Store.addDays(Store.s.settings.startDate, i) }, T[Math.max(0, ti)]);
    });
  }
  V.planDays = planDays;
  V.runSession = runSession;
  function runSession(s) {
    if (s.mock) return startSession(XAT.Mock.build(s.mock, { instant: false, gk: true }));
    if (s.sec === "ANY" || !s.topic) {
      const w = V.weakTopics(1)[0];
      if (w) return startSession(XAT.Mock.practice(w.sec, w.topic, 15, { instant: true }));
      if (Object.keys(Store.s.mistakes).length) return startSession(XAT.Mock.revise());
      return startSession(XAT.Mock.build("mini", { instant: true }));
    }
    startSession(XAT.Mock.practice(s.sec, s.topic, s.sec === "GK" ? 15 : 10, { instant: true }));
  }
  function sessionHTML(s, i) {
    const tag = s.sec === "MOCK" ? `<span class="pill amber">MOCK</span>` : s.sec === "ANY" ? `<span class="pill">ALL</span>` : `<span class="pill ${s.sec}">${s.sec}</span>`;
    return `<div class="session"><div class="session-head">${tag}<b>${esc(s.title)}</b><span class="muted">${s.mins} min</span><span class="spacer"></span>
      ${XAT.TOPIC_VIDEO[s.topic] ? `<a class="btn ghost sm" href="${XAT.TOPIC_VIDEO[s.topic]}" target="_blank" rel="noopener" style="text-decoration:none">▶ Video</a>` : ""}
      <button class="btn sm" data-run="${i}">▶ ${s.mock ? "Start" : "Play"}</button></div>
      <ul>${s.tasks.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
  }
  function bindSessions(el, sessions) { el.querySelectorAll("[data-run]").forEach(b => b.onclick = () => runSession(sessions[+b.dataset.run])); }

  /* ---------- Dashboard ---------- */
  V.dashboard = function (v) {
    const o = overall(), days = planDays(), di = Store.planDayIndex(), day = days[di];
    const ms = mocks(), last = ms[ms.length - 1], weak = V.weakTopics(5);
    const secAcc = SEC_KEYS.map(s => { const t = topicStats().filter(x => x.sec === s); const c = t.reduce((a, x) => a + x.c, 0), w = t.reduce((a, x) => a + x.w, 0); return { label: secName(s), value: c + w ? Math.round(c / (c + w) * 100) : 0, color: Charts.colorFor(c + w ? c / (c + w) * 100 : null), note: `${c}/${c + w}` }; });
    v.innerHTML = `
      <div class="grid g4">
        <div class="card"><div class="stat-label">Days to XAT</div><div class="stat" style="color:var(--accent-2)">${Store.daysToExam()}</div><div class="small muted">${Store.s.settings.examDate}</div></div>
        <div class="card"><div class="stat-label">Questions solved</div><div class="stat">${o.n}</div><div class="small muted">${o.c} correct • ${o.w} wrong</div></div>
        <div class="card"><div class="stat-label">Overall accuracy</div><div class="stat" style="color:${Charts.colorFor(o.acc)}">${o.acc == null ? "—" : o.acc + "%"}</div><div class="small muted">target ≥ 75%</div></div>
        <div class="card"><div class="stat-label">Last mock</div><div class="stat">${last ? last.score.part1 : "—"}</div><div class="small muted">${last ? esc(last.title) + " • " + new Date(last.date).toLocaleDateString() : "No mock yet"}</div></div>
      </div>
      <div class="grid g2">
        <div class="card highlight"><div class="row"><h3 style="margin:0">Today — Day ${di + 1}: ${esc(day.type)} day</h3><span class="spacer"></span><a href="#plan">Full plan →</a></div>
          <div id="todaySessions">${day.s.map(sessionHTML).join("")}</div></div>
        <div>
          <div class="card"><h3>Accuracy by section</h3>${Charts.hbar(secAcc, { max: 100, fmt: v => v + "%" })}</div>
          <div class="card"><h3>Where you lack</h3>${weak.length ? weak.map(w => `<div class="row" style="margin:6px 0"><span class="pill ${w.sec}">${w.sec}</span><span>${esc(w.topic)}</span><span class="spacer"></span><span style="color:${Charts.colorFor(w.acc)};font-weight:700">${w.acc}%</span><button class="btn sm ghost" data-qp="${esc(w.topic)}">Fix</button></div>`).join("") : `<p class="muted">Solve a few questions in each topic — weak areas will appear here.</p>`}</div>
        </div>
      </div>
      <div class="grid g2">
        <div class="card"><h3>Mock score trend</h3>${Charts.line(ms.slice(-10).map((a, i) => ({ label: a.title, value: a.score.part1, short: "M" + (ms.length - Math.min(10, ms.length) + i + 1) })))}</div>
        <div class="card"><h3>XAT strategy</h3><ul>${XAT.STRATEGY.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
          <div class="row"><button class="btn" id="dMini">Quick mini mock</button><button class="btn ghost" id="dMist">Mistake Book (${Object.values(Store.s.mistakes).filter(m => !m.fixed).length})</button></div></div>
      </div>`;
    bindSessions($("todaySessions"), day.s);
    v.querySelectorAll("[data-qp]").forEach(b => b.onclick = () => V.quickPractice(b.dataset.qp));
    $("dMini").onclick = () => startSession(XAT.Mock.build("mini", { instant: Store.s.settings.instantDefault }));
    $("dMist").onclick = () => location.hash = "#revise";
  };

  /* ---------- Study plan ---------- */
  let selDay = null;
  V.plan = function (v) {
    const days = planDays(), di = Store.planDayIndex(); if (selDay == null || selDay >= days.length) selDay = di;
    const done = Object.keys(Store.s.planDone).filter(k => Store.s.planDone[k] && +k < days.length).length;
    const d = days[selDay];
    v.innerHTML = `
      <div class="card"><div class="row"><b>Day ${di + 1} of ${days.length}</b><span class="muted">• Started ${Store.s.settings.startDate} • Exam ${Store.s.settings.examDate} • ${done} days done</span><span class="spacer"></span><button class="btn ghost sm" id="resetPlan">Reset plan</button></div>
        <div class="progress" style="margin-top:12px"><div style="width:${(done / days.length) * 100}%"></div></div>
        <div class="day-list">${days.map(x => `<button class="day-chip ${Store.s.planDone[x.index] ? "done" : ""} ${x.index === di ? "today" : ""} ${x.type === "Mock" ? "mock" : ""} ${x.index === selDay ? "sel" : ""}" data-day="${x.index}" title="${x.date} • ${x.type}">${x.index + 1}</button>`).join("")}</div>
        <div class="small muted" style="margin-top:8px">Dashed = mock day • green = done • outlined = today</div></div>
      <div class="card highlight"><div class="row"><span class="pill green">Day ${selDay + 1}</span><span class="pill">${esc(d.type)} day</span><b>${d.date}</b><span class="muted">${d.s.reduce((a, s) => a + s.mins, 0)} min</span><span class="spacer"></span>
        <label class="chk"><input type="checkbox" id="dayDone" ${Store.s.planDone[selDay] ? "checked" : ""}> Done</label></div>
        <div id="daySessions">${d.s.map(sessionHTML).join("")}</div></div>`;
    v.querySelectorAll("[data-day]").forEach(b => b.onclick = () => { selDay = +b.dataset.day; V.plan(v); });
    $("dayDone").onchange = e => { Store.s.planDone[selDay] = e.target.checked; if (e.target.checked) Store.markActive(); Store.save(); V.plan(v); XAT.App.refreshChrome(); };
    $("resetPlan").onclick = () => { if (confirm("Restart the plan from today? Day ticks will be cleared (practice history is kept).")) { Store.s.settings.startDate = Store.today(); Store.s.planDone = {}; Store.save(); selDay = null; V.plan(v); XAT.App.refreshChrome(); } };
    bindSessions($("daySessions"), d.s);
  };

  /* ---------- Syllabus ---------- */
  V.syllabus = function (v) {
    const R = Store.s.settings.rules, st = topicStats();
    const total = R.counts.VALR + R.counts.DM + R.counts.QADI;
    v.innerHTML = `
      <div class="card"><h3>Exam pattern (as configured — verify on xatonline.in)</h3>
        <table><tr><th>Part</th><th>Section</th><th>Questions</th><th>Share of Part 1</th></tr>
        ${["VALR", "DM", "QADI"].map(s => `<tr><td>Part 1</td><td>${secName(s)}</td><td>${R.counts[s]}</td><td>${Math.round(R.counts[s] / total * 100)}%</td></tr>`).join("")}
        <tr><td>Part 1</td><td><b>Total</b></td><td><b>${total}</b></td><td>${R.part1Minutes} min, no sectional time limit</td></tr>
        <tr><td>Part 2</td><td>General Knowledge</td><td>${R.counts.GK}</td><td>${R.gkMinutes} min, not counted in percentile</td></tr></table>
        <p class="small muted">Marking: +${R.correct} correct • −${R.wrong} wrong • −${R.unattemptedPenalty} for each unattempted question beyond ${R.freeUnattempted} (Part 1) • GK: no negative marking. Essay writing has been discontinued.</p></div>
      ${Charts.hbar(["VALR", "DM", "QADI"].map(s => ({ label: secName(s), value: R.counts[s], color: { VALR: "#818cf8", DM: "#a78bfa", QADI: "#38bdf8" }[s] })), { fmt: v => v + " Q", labelWidth: 200 })}
      ${XAT.SYLLABUS.map(sec => `<div class="card"><h3><span class="pill ${sec.sec}">${sec.sec}</span> ${secName(sec.sec)}</h3>
        <table><tr><th>Topic</th><th>Typical weight</th><th>Priority</th><th>Your accuracy</th><th>Sub-topics</th><th></th></tr>
        ${sec.topics.map(t => { const s = st.find(x => x.topic === t.name); return `<tr><td><b>${esc(t.name)}</b><div class="progress" style="margin-top:6px;width:120px"><div style="width:${t.pct}%"></div></div></td><td>${t.weight}</td>
          <td><span class="pill ${t.priority === "High" ? "red" : t.priority === "Medium" ? "amber" : "green"}">${t.priority}</span></td>
          <td style="color:${Charts.colorFor(s && s.acc)}">${s && s.acc != null ? s.acc + "% (" + (s.c + s.w) + ")" : "—"}</td>
          <td class="small muted">${t.sub.join(" • ")}</td>
          <td><button class="btn sm ghost" data-qp="${esc(t.name)}">Practice</button>${XAT.TOPIC_VIDEO[t.name] ? ` <a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener" href="${XAT.TOPIC_VIDEO[t.name]}">▶</a>` : ""}</td></tr>`; }).join("")}</table></div>`).join("")}`;
    v.querySelectorAll("[data-qp]").forEach(b => b.onclick = () => V.quickPractice(b.dataset.qp));
  };

  /* ---------- Topic practice ---------- */
  let pSec = "VALR";
  function sourceOptions() {
    return `<option value="all">All questions</option><option value="original">Built-in originals</option><option value="pyq">All past papers (2019–2026)</option><option value="imported">Imported only</option>` + XAT.Mock.availableYears().map(y => `<option value="${y}">XAT ${y} paper</option>`).join("");
  }
  V.practice = function (v) {
    const st = topicStats();
    v.innerHTML = `
      <div class="card row"><div class="tabs">${SEC_KEYS.map(s => `<button class="tab ${s === pSec ? "active" : ""}" data-sec="${s}">${secName(s)}</button>`).join("")}</div></div>
      <div class="card row">
        <label>Questions <select id="pN">${[5, 10, 15, 20, 25].map(n => `<option ${n === 10 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label>Difficulty <select id="pD"><option value="">Any</option><option value="1">Easy</option><option value="2">Medium</option><option value="3">Hard</option></select></label>
        <label>Source <select id="pS">${sourceOptions()}</select></label>
        <label class="chk"><input type="checkbox" id="pI" checked> Instant feedback</label>
        <label class="chk"><input type="checkbox" id="pT"> Timed</label>
      </div>
      <div class="grid g2">${XAT.TOPICS[pSec].map(t => {
        const s = st.find(x => x.topic === t && x.sec === pSec); const avail = XAT.BANK.filter(q => q.topic === t).length;
        const gen = pSec === "QADI";
        return `<div class="card"><div class="row"><b>${esc(t)}</b><span class="spacer"></span>${s && s.acc != null ? `<span class="pill" style="color:${Charts.colorFor(s.acc)}">${s.acc}% • ${s.c + s.w} done</span>` : `<span class="pill">new</span>`}</div>
          <div class="small muted" style="margin:6px 0 10px">${avail} in bank${gen ? " + unlimited generated" : ""} • ${(XAT.TIPS[t] || [])[0] ? esc(XAT.TIPS[t][0]) : ""}</div>
          <div class="row"><button class="btn" data-start="${esc(t)}">Start</button>${XAT.TOPIC_VIDEO[t] ? `<a class="btn ghost" style="text-decoration:none" target="_blank" rel="noopener" href="${XAT.TOPIC_VIDEO[t]}">▶ MBA Wallah video</a>` : ""}</div></div>`; }).join("")}
        <div class="card"><b>Mixed ${pSec}</b><div class="small muted" style="margin:6px 0 10px">All topics of this section</div><button class="btn" data-start="">Start mixed</button></div>
      </div>`;
    v.querySelectorAll("[data-sec]").forEach(b => b.onclick = () => { pSec = b.dataset.sec; V.practice(v); });
    v.querySelectorAll("[data-start]").forEach(b => b.onclick = () => startSession(XAT.Mock.practice(pSec, b.dataset.start || null, +$("pN").value, { diff: $("pD").value, source: $("pS").value, instant: $("pI").checked, timed: $("pT").checked })));
  };

  /* ---------- Mock tests ---------- */
  V.mock = function (v) {
    const R = Store.s.settings.rules, ms = mocks().slice().reverse(), inst = Store.s.settings.instantDefault;
    v.innerHTML = `
      <div class="card"><h3>Options</h3><div class="row">
        <label class="chk"><input type="checkbox" id="mI" ${inst ? "checked" : ""}> Instant feedback (show right/wrong as soon as you answer)</label>
        <label class="chk"><input type="checkbox" id="mG" checked> Include GK part (full mock)</label>
        <label>Questions from <select id="mS">${sourceOptions()}</select></label></div>
        <p class="small muted">Questions are shuffled each time and least-seen questions come first; Quant & DI are freshly generated so no two mocks are alike. Imported past-year papers can be mixed in or used alone (choose a year).</p></div>
      <div class="grid g3">
        <div class="card highlight"><h3>Full XAT mock</h3><p class="muted small">${R.counts.VALR + R.counts.DM + R.counts.QADI} Q in ${R.part1Minutes} min + GK ${R.counts.GK} Q in ${R.gkMinutes} min. Exact XAT marking.</p><button class="btn" data-m="full">Start full mock</button></div>
        <div class="card"><h3>Mini mock</h3><p class="muted small">30 mixed questions in 60 minutes — ideal for weekdays.</p><button class="btn" data-m="mini">Start mini mock</button></div>
        <div class="card"><h3>Sectional</h3><p class="muted small">One section, proportional time.</p><div class="row">${SEC_KEYS.map(s => `<button class="btn ghost sm" data-sec="${s}">${s}</button>`).join("")}</div></div>
      </div>
      <div class="card"><h3>Mock history</h3>${ms.length ? `<table><tr><th>Date</th><th>Mock</th><th>Score</th><th>Correct / Wrong / Skipped</th><th>Accuracy</th><th></th></tr>
        ${ms.map(a => `<tr><td>${new Date(a.date).toLocaleString()}</td><td>${esc(a.title)}${a.instant ? ' <span class="pill">instant</span>' : ""}</td><td><b>${a.score.part1}</b> / ${a.score.max}</td><td>${a.score.p1.c} / ${a.score.p1.w} / ${a.score.p1.u}</td><td>${a.score.p1.c + a.score.p1.w ? Math.round(a.score.p1.c / (a.score.p1.c + a.score.p1.w) * 100) : 0}%</td>
          <td>${a.questions ? `<button class="btn sm ghost" data-res="${a.id}">Result</button>` : ""}</td></tr>`).join("")}</table>` : `<p class="muted">No mocks yet. Your first full mock is on Day 11 of the plan — or start one now.</p>`}</div>`;
    const opts = () => ({ instant: $("mI").checked, gk: $("mG").checked, source: $("mS").value });
    v.querySelectorAll("[data-m]").forEach(b => b.onclick = () => startSession(XAT.Mock.build(b.dataset.m, opts())));
    v.querySelectorAll("[data-sec]").forEach(b => b.onclick = () => startSession(XAT.Mock.build("sectional", Object.assign(opts(), { sec: b.dataset.sec }))));
    v.querySelectorAll("[data-res]").forEach(b => b.onclick = () => Quiz.renderResult(Store.s.attempts.find(a => a.id === b.dataset.res)));
  };

  /* ---------- Analytics ---------- */
  let aMode = "all";
  V.analytics = function (v) {
    const st = topicStats(aMode), ms = mocks();
    const bySec = SEC_KEYS.map(s => { const t = st.filter(x => x.sec === s); const c = t.reduce((a, x) => a + x.c, 0), w = t.reduce((a, x) => a + x.w, 0), n = t.reduce((a, x) => a + x.n, 0), tm = t.reduce((a, x) => a + x.time, 0); return { s, c, w, n, acc: c + w ? Math.round(c / (c + w) * 100) : null, avgT: n ? Math.round(tm / n) : 0 }; });
    // daily accuracy, last 14 days
    const daily = []; for (let i = 13; i >= 0; i--) { const d = Store.addDays(Store.today(), -i); const ls = Store.s.log.filter(l => new Date(l.ts).toLocaleDateString("en-CA") === d); const c = ls.filter(l => l.ok === true).length, w = ls.filter(l => l.ok === false).length; daily.push({ label: d, value: c + w ? Math.round(c / (c + w) * 100) : 0, short: d.slice(8), n: ls.length }); }
    const sorted = st.filter(t => t.c + t.w > 0).sort((a, b) => a.acc - b.acc);
    const weak = sorted.filter(t => t.c + t.w >= 3).slice(0, 5);
    const neglected = XAT.SYLLABUS.flatMap(s => s.topics.filter(t => t.priority === "High" && !st.find(x => x.topic === t.name && x.n >= 5)).map(t => ({ sec: s.sec, topic: t.name })));
    v.innerHTML = `
      <div class="card row"><div class="tabs">${[["all", "All activity"], ["practice", "Practice"], ["mock", "Mocks only"]].map(([k, l]) => `<button class="tab ${k === aMode ? "active" : ""}" data-mode="${k}">${l}</button>`).join("")}</div></div>
      <div class="grid g4">${bySec.map(b => `<div class="card"><span class="pill ${b.s}">${b.s}</span><div class="stat" style="color:${Charts.colorFor(b.acc)}">${b.acc == null ? "—" : b.acc + "%"}</div><div class="small muted">${b.c} ✓ • ${b.w} ✗ • ${b.n} seen • ${b.avgT}s / Q</div></div>`).join("")}</div>
      <div class="grid g2">
        <div class="card"><h3>🚩 Where you lack</h3>${weak.length ? weak.map(w => `<div class="row" style="margin:8px 0"><span class="pill ${w.sec}">${w.sec}</span><b>${esc(w.topic)}</b><span class="spacer"></span><span style="color:${Charts.colorFor(w.acc)}">${w.acc}% of ${w.c + w.w}</span><button class="btn sm" data-qp="${esc(w.topic)}">Practice</button></div>`).join("") : `<p class="muted">Need at least 3 answered questions per topic.</p>`}
          ${neglected.length ? `<h3 style="margin-top:14px">Not practised enough (high priority)</h3><div class="row">${neglected.map(n => `<button class="btn ghost sm" data-qp="${esc(n.topic)}">${esc(n.topic)}</button>`).join("")}</div>` : ""}</div>
        <div class="card"><h3>Accuracy by topic</h3>${sorted.length ? Charts.hbar(sorted.map(t => ({ label: t.topic, value: t.acc, color: Charts.colorFor(t.acc), note: `${t.c}/${t.c + t.w}` })), { max: 100, fmt: v => v + "%", labelWidth: 190 }) : `<p class="muted">No data yet.</p>`}</div>
      </div>
      <div class="grid g2">
        <div class="card"><h3>Mock scores</h3>${Charts.line(ms.map((a, i) => ({ label: a.title + " " + new Date(a.date).toLocaleDateString(), value: a.score.part1, short: "M" + (i + 1) })))}</div>
        <div class="card"><h3>Daily accuracy (last 14 days)</h3>${Charts.line(daily, { max: 100 })}</div>
      </div>
      <div class="card"><h3>Topic table</h3><table><tr><th>Section</th><th>Topic</th><th>Seen</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Avg time</th></tr>
        ${st.sort((a, b) => (a.acc ?? 101) - (b.acc ?? 101)).map(t => `<tr><td><span class="pill ${t.sec}">${t.sec}</span></td><td>${esc(t.topic)}</td><td>${t.n}</td><td>${t.c}</td><td>${t.w}</td><td>${t.u}</td><td style="color:${Charts.colorFor(t.acc)};font-weight:700">${t.acc == null ? "—" : t.acc + "%"}</td><td>${t.avgT}s</td></tr>`).join("") || `<tr><td colspan="8" class="muted">Start practising to see your breakdown.</td></tr>`}</table></div>
      ${ms.length ? `<div class="card"><h3>Marks awarded vs deducted (mocks)</h3><table><tr><th>Mock</th><th>+ Awarded</th><th>− Wrong</th><th>− Unattempted</th><th>Net</th></tr>${ms.slice(-10).reverse().map(a => `<tr><td>${esc(a.title)} • ${new Date(a.date).toLocaleDateString()}</td><td style="color:var(--good)">+${a.score.plus}</td><td style="color:var(--bad)">−${a.score.minus}</td><td style="color:var(--bad)">−${a.score.unPenalty}</td><td><b>${a.score.part1}</b></td></tr>`).join("")}</table></div>` : ""}`;
    v.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { aMode = b.dataset.mode; V.analytics(v); });
    v.querySelectorAll("[data-qp]").forEach(b => b.onclick = () => V.quickPractice(b.dataset.qp));
  };

  /* ---------- Mistake book ---------- */
  V.revise = function (v) {
    const all = Object.entries(Store.s.mistakes).sort((a, b) => b[1].addedAt - a[1].addedAt);
    const open = all.filter(([, m]) => !m.fixed);
    v.innerHTML = `
      <div class="card row"><b>${open.length} open mistakes</b><span class="muted">• ${all.length - open.length} fixed</span><span class="spacer"></span>
        <button class="btn" id="revAll" ${open.length ? "" : "disabled"}>Re-attempt all (instant feedback)</button><button class="btn ghost" id="clrFixed">Clear fixed</button></div>
      ${all.length ? all.map(([id, m]) => `<details class="card"><summary><span class="pill ${m.q.sec}">${m.q.sec}</span> <span class="pill">${esc(m.q.topic)}</span>${m.q.year ? ` <span class="pill amber">📄 XAT ${m.q.year}</span>` : ""} ${m.fixed ? '<span class="pill green">fixed</span>' : '<span class="pill red">open</span>'} ${esc(String(m.q.q).replace(/<[^>]+>/g, " ").slice(0, 110))}…</summary>
        ${m.passage ? `<div class="passage" style="margin-top:10px">${m.passage.html ? m.passage.text : esc(m.passage.text)}</div>` : ""}
        <div class="q-text" style="margin-top:10px">${m.q.html ? m.q.q : esc(m.q.q)}</div>
        ${m.q.options.map((o, i) => `<div class="opt locked ${i === m.q.answer ? "right" : i === m.chosen ? "wrong" : ""}"><span class="key">${"ABCDE"[i]}</span><span>${esc(o)}</span></div>`).join("")}
        <div class="feedback"><b>Solution:</b> ${esc(m.q.exp || "")}</div>
        <div class="row" style="margin-top:8px"><button class="btn sm ghost" data-tut="${id}">🤖 Explain</button><button class="btn sm ghost" data-del="${id}">Remove</button></div></details>`).join("") : `<div class="card muted">Wrong answers from practice and mocks land here automatically.</div>`}`;
    if (open.length) $("revAll").onclick = () => startSession(XAT.Mock.revise(50));
    $("clrFixed").onclick = () => { for (const [id, m] of all) if (m.fixed) delete Store.s.mistakes[id]; Store.save(); V.revise(v); };
    v.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { delete Store.s.mistakes[b.dataset.del]; Store.save(); V.revise(v); });
    v.querySelectorAll("[data-tut]").forEach(b => b.onclick = () => { const m = Store.s.mistakes[b.dataset.tut]; if (m.passage && m.q.passage) XAT.PASSAGES[m.q.passage] = m.passage; XAT.Tutor.openWith(m.q, m.chosen); });
  };

  /* ---------- Resources ---------- */
  V.resources = function (v) {
    v.innerHTML = XAT.RESOURCES.map(g => `<div class="card"><h3>${esc(g.group)}</h3>${g.items.map(i => `<div style="margin:6px 0">🔗 <a href="${i.url}" target="_blank" rel="noopener">${esc(i.title)}</a>${i.note ? ` <span class="small muted">— ${esc(i.note)}</span>` : ""}</div>`).join("")}</div>`).join("") + `
      <div class="card"><h3>My links</h3>${Store.s.customLinks.map((l, i) => `<div class="row" style="margin:6px 0">🔗 <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)}</a><span class="spacer"></span><button class="btn sm ghost" data-rm="${i}">Remove</button></div>`).join("") || `<p class="muted small">Add your own MBA Wallah videos or notes.</p>`}
        <div class="row" style="margin-top:10px"><input id="lt" placeholder="Title" style="flex:1"><input id="lu" placeholder="https://…" style="flex:2"><button class="btn" id="addL">Add</button></div></div>`;
    $("addL").onclick = () => { const t = $("lt").value.trim(), u = $("lu").value.trim(); if (!/^https?:\/\//.test(u)) return toast("Enter a full http(s) link"); Store.s.customLinks.push({ title: t || u, url: u }); Store.save(); V.resources(v); };
    v.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { Store.s.customLinks.splice(+b.dataset.rm, 1); Store.save(); V.resources(v); });
  };

  /* ---------- Settings ---------- */
  V.settings = function (v) {
    const s = Store.s.settings, R = s.rules;
    const num = (id, val, step) => `<input type="number" id="${id}" value="${val}" step="${step || 1}" style="width:90px">`;
    v.innerHTML = `
      <div class="grid g2">
        <div class="card"><h3>Exam & plan</h3>
          <div class="row"><label>Exam date <input type="date" id="sExam" value="${s.examDate}"></label><label>Plan start <input type="date" id="sStart" value="${s.startDate}"></label></div>
          <div class="row" style="margin-top:10px"><label class="chk"><input type="checkbox" id="sInst" ${s.instantDefault ? "checked" : ""}> Instant feedback on by default in mocks</label></div>
          <div class="row" style="margin-top:10px"><label>Theme <select id="sTheme"><option value="light" ${s.theme !== "dark" ? "selected" : ""}>Light (paper)</option><option value="dark" ${s.theme === "dark" ? "selected" : ""}>Dark</option></select></label>
          <label>Daily question goal <input type="number" id="sGoal" value="${s.dailyGoal || 40}" min="5" step="5" style="width:90px"></label></div></div>
        <div class="card"><h3>XAT rules</h3>
          <div class="row">VALR ${num("rV", R.counts.VALR)} DM ${num("rD", R.counts.DM)} QADI ${num("rQ", R.counts.QADI)} GK ${num("rG", R.counts.GK)}</div>
          <div class="row" style="margin-top:8px">Part 1 min ${num("rT", R.part1Minutes)} GK min ${num("rGT", R.gkMinutes)}</div>
          <div class="row" style="margin-top:8px">+Correct ${num("rC", R.correct, .05)} −Wrong ${num("rW", R.wrong, .05)}</div>
          <div class="row" style="margin-top:8px">Free unattempted ${num("rF", R.freeUnattempted)} −Each extra ${num("rU", R.unattemptedPenalty, .05)}</div>
          <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="rReset">Restore defaults</button></div></div>
      </div>
      <div class="card"><h3>AI tutor (Claude)</h3>
        <p class="small muted">Your API key is stored only in this browser's local storage and sent only to api.anthropic.com. Get one at console.anthropic.com. Without a key the tutor works offline with built-in solutions and tips.</p>
        <div class="row"><input type="password" id="sKey" value="${esc(s.apiKey)}" placeholder="sk-ant-…" style="flex:1"><select id="sModel">${[["claude-opus-5-5", "Claude Opus 5.5 (best)"], ["claude-sonnet-5-5", "Claude Sonnet 5.5 (cheaper)"], ["claude-haiku-5-5", "Claude Haiku 5.5 (cheapest)"]].map(([k, l]) => `<option value="${k}" ${s.model === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
      <div class="row"><button class="btn" id="sSave">Save settings</button></div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card"><h3>Import questions (past papers)</h3>
          <p class="small muted">Add XAT previous-year papers you own as JSON. Each question: <span class="kbd">sec</span> (VALR/DM/QADI/GK), <span class="kbd">topic</span>, <span class="kbd">q</span>, <span class="kbd">options</span>, <span class="kbd">answer</span> (0-based), <span class="kbd">exp</span>, <span class="kbd">year</span>, optional <span class="kbd">passage</span> id. See <a href="data/import-template.json" target="_blank">data/import-template.json</a>.</p>
          <input type="file" id="qFile" accept=".json"><p class="small muted" id="impInfo">${Store.s.imported.questions.length} imported questions${XAT.Mock.availableYears().length ? " • years: " + XAT.Mock.availableYears().join(", ") : ""}</p>
          <button class="btn ghost sm" id="clrImp">Remove imported questions</button></div>
        <div class="card"><h3>Backup</h3><p class="small muted">Everything (progress, mocks, mistakes) lives in this browser. Export a backup now and then.</p>
          <div class="row"><button class="btn ghost" id="exp">Export backup</button><label class="btn ghost">Restore backup<input type="file" id="impB" accept=".json" hidden></label><button class="btn bad" id="wipe">Reset everything</button></div></div>
      </div>`;
    const n = id => +$(id).value;
    $("sSave").onclick = () => {
      Object.assign(s, { examDate: $("sExam").value, startDate: $("sStart").value, instantDefault: $("sInst").checked, theme: $("sTheme").value, dailyGoal: Math.max(5, +$("sGoal").value || 40), apiKey: $("sKey").value.trim(), model: $("sModel").value });
      Object.assign(R, { part1Minutes: n("rT"), gkMinutes: n("rGT"), correct: n("rC"), wrong: n("rW"), freeUnattempted: n("rF"), unattemptedPenalty: n("rU") });
      R.counts = { VALR: n("rV"), DM: n("rD"), QADI: n("rQ"), GK: n("rG") };
      Store.save(); XAT.App.refreshChrome(); toast("Settings saved");
    };
    $("rReset").onclick = () => { s.rules = JSON.parse(JSON.stringify(XAT.DEFAULT_RULES)); Store.save(); V.settings(v); toast("Rules restored"); };
    $("qFile").onchange = e => readFile(e.target.files[0], txt => {
      try {
        const data = JSON.parse(txt); const qs = Array.isArray(data) ? data : data.questions || []; const ps = data.passages || {};
        let ok = 0; const bad = [];
        qs.forEach((q, i) => {
          if (!XAT.SECTIONS[q.sec] || !q.q || !Array.isArray(q.options) || !(q.answer >= 0 && q.answer < q.options.length)) { bad.push(i + 1); return; }
          q.id = "imp-" + (q.id || (q.year || "x") + "-" + Date.now().toString(36) + "-" + i); q.source = "imported"; q.topic = q.topic || XAT.TOPICS[q.sec][0]; q.diff = q.diff || 2; q.html = false;
          if (q.passage) q.passage = "imp-" + q.passage;
          Store.s.imported.questions.push(q); XAT.BANK.push(q); ok++;
        });
        Object.entries(ps).forEach(([k, p]) => { const obj = typeof p === "string" ? { title: "Passage", text: p } : p; obj.html = false; Store.s.imported.passages["imp-" + k] = obj; XAT.PASSAGES["imp-" + k] = obj; });
        Store.save(); toast(`Imported ${ok} questions${bad.length ? `, skipped ${bad.length} invalid` : ""}`); V.settings(v);
      } catch (err) { toast("Invalid JSON: " + err.message); }
    });
    $("clrImp").onclick = () => { if (!confirm("Remove all imported questions?")) return; Store.s.imported = { questions: [], passages: {} }; Store.save(); location.reload(); };
    $("exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([Store.exportJSON()], { type: "application/json" })); a.download = "xat-prep-backup-" + Store.today() + ".json"; a.click(); };
    $("impB").onchange = e => readFile(e.target.files[0], txt => { try { Store.importJSON(txt); location.reload(); } catch (err) { toast(err.message); } });
    $("wipe").onclick = () => { if (confirm("Delete ALL progress, mocks and settings? This cannot be undone.")) { Store.reset(); location.reload(); } };
  };
  function readFile(f, cb) { if (!f) return; const r = new FileReader(); r.onload = () => cb(r.result); r.readAsText(f); }
})();
