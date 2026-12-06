/* Test engine shared by Topic Practice, Mock Tests and the Mistake Book. */
(function () {
  const L = "ABCDE";
  const fmtT = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); };
  const qText = q => q.html ? q.q : esc(q.q);
  const passageOf = q => q.passage ? XAT.PASSAGES[q.passage] : null;

  /* ---------- scoring (XAT rules) ---------- */
  function score(session) {
    const R = Store.s.settings.rules;
    const bySec = {}; let p1 = { c: 0, w: 0, u: 0, n: 0 }, gk = { c: 0, w: 0, u: 0, n: 0 };
    session.phases.forEach(ph => ph.qs.forEach(q => {
      const r = session.resp[q.id]; const k = r == null ? "u" : r === q.answer ? "c" : "w";
      const s = bySec[q.sec] || (bySec[q.sec] = { c: 0, w: 0, u: 0, n: 0, t: 0 });
      s[k]++; s.n++; s.t += session.time[q.id] || 0;
      const bucket = q.sec === "GK" ? gk : p1; bucket[k]++; bucket.n++;
    }));
    // Unattempted allowance scales with paper size for shorter tests (8 of 75 in a full XAT).
    const fullN = R.counts.VALR + R.counts.DM + R.counts.QADI;
    const free = p1.n >= fullN ? R.freeUnattempted : Math.floor(R.freeUnattempted * p1.n / fullN);
    const unPenalty = Math.max(0, p1.u - free) * R.unattemptedPenalty;
    const plus = p1.c * R.correct, minus = p1.w * R.wrong;
    const part1 = +(plus - minus - unPenalty).toFixed(2);
    Object.values(bySec).forEach(s => { s.score = +(s.c * R.correct - (s === bySec.GK ? s.w * R.gkNegative : s.w * R.wrong)).toFixed(2); s.acc = s.c + s.w ? Math.round(s.c / (s.c + s.w) * 100) : null; });
    return { part1, plus, minus: +minus.toFixed(2), unPenalty: +unPenalty.toFixed(2), free, p1, gk: gk.n ? +(gk.c * R.correct - gk.w * R.gkNegative).toFixed(2) : null, gkStats: gk, bySec, max: p1.n * R.correct };
  }

  /* ---------- session ---------- */
  let S = null, timer = null;
  const ACTIVE_KEY = "xatprep.activeTest";
  const inBank = q => XAT.BANK.some(b => b.id === q.id);
  function persist() {
    if (!S || S.finished) return;
    try {
      const passages = {};
      const phases = S.phases.map(ph => Object.assign({}, ph, { qs: ph.qs.map(q => {
        if (inBank(q)) return { ref: q.id };
        if (q.passage && XAT.PASSAGES[q.passage]) passages[q.passage] = XAT.PASSAGES[q.passage];
        return q;
      }) }));
      const copy = Object.assign({}, S, { phases, passages, savedAt: Date.now() });
      delete copy.onFinish;
      localStorage.setItem(ACTIVE_KEY, JSON.stringify(copy));
    } catch (e) { console.error("Could not save the running test", e); }
  }
  function clearPersisted() { try { localStorage.removeItem(ACTIVE_KEY); } catch (e) { /* ignore */ } }
  const Quiz = {
    get active() { return S && !S.finished ? S : null; },
    start(cfg) {
      S = Object.assign({ ticks: 0, phaseIdx: 0, cur: 0, resp: {}, status: {}, locked: {}, time: {}, logged: {}, startTs: Date.now(), finished: false }, cfg);
      S.phases.forEach(ph => ph.qs.forEach(q => { S.status[q.id] = "nv"; }));
      Quiz.beginPhase();
    },
    beginPhase() {
      const ph = S.phases[S.phaseIdx]; S.cur = 0; S.phaseStart = Date.now(); S.lastTick = Date.now();
      S.remaining = ph.seconds || null;
      clearInterval(timer);
      timer = setInterval(tick, 1000);
      render();
    },
    stop() { clearInterval(timer); timer = null; S = null; clearPersisted(); },
    // Resume a test that was running when the page was reloaded or closed. The clock pauses while the page is closed.
    restore() {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(ACTIVE_KEY)); } catch (e) { saved = null; }
      if (!saved || saved.finished || !saved.phases) return false;
      Object.assign(XAT.PASSAGES, saved.passages || {});
      const phases = saved.phases.map(ph => Object.assign({}, ph, { qs: ph.qs.map(q => q.ref ? XAT.BANK.find(b => b.id === q.ref) : q).filter(Boolean) }));
      if (!phases[saved.phaseIdx] || !phases[saved.phaseIdx].qs.length) { clearPersisted(); return false; }
      const away = Date.now() - (saved.savedAt || Date.now());
      S = Object.assign(saved, { phases, startTs: saved.startTs + away, phaseStart: (saved.phaseStart || Date.now()) + away, lastTick: Date.now() });
      delete S.passages; delete S.savedAt;
      if (S.cur >= phase().qs.length) S.cur = 0;
      clearInterval(timer);
      timer = setInterval(tick, 1000);
      render();
      toast("Resumed your test where you left off");
      return true;
    },
    score,
    persistNow: () => persist(),
    review(attempt, startIdx) { renderReview(attempt, startIdx || 0, "all"); }
  };
  window.Quiz = Quiz;

  function tick() {
    if (!S) return clearInterval(timer);
    const now = Date.now(), dt = (now - S.lastTick) / 1000; S.lastTick = now;
    const q = curQ(); if (q) S.time[q.id] = (S.time[q.id] || 0) + dt;
    const el = document.getElementById("qTimer");
    if (S.remaining != null) {
      S.remaining -= dt;
      if (el) { el.textContent = fmtT(S.remaining); el.classList.toggle("low", S.remaining < 300); }
      if (S.remaining <= 0) { toast("Time up!"); submitPhase(true); }
    } else if (el) el.textContent = fmtT((now - S.startTs) / 1000);
    if (S && ++S.ticks % 5 === 0) persist();
  }
  const phase = () => S.phases[S.phaseIdx];
  const curQ = () => phase() && phase().qs[S.cur];

  function sections() { const out = []; phase().qs.forEach((q, i) => { if (!out.find(o => o.sec === q.sec)) out.push({ sec: q.sec, first: i }); }); return out; }

  function render() {
    const ph = phase(), q = curQ(); if (!q) return;
    if (S.status[q.id] === "nv") S.status[q.id] = "na";
    const p = passageOf(q);
    const locked = S.locked[q.id];
    const chosen = S.resp[q.id];
    const live = S.instant ? liveScore() : null;
    document.getElementById("pageTitle").textContent = S.title;
    persist();
    document.getElementById("pageSub").textContent = ph.name + (S.instant ? " • instant feedback ON" : "");
    const secs = sections();
    const v = document.getElementById("view");
    v.innerHTML = `
      <div class="card row test-bar">
        <div class="tabs">${secs.map(s => `<button class="tab ${s.sec === q.sec ? "active" : ""}" data-jump="${s.first}">${XAT.SECTIONS[s.sec] ? XAT.SECTIONS[s.sec].name : s.sec}</button>`).join("")}</div>
        <div class="spacer"></div>
        ${live ? `<span class="pill green">✓ ${live.c}</span><span class="pill red">✗ ${live.w}</span><b>Score: ${live.s}</b>` : ""}
        <span class="muted small">${S.remaining != null ? "Time left" : "Elapsed"}</span><span class="timer" id="qTimer">${S.remaining != null ? fmtT(S.remaining) : fmtT((Date.now() - S.startTs) / 1000)}</span>
      </div>
      <div class="q-wrap ${p ? "with-passage" : ""}">
        <div class="card">
          <div class="row" style="margin-bottom:10px"><span class="pill ${q.sec}">${q.sec}</span><span class="pill">${esc(q.topic)}</span>${q.year ? `<span class="pill amber">📄 From XAT ${q.year} paper${q.num ? " · Q" + q.num : ""}</span>` : `<span class="pill">${q.source === "generated" ? "Practice (generated)" : "Practice (XAT-style original)"}</span>`}<span class="spacer"></span><span class="muted small">Q ${S.cur + 1} of ${ph.qs.length}</span></div>
          <div class="q-main">
            ${p ? `<div class="passage"><b>${esc(p.title || "Passage")}</b>\n\n${p.html ? p.text : esc(p.text)}</div>` : ""}
            <div>
              <div class="q-text">${qText(q)}</div>
              <div id="opts" class="${q.options.every(o => !o) ? "opts-row" : ""}">${q.options.map((o, i) => {
                let cls = "opt"; if (chosen === i) cls += " sel";
                if (locked) { cls += " locked"; if (i === q.answer) cls += " right"; else if (i === chosen) cls += " wrong"; }
                return `<div class="${cls}" data-opt="${i}"><span class="key">${L[i]}</span>${o ? `<span>${esc(o)}</span>` : ""}</div>`;
              }).join("")}</div>
              ${locked ? feedbackHTML(q, chosen) : ""}
            </div>
          </div>
          <div class="row" style="margin-top:14px">
            <button class="btn ghost" data-act="prev" ${S.cur === 0 ? "disabled" : ""}>← Previous</button>
            ${S.instant ? "" : `<button class="btn ghost" data-act="clear">Clear</button><button class="btn warn" data-act="review">Mark for review &amp; next</button>`}
            <span class="spacer"></span>
            <button class="btn" data-act="next">${S.instant ? "Next →" : "Save &amp; next →"}</button>
          </div>
        </div>
        <div class="card">
          <div class="row"><b>Questions</b><span class="spacer"></span></div>
          <div class="palette" style="margin-top:10px">${ph.qs.map((x, i) => `<button class="pal ${palClass(x)} ${i === S.cur ? "cur" : ""}" data-jump="${i}">${i + 1}</button>`).join("")}</div>
          <div class="legend">${S.instant ? `<span><i style="background:var(--good)"></i>Correct</span><span><i style="background:var(--bad)"></i>Wrong</span>` :
            `<span><i style="background:var(--good)"></i>Answered</span><span><i style="background:var(--bad)"></i>Not answered</span><span><i style="background:var(--violet)"></i>Marked</span><span><i style="background:var(--card-2);border:1px solid var(--border)"></i>Not visited</span>`}</div>
          <div class="small muted" style="margin-top:10px">${counts()}</div>
          <button class="btn bad" style="width:100%;margin-top:12px" data-act="submit">Submit ${S.phases.length > 1 && S.phaseIdx === 0 ? "Part 1" : "test"}</button>
          <div class="small muted" style="margin-top:8px">Keys: <span class="kbd">A–E</span> choose, <span class="kbd">→</span> next, <span class="kbd">←</span> prev</div>
        </div>
      </div>`;
    v.querySelectorAll("[data-opt]").forEach(el => el.onclick = () => choose(+el.dataset.opt));
    v.querySelectorAll("[data-jump]").forEach(el => el.onclick = () => { S.cur = +el.dataset.jump; render(); });
    v.querySelectorAll("[data-act]").forEach(el => el.onclick = () => act(el.dataset.act));
    const tb = v.querySelector("[data-tutor]"); if (tb) tb.onclick = () => XAT.Tutor.openWith(q, chosen);
  }

  function feedbackHTML(q, chosen) {
    const ok = chosen === q.answer;
    const tips = (q.tip ? [q.tip] : []).concat((XAT.TIPS[q.topic] || []).slice(0, 1));
    return `<div class="feedback ${ok ? "good" : "bad"}"><b>${ok ? "✓ Correct" : chosen == null ? "Not attempted" : "✗ Incorrect"}</b> — answer: <b>${L[q.answer]}</b>${!ok && chosen != null ? ` (you chose ${L[chosen]}, −${Store.s.settings.rules.wrong})` : ok ? ` (+${Store.s.settings.rules.correct})` : ""}
<b>Solution:</b> ${q.expHtml ? `<div class="pyq-sol">${q.expHtml}</div>` : esc(q.exp || "—")}
${tips.length ? `<b>Tip:</b> ${esc(tips.join(" • "))}` : ""}
<button class="btn sm ghost" data-tutor="1" style="margin-top:8px">🤖 Explain with AI tutor</button></div><div id="tutorInline"></div>`;
  }

  function palClass(q) {
    if (S.instant) return S.locked[q.id] ? (S.resp[q.id] === q.answer ? "rgt" : "wrg") : "";
    return { nv: "", na: "notans", a: "ans", r: "review", ar: "ansreview" }[S.status[q.id]] || "";
  }
  function counts() {
    const qs = phase().qs; const c = { a: 0, na: 0, r: 0, nv: 0 };
    qs.forEach(q => { const s = S.status[q.id]; if (s === "a" || s === "ar") c.a++; else if (s === "r") c.r++; else if (s === "nv") c.nv++; else c.na++; });
    return `Answered ${c.a} • Not answered ${c.na} • Marked ${c.r} • Not visited ${c.nv}`;
  }
  function liveScore() {
    const R = Store.s.settings.rules; let c = 0, w = 0;
    S.phases.forEach(ph => ph.qs.forEach(q => { if (S.locked[q.id]) { if (S.resp[q.id] === q.answer) c++; else w++; } }));
    return { c, w, s: +(c * R.correct - w * R.wrong).toFixed(2) };
  }

  function choose(i) {
    const q = curQ(); if (S.locked[q.id]) return;
    if (S.instant) {
      S.resp[q.id] = i; S.locked[q.id] = true; S.status[q.id] = "a";
      if (!S.logged[q.id]) { Store.logAnswer(q, i, S.time[q.id], S.kind); S.logged[q.id] = true; Store.markActive(); Store.save(); }
    } else {
      S.resp[q.id] = S.resp[q.id] === i ? undefined : i;
      if (S.resp[q.id] === undefined) delete S.resp[q.id];
      S.status[q.id] = S.resp[q.id] != null ? (S.status[q.id] === "r" || S.status[q.id] === "ar" ? "ar" : "a") : "na";
    }
    render();
  }
  function act(a) {
    const q = curQ(), n = phase().qs.length;
    if (a === "prev" && S.cur > 0) S.cur--;
    else if (a === "next") { if (!S.instant) S.status[q.id] = S.resp[q.id] != null ? (S.status[q.id] === "ar" ? "ar" : "a") : "na"; if (S.cur < n - 1) S.cur++; }
    else if (a === "review") { S.status[q.id] = S.resp[q.id] != null ? "ar" : "r"; if (S.cur < n - 1) S.cur++; }
    else if (a === "clear") { delete S.resp[q.id]; S.status[q.id] = "na"; }
    else if (a === "submit") return submitPhase(false);
    render();
  }
  document.addEventListener("keydown", e => {
    if (!Quiz.active || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const k = e.key.toUpperCase();
    if ("ABCDE".includes(k) && k.length === 1) { const i = "ABCDE".indexOf(k); if (curQ() && i < curQ().options.length) choose(i); }
    else if (e.key === "ArrowRight") act("next");
    else if (e.key === "ArrowLeft") act("prev");
  });

  function submitPhase(force) {
    const ph = phase();
    if (!force) {
      const un = ph.qs.filter(q => S.resp[q.id] == null).length;
      if (!confirm(`Submit ${ph.name}? ${un} question(s) unattempted.`)) return;
    }
    if (S.phaseIdx < S.phases.length - 1) { S.phaseIdx++; toast("Starting " + phase().name); Quiz.beginPhase(); return; }
    finish();
  }

  function finish() {
    clearInterval(timer); S.finished = true; clearPersisted();
    const all = S.phases.flatMap(ph => ph.qs);
    all.forEach(q => { if (!S.logged[q.id]) { Store.logAnswer(q, S.resp[q.id] == null ? null : S.resp[q.id], S.time[q.id], S.kind); S.logged[q.id] = true; } });
    const sc = score(S);
    const passages = {}; all.forEach(q => { if (q.passage && XAT.PASSAGES[q.passage]) passages[q.passage] = XAT.PASSAGES[q.passage]; });
    const attempt = { id: "a" + Date.now(), kind: S.kind, title: S.title, date: Date.now(), instant: !!S.instant, duration: Math.round((Date.now() - S.startTs) / 1000),
      questions: all, passages, resp: Object.assign({}, S.resp), time: Object.fromEntries(Object.entries(S.time).map(([k, v]) => [k, Math.round(v)])), score: sc };
    Store.s.attempts.push(attempt); Store.markActive(); Store.save();
    if (S.onFinish) S.onFinish(attempt);
    S = null;
    renderResult(attempt);
  }

  /* ---------- results & review ---------- */
  function renderResult(at) {
    const sc = at.score, R = Store.s.settings.rules;
    document.getElementById("pageTitle").textContent = "Result — " + at.title;
    document.getElementById("pageSub").textContent = new Date(at.date).toLocaleString() + " • " + fmtT(at.duration);
    const secRows = Object.entries(sc.bySec).map(([k, s]) => `<tr><td><span class="pill ${k}">${k}</span></td><td>${s.n}</td><td>${s.c + s.w}</td><td style="color:var(--good)">${s.c}</td><td style="color:var(--bad)">${s.w}</td><td>${s.u}</td><td>${s.acc == null ? "—" : s.acc + "%"}</td><td><b>${s.score}</b></td><td>${fmtT(s.t)}</td></tr>`).join("");
    const weak = Object.entries(at.questions.reduce((m, q) => { const r = at.resp[q.id]; if (r != null && r !== q.answer) m[q.topic] = (m[q.topic] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 4);
    document.getElementById("view").innerHTML = `
      <div class="grid g4">
        <div class="card"><div class="stat-label">Part 1 score</div><div class="stat">${sc.part1} <span class="muted small">/ ${sc.max}</span></div></div>
        <div class="card"><div class="stat-label">Marks awarded</div><div class="stat" style="color:var(--good)">+${sc.plus}</div><div class="small muted">${sc.p1.c} correct × ${R.correct}</div></div>
        <div class="card"><div class="stat-label">Marks deducted</div><div class="stat" style="color:var(--bad)">−${+(sc.minus + sc.unPenalty).toFixed(2)}</div><div class="small muted">${sc.p1.w} wrong × ${R.wrong} = ${sc.minus}<br>${sc.p1.u} unattempted (${sc.free} free) → ${sc.unPenalty}</div></div>
        <div class="card"><div class="stat-label">Accuracy</div><div class="stat">${sc.p1.c + sc.p1.w ? Math.round(sc.p1.c / (sc.p1.c + sc.p1.w) * 100) : 0}%</div>${sc.gk != null ? `<div class="small muted">GK: ${sc.gk} / ${sc.gkStats.n} (not in percentile)</div>` : ""}</div>
      </div>
      <div class="card"><h3>Section-wise</h3><table><tr><th>Section</th><th>Qs</th><th>Attempted</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Score</th><th>Time</th></tr>${secRows}</table></div>
      <div class="grid g2">
        <div class="card"><h3>Where you lost marks</h3>${weak.length ? weak.map(([t, n]) => `<div class="row" style="margin:6px 0"><span>${esc(t)}</span><span class="spacer"></span><span class="pill red">${n} wrong</span><button class="btn sm ghost" data-practice="${esc(t)}">Practice</button></div>`).join("") : `<p class="muted">No wrong answers — great work.</p>`}</div>
        <div class="card"><h3>Next steps</h3><div class="row"><button class="btn" id="revAll">Review solutions</button><button class="btn ghost" id="revWrong">Review wrong only</button><a class="btn ghost" href="#analytics" style="text-decoration:none">Analytics</a></div>
        <p class="small muted">Wrong answers were added to your Mistake Book automatically.</p></div>
      </div>`;
    document.getElementById("revAll").onclick = () => renderReview(at, 0, "all");
    document.getElementById("revWrong").onclick = () => renderReview(at, 0, "wrong");
    document.querySelectorAll("[data-practice]").forEach(b => b.onclick = () => { location.hash = "#practice"; setTimeout(() => XAT.Views.quickPractice(b.dataset.practice), 50); });
  }

  function renderReview(at, idx, filter) {
    Object.assign(XAT.PASSAGES, at.passages || {});
    const list = at.questions.map((q, i) => i).filter(i => { const q = at.questions[i], r = at.resp[q.id]; return filter === "all" || (filter === "wrong" && r != null && r !== q.answer) || (filter === "skipped" && r == null); });
    if (!list.length) { toast("Nothing to review in this filter"); if (filter !== "all") return renderReview(at, 0, "all"); return; }
    if (!list.includes(idx)) idx = list[0];
    const q = at.questions[idx], chosen = at.resp[q.id], p = passageOf(q), pos = list.indexOf(idx);
    document.getElementById("pageTitle").textContent = "Review — " + at.title;
    document.getElementById("pageSub").textContent = `Question ${idx + 1} • time spent ${fmtT((at.time || {})[q.id] || 0)}`;
    document.getElementById("view").innerHTML = `
      <div class="card row"><div class="tabs">${["all", "wrong", "skipped"].map(f => `<button class="tab ${f === filter ? "active" : ""}" data-f="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}</div><span class="spacer"></span><button class="btn ghost sm" id="backRes">Back to result</button></div>
      <div class="q-wrap ${p ? "with-passage" : ""}">
        <div class="card">
          <div class="row" style="margin-bottom:10px"><span class="pill ${q.sec}">${q.sec}</span><span class="pill">${esc(q.topic)}</span>${q.year ? `<span class="pill amber">📄 From XAT ${q.year} paper${q.num ? " · Q" + q.num : ""}</span>` : `<span class="pill">${q.source === "generated" ? "Practice (generated)" : "Practice (XAT-style original)"}</span>`}</div>
          <div class="q-main">${p ? `<div class="passage"><b>${esc(p.title || "Passage")}</b>\n\n${p.html ? p.text : esc(p.text)}</div>` : ""}
          <div><div class="q-text">${qText(q)}</div>
          ${q.options.map((o, i) => `<div class="opt locked ${i === q.answer ? "right" : i === chosen ? "wrong" : ""}"><span class="key">${L[i]}</span>${o ? `<span>${esc(o)}</span>` : ""}</div>`).join("")}
          ${feedbackHTML(q, chosen)}</div></div>
          <div class="row" style="margin-top:12px"><button class="btn ghost" id="rPrev" ${pos <= 0 ? "disabled" : ""}>← Prev</button><span class="spacer"></span><button class="btn" id="rNext" ${pos >= list.length - 1 ? "disabled" : ""}>Next →</button></div>
        </div>
        <div class="card"><b>Questions</b><div class="palette" style="margin-top:10px">${at.questions.map((x, i) => { const r = at.resp[x.id]; const c = r == null ? "" : r === x.answer ? "rgt" : "wrg"; return `<button class="pal ${c} ${i === idx ? "cur" : ""}" data-j="${i}">${i + 1}</button>`; }).join("")}</div></div>
      </div>`;
    const v = document.getElementById("view");
    v.querySelectorAll("[data-f]").forEach(b => b.onclick = () => renderReview(at, 0, b.dataset.f));
    v.querySelectorAll("[data-j]").forEach(b => b.onclick = () => renderReview(at, +b.dataset.j, "all"));
    document.getElementById("rPrev").onclick = () => renderReview(at, list[pos - 1], filter);
    document.getElementById("rNext").onclick = () => renderReview(at, list[pos + 1], filter);
    document.getElementById("backRes").onclick = () => renderResult(at);
    v.querySelector("[data-tutor]").onclick = () => XAT.Tutor.openWith(q, chosen);
  }
  Quiz.renderResult = renderResult;
  Quiz.fmtT = fmtT;
})();
