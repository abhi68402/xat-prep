/* Home, Daily Practice, Previous Years and Flashcards views. */
(function () {
  const V = XAT.Views, $ = id => document.getElementById(id);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const SEC = ["VALR", "DM", "QADI", "GK"];
  const secName = s => XAT.SECTIONS[s].name;
  const dayOf = ts => new Date(ts).toLocaleDateString("en-CA");
  const fmtMin = s => s >= 60 ? Math.round(s / 60) + " min" : Math.round(s) + " s";

  /* ---------- shared import ---------- */
  XAT.importQuestions = function (qs, passages) {
    let ok = 0, bad = 0;
    Object.entries(passages || {}).forEach(([k, p]) => { const obj = typeof p === "string" ? { title: "Passage", text: p } : p; obj.html = false; Store.s.imported.passages["imp-" + k] = obj; XAT.PASSAGES["imp-" + k] = obj; });
    qs.forEach((q, i) => {
      if (!XAT.SECTIONS[q.sec] || !q.q || !Array.isArray(q.options) || !(q.answer >= 0 && q.answer < q.options.length)) { bad++; return; }
      q.id = "imp-" + (q.year || "x") + "-" + Date.now().toString(36) + "-" + i + "-" + Math.random().toString(36).slice(2, 6);
      q.source = "imported"; q.diff = q.diff || 2; q.html = false;
      if (q.passage) q.passage = "imp-" + q.passage;
      if (!XAT.TOPICS[q.sec].includes(q.topic)) q.topic = XAT.classifyTopic(q, q.passage && XAT.PASSAGES[q.passage] && XAT.PASSAGES[q.passage].text);
      Store.s.imported.questions.push(q); XAT.BANK.push(q); ok++;
    });
    Store.save();
    return { ok, bad };
  };

  /* ---------- Home ---------- */
  V.dashboard = function (v) {
    const s = Store.s.settings, di = Store.planDayIndex(), len = Store.planLength();
    const day = V.planDays()[di];
    const today = Store.todayLog(), goal = s.dailyGoal || 40;
    const tc = today.filter(l => l.ok === true).length, tw = today.filter(l => l.ok === false).length;
    const all = Store.s.log, c = all.filter(l => l.ok === true).length, w = all.filter(l => l.ok === false).length;
    const acc = c + w ? Math.round(c / (c + w) * 100) : null;
    const ms = Store.s.attempts.filter(a => ["full", "mini", "sectional", "pyq"].includes(a.kind)), last = ms[ms.length - 1];
    const weak = V.weakTopics(4);
    const next = day.s.find(x => x.sec !== "GK") || day.s[0];
    const secAcc = SEC.map(sc => { const t = V.topicStats().filter(x => x.sec === sc); const cc = t.reduce((a, x) => a + x.c, 0), ww = t.reduce((a, x) => a + x.w, 0); return { label: secName(sc), value: cc + ww ? Math.round(cc / (cc + ww) * 100) : 0, color: Charts.colorFor(cc + ww ? cc / (cc + ww) * 100 : null), note: `${cc}/${cc + ww}` }; });
    v.innerHTML = `
      <div class="card hero">
        <div class="row" style="align-items:flex-start">
          <div style="flex:1;min-width:260px">
            <div class="eyebrow" style="color:var(--accent-soft)">Day ${di + 1} of ${len} • ${esc(day.type)} day</div>
            <h2 style="margin:6px 0 4px;font-size:30px">${esc(next.title)}</h2>
            <p class="muted" style="margin:0 0 16px">${esc(next.tasks.join(" • "))}</p>
            <div class="row"><button class="btn light" id="hNext">▶ Start this session</button><a class="btn ghost" href="#plan" style="background:transparent;color:var(--primary-ink);border-color:color-mix(in srgb,var(--primary-ink) 40%,transparent)">See full day</a></div>
          </div>
          <div style="text-align:center;min-width:150px">
            <div class="big-num">${today.length}<span style="font-size:22px;opacity:.7">/${goal}</span></div>
            <div class="muted small">questions today</div>
            <div class="progress" style="margin-top:10px;background:color-mix(in srgb,var(--primary-ink) 25%,transparent)"><div style="width:${Math.min(100, today.length / goal * 100)}%;background:var(--accent)"></div></div>
          </div>
        </div>
      </div>
      <div class="grid g4">
        <div class="card"><div class="stat-label">Days to XAT</div><div class="stat" style="color:var(--accent)">${Store.daysToExam()}</div><div class="small muted">${s.examDate}</div></div>
        <div class="card"><div class="stat-label">Overall accuracy</div><div class="stat" style="color:${Charts.colorFor(acc)}">${acc == null ? "—" : acc + "%"}</div><div class="small muted">${all.length} questions solved</div></div>
        <div class="card"><div class="stat-label">Today</div><div class="stat">${tc}<span class="muted" style="font-size:20px"> ✓</span> ${tw}<span class="muted" style="font-size:20px"> ✗</span></div><div class="small muted">${today.length ? "Revise them in Daily Practice" : "Nothing solved yet today"}</div></div>
        <div class="card"><div class="stat-label">Last mock</div><div class="stat">${last ? last.score.part1 : "—"}</div><div class="small muted">${last ? esc(last.title) : "No mock yet"}</div></div>
      </div>
      <div class="grid g3">
        <a class="card sec-bar QADI" href="#daily" style="text-decoration:none;color:inherit"><div class="eyebrow">Every evening</div><h3 style="margin:4px 0">Daily practice</h3><p class="muted small" style="margin:0">Re-test today's questions, fix mistakes and get similar new ones.</p></a>
        <a class="card sec-bar DM" href="#mock" style="text-decoration:none;color:inherit"><div class="eyebrow">Exam simulation</div><h3 style="margin:4px 0">Take a mock</h3><p class="muted small" style="margin:0">Full XAT, mini or sectional — real marking, optional instant feedback.</p></a>
        <a class="card sec-bar VALR" href="#cards" style="text-decoration:none;color:inherit"><div class="eyebrow">10 minutes</div><h3 style="margin:4px 0">Flashcards</h3><p class="muted small" style="margin:0">Formulas, DM framework and shortcuts with spaced repetition.</p></a>
      </div>
      <div class="grid g2">
        <div class="card"><h3>Accuracy by section</h3>${Charts.hbar(secAcc, { max: 100, fmt: x => x + "%", labelWidth: 200 })}</div>
        <div class="card"><h3>Where you lack</h3>${weak.length ? weak.map(x => `<div class="list-row"><span class="pill ${x.sec}">${x.sec}</span><span>${esc(x.topic)}</span><span class="spacer"></span><b style="color:${Charts.colorFor(x.acc)}">${x.acc}%</b><button class="btn sm ghost" data-qp="${esc(x.topic)}">Fix it</button></div>`).join("") : `<p class="muted">Solve a few questions in each topic — your weak areas will show up here.</p>`}</div>
      </div>
      <div class="grid g2">
        <div class="card"><h3>Mock score trend</h3>${Charts.line(ms.slice(-10).map((a, i) => ({ label: a.title, value: a.score.part1, short: "M" + (i + 1) })))}</div>
        <div class="card tint"><h3>Coach's notes</h3><ul style="margin:0;padding-left:20px">${XAT.STRATEGY.map(t => `<li style="margin-bottom:6px">${esc(t)}</li>`).join("")}</ul></div>
      </div>`;
    $("hNext").onclick = () => V.runSession(next);
    v.querySelectorAll("[data-qp]").forEach(b => b.onclick = () => V.quickPractice(b.dataset.qp));
  };

  /* ---------- Daily Practice ---------- */
  function uniqLogs(logs) { const m = new Map(); logs.forEach(l => m.set(l.qid, l)); return [...m.values()]; }
  function qsFrom(logs) { return uniqLogs(logs).map(l => Store.getQ(l.qid)).filter(Boolean); }
  function similar(logs, n) {
    const done = new Set(logs.map(l => l.qid));
    const weight = {}; logs.forEach(l => { const k = l.sec + "|" + l.topic; weight[k] = (weight[k] || 0) + (l.ok === true ? 1 : 3); });
    const keys = Object.keys(weight).sort((a, b) => weight[b] - weight[a]); if (!keys.length) return [];
    const total = keys.reduce((a, k) => a + weight[k], 0); let out = [];
    keys.forEach(k => { const [sec, topic] = k.split("|"); const want = Math.max(1, Math.round(n * weight[k] / total));
      out = out.concat(XAT.Mock.practice(sec, topic, want + 2, {}).phases[0].qs.filter(q => !done.has(q.id) && !out.some(o => o.id === q.id)).slice(0, want)); });
    return out.slice(0, n);
  }
  function dailySession(title, qs) {
    if (!qs.length) return toast("Nothing to practise in this set yet.");
    V.startSession({ title, kind: "daily", instant: true, phases: [{ name: title, qs, seconds: null }] });
  }
  V.daily = function (v) {
    const t = Store.todayLog(), u = uniqLogs(t);
    const c = u.filter(l => l.ok === true).length, w = u.filter(l => l.ok === false).length, sk = u.filter(l => l.ok == null).length;
    const time = t.reduce((a, l) => a + (l.t || 0), 0);
    const slow = u.filter(l => l.ok === true && l.t > 150);
    const byTopic = {}; u.forEach(l => { const k = l.sec + "|" + l.topic; const o = byTopic[k] || (byTopic[k] = { sec: l.sec, topic: l.topic, c: 0, w: 0, s: 0 }); if (l.ok === true) o.c++; else if (l.ok === false) o.w++; else o.s++; });
    const ago = n => { const d = Store.addDays(Store.today(), -n); return uniqLogs(Store.s.log.filter(l => dayOf(l.ts) === d && (l.ok !== true || l.t > 150))); };
    const due = [1, 3, 7].map(n => ({ n, logs: ago(n) }));
    const dueAll = uniqLogs(due.flatMap(d => d.logs)).filter(l => !Store.s.mistakes[l.qid] || !Store.s.mistakes[l.qid].fixed || l.ok !== false);
    // last 14 days volume
    const days = []; for (let i = 13; i >= 0; i--) { const d = Store.addDays(Store.today(), -i); days.push({ label: d, short: d.slice(8), value: Store.s.log.filter(l => dayOf(l.ts) === d).length }); }
    v.innerHTML = `
      <div class="grid g4">
        <div class="card"><div class="stat-label">Answered today</div><div class="stat">${u.length}</div><div class="small muted">${fmtMin(time)} spent</div></div>
        <div class="card"><div class="stat-label">Correct</div><div class="stat" style="color:var(--good)">${c}</div></div>
        <div class="card"><div class="stat-label">Wrong</div><div class="stat" style="color:var(--bad)">${w}</div></div>
        <div class="card"><div class="stat-label">Skipped / slow</div><div class="stat" style="color:var(--warn)">${sk} / ${slow.length}</div><div class="small muted">slow = correct but &gt; 2.5 min</div></div>
      </div>
      ${u.length ? "" : `<div class="notice" style="margin-bottom:18px">You haven't answered anything today yet. Do today's plan session or a topic practice first — then come back here in the evening to lock it in.</div>`}
      <div class="grid g2">
        <div class="card highlight"><div class="eyebrow">Step 1</div><h3>Fix today's mistakes</h3><p class="muted small">Every question you got wrong or skipped today, with instant feedback.</p><button class="btn" id="d1" ${w + sk ? "" : "disabled"}>Re-attempt ${w + sk} questions</button></div>
        <div class="card"><div class="eyebrow">Step 2</div><h3>Similar new questions</h3><p class="muted small">Fresh questions from the topics you touched today — weighted towards the ones you got wrong.</p>
          <div class="row"><select id="d2n">${[10, 15, 20, 30].map(n => `<option>${n}</option>`).join("")}</select><button class="btn" id="d2" ${u.length ? "" : "disabled"}>Start similar practice</button></div></div>
        <div class="card"><div class="eyebrow">Step 3</div><h3>Re-test all of today</h3><p class="muted small">Everything you answered today, shuffled — check it has stuck (and that slow ones get faster).</p><button class="btn ghost" id="d3" ${u.length ? "" : "disabled"}>Re-test ${u.length} questions</button></div>
        <div class="card"><div class="eyebrow">Spaced repetition</div><h3>Due from earlier days</h3><p class="muted small">Wrong, skipped or slow questions from 1, 3 and 7 days ago: ${due.map(d => `${d.n}d: ${d.logs.length}`).join(" • ")}</p><button class="btn ghost" id="d4" ${dueAll.length ? "" : "disabled"}>Revise ${dueAll.length} due questions</button></div>
      </div>
      <div class="grid g2">
        <div class="card"><h3>Today by topic</h3>${Object.values(byTopic).map(o => `<div class="list-row"><span class="pill ${o.sec}">${o.sec}</span><span>${esc(o.topic)}</span><span class="spacer"></span><span class="pill green">${o.c} ✓</span><span class="pill red">${o.w} ✗</span>${o.s ? `<span class="pill">${o.s} skipped</span>` : ""}<button class="btn sm ghost" data-qp="${esc(o.topic)}">More</button></div>`).join("") || `<p class="muted">No activity yet today.</p>`}</div>
        <div class="card"><h3>Questions per day (last 14 days)</h3>${Charts.line(days)}</div>
      </div>`;
    $("d1").onclick = () => dailySession("Today's mistakes", qsFrom(u.filter(l => l.ok !== true)));
    $("d2").onclick = () => dailySession("Similar to today", similar(u, +$("d2n").value));
    $("d3").onclick = () => dailySession("Re-test today", shuffle(qsFrom(u)));
    $("d4").onclick = () => dailySession("Spaced repetition", shuffle(qsFrom(dueAll)));
    v.querySelectorAll("[data-qp]").forEach(b => b.onclick = () => V.quickPractice(b.dataset.qp));
  };

  /* ---------- PDF text extraction (pdf.js, loaded only when needed) ---------- */
  const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = PDFJS + "pdf.min.js";
      sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js"; res(window.pdfjsLib); }; sc.onerror = () => rej(new Error("needs internet to load the PDF reader")); document.head.appendChild(sc); });
  }
  async function pdfText(file) {
    const lib = await loadPdfJs();
    const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
    let out = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const tc = await (await pdf.getPage(i)).getTextContent(); let lastY = null;
      tc.items.forEach(it => { const y = it.transform[5]; if (lastY !== null && Math.abs(y - lastY) > 2 && !out.endsWith("\n")) out += "\n"; out += it.str; if (it.hasEOL && !out.endsWith("\n")) out += "\n"; lastY = y; });
      out += "\n";
    }
    return out.replace(/\n{3,}/g, "\n\n");
  }

  /* ---------- Previous Years ---------- */
  function yearQs(y) { return XAT.BANK.filter(q => q.source === "imported" && String(q.year) === String(y)); }
  function pyqMock(y) {
    const qs = yearQs(y), R = Store.s.settings.rules;
    const part1 = ["DM", "QADI", "VALR"].flatMap(s => qs.filter(q => q.sec === s));
    const gk = qs.filter(q => q.sec === "GK");
    const phases = [];
    if (part1.length) phases.push({ name: `XAT ${y} — Part 1`, qs: part1, seconds: Math.round(R.part1Minutes * 60 * Math.min(1, part1.length / (R.counts.VALR + R.counts.DM + R.counts.QADI)) || 600) });
    if (gk.length) phases.push({ name: `XAT ${y} — GK`, qs: gk, seconds: R.gkMinutes * 60 });
    return { title: `XAT ${y} paper`, kind: "pyq", instant: false, phases };
  }
  V.pyq = function (v) {
    const imp = XAT.BANK.filter(q => q.source === "imported" && q.year);
    const years = XAT.PYQ_YEARS;
    const pyAttempts = Store.s.attempts.filter(a => a.kind === "pyq");
    // weightage from imported PYQs
    const topicCount = {}; imp.forEach(q => { const k = q.sec + "|" + q.topic; topicCount[k] = (topicCount[k] || 0) + 1; });
    const yrsWith = [...new Set(imp.map(q => q.year))].sort();
    const typ = XAT.PYQ_TYPICAL;
    v.innerHTML = `
      <div class="notice" style="margin-bottom:18px"><b>About previous-year papers:</b> official XAT papers are XLRI's copyrighted material, so they can't be shipped inside this public site. Add the papers you have (from coaching material or downloaded PDFs) below — paste the text or import JSON — and each year becomes a full mock with real XAT marking, plus real topic weightage. The typical weightage table works right away.</div>
      <div class="card"><h3>Year-wise papers</h3><div class="grid g4" style="margin:0">${years.map(y => { const q = yearQs(y); const by = SEC.map(s => q.filter(x => x.sec === s).length); const at = pyAttempts.filter(a => a.title === `XAT ${y} paper`).pop();
        return `<div class="card tint" style="margin:0"><div class="row"><h3 style="margin:0">XAT ${y}</h3><span class="spacer"></span>${q.length ? `<span class="pill green">${q.length} Q</span>` : `<span class="pill">empty</span>`}</div>
          <div class="small muted" style="margin:6px 0 10px">${q.length ? SEC.map((s, i) => `${s} ${by[i]}`).join(" • ") : "Not added yet"}${at ? `<br>Last score: <b>${at.score.part1}</b>` : ""}</div>
          ${q.length ? `<button class="btn sm" data-y="${y}">▶ Take as mock</button> <button class="btn sm ghost" data-yp="${y}">Practise</button>` : `<button class="btn sm ghost" data-add="${y}">+ Add questions</button>`}</div>`; }).join("")}</div></div>
      <div class="grid g2">
        <div class="card"><h3>Typical weightage in recent XATs</h3><p class="small muted">Questions per topic (approximate ranges from public paper analyses).</p>
          ${Charts.hbar(typ.map(t => ({ label: t.topic, value: (t.range[0] + t.range[1]) / 2, color: `var(--c-${t.sec.toLowerCase()})`, note: `${t.range[0]}–${t.range[1]} Q` })), { fmt: x => x + " Q", labelWidth: 210 })}</div>
        <div class="card"><h3>Weightage in your imported papers</h3>${imp.length ? `<p class="small muted">${imp.length} questions from ${yrsWith.join(", ")}.</p>` +
          Charts.hbar(Object.entries(topicCount).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ label: k.split("|")[1], value: Math.round(n / imp.length * 1000) / 10, color: `var(--c-${k.split("|")[0].toLowerCase()})`, note: n + " Q" })), { fmt: x => x + "%", labelWidth: 210 }) +
          `<div class="table-wrap"><table><tr><th>Topic</th>${yrsWith.map(y => `<th>${y}</th>`).join("")}</tr>${Object.keys(topicCount).sort().map(k => `<tr><td>${esc(k.split("|")[1])}</td>${yrsWith.map(y => `<td>${imp.filter(q => q.year === y && q.sec + "|" + q.topic === k).length || "–"}</td>`).join("")}</tr>`).join("")}</table></div>`
          : `<p class="muted">Add at least one paper to see the real topic distribution, year by year.</p>`}</div>
      </div>
      ${imp.length ? `<div class="card"><h3>Practise by topic across years</h3><p class="small muted">Click a number to practise that topic from that year, or a topic name for all years. Every question shows which paper it came from.</p><div class="table-wrap"><table><tr><th>Topic</th>${yrsWith.map(y => `<th>${y}</th>`).join("")}<th>All</th></tr>
        ${XAT.SYLLABUS.flatMap(sc => sc.topics.map(t => ({ sec: sc.sec, topic: t.name }))).filter(t => topicCount[t.sec + "|" + t.topic]).map(t => `<tr><td><span class="pill ${t.sec}">${t.sec}</span> <a href="javascript:void 0" data-tp="${esc(t.topic)}">${esc(t.topic)}</a></td>${yrsWith.map(y => { const n = imp.filter(q => q.year === y && q.topic === t.topic).length; return `<td>${n ? `<a href="javascript:void 0" data-tp="${esc(t.topic)}" data-ty="${y}">${n}</a>` : "–"}</td>`; }).join("")}<td><b>${topicCount[t.sec + "|" + t.topic]}</b></td></tr>`).join("")}</table></div></div>` : ""}
      <div class="card" id="addBox"><h3>Add a paper</h3>
        <p class="small muted">Download a paper (PDF) yourself, then: <b>1.</b> choose the year and section, <b>2.</b> upload the PDF or paste its text, <b>3.</b> paste the answer key, <b>4.</b> preview and save. Topics are detected automatically. Papers you add are stored only in this browser.</p>
        <div class="row"><label>Year <select id="pyY">${years.map(y => `<option>${y}</option>`).join("")}</select></label>
          <label>Section <select id="pyS">${SEC.map(s => `<option value="${s}">${secName(s)}</option>`).join("")}</select></label>
          <label class="btn ghost sm">📄 Upload PDF<input type="file" id="pyPdf" accept="application/pdf" hidden></label>
          <label class="btn ghost sm">Import JSON<input type="file" id="pyJ" accept=".json" hidden></label><a class="small" href="data/import-template.json" target="_blank">JSON template</a></div>
        <details style="margin:10px 0"><summary class="small">Text format the parser understands</summary><pre class="small" style="background:var(--sunk);padding:12px;border-radius:10px;overflow-x:auto">PASSAGE:            ← optional, for RC / caselets / DI sets
...passage text...
END PASSAGE
1. Which of the following ...?     (also "Q1:" or "Q.1")
(A) ...   (B) ...   (C) ...   (D) ...   (E) ...   ← each option on its own line
Answer: C          ← or leave out and use the answer-key box
NO PASSAGE         ← questions after this have no passage</pre></details>
        <textarea id="pyT" rows="10" placeholder="Paste the section's questions here (or upload the PDF)…"></textarea>
        <textarea id="pyK" rows="2" style="margin-top:8px" placeholder="Answer key (optional), e.g.  1-C 2-A 3-E 4-B …"></textarea>
        <div class="row" style="margin-top:10px"><button class="btn ghost" id="pyPrev">Preview</button><button class="btn" id="pyAdd">Save to XAT paper</button><span class="small muted" id="pyMsg"></span></div>
        <div id="pyPreview"></div></div>`;
    v.querySelectorAll("[data-y]").forEach(b => b.onclick = () => V.startSession(pyqMock(b.dataset.y)));
    v.querySelectorAll("[data-yp]").forEach(b => b.onclick = () => V.startSession({ title: `XAT ${b.dataset.yp} practice`, kind: "practice", instant: true, phases: [{ name: `XAT ${b.dataset.yp}`, qs: shuffle(yearQs(b.dataset.yp)), seconds: null }] }));
    v.querySelectorAll("[data-add]").forEach(b => b.onclick = () => { $("pyY").value = b.dataset.add; $("addBox").scrollIntoView({ behavior: "smooth" }); $("pyT").focus(); });
    const parse = () => XAT.parsePYQText($("pyT").value, +$("pyY").value, $("pyS").value, $("pyK").value);
    $("pyPrev").onclick = () => {
      const r = parse();
      $("pyMsg").textContent = `${r.total} questions found • ${r.questions.length} ready${r.missing.length ? ` • no answer for Q ${r.missing.join(", ")}` : ""}`;
      const tc = {}; r.questions.forEach(q => tc[q.topic] = (tc[q.topic] || 0) + 1);
      $("pyPreview").innerHTML = r.total ? `<div class="row" style="margin:10px 0">${Object.entries(tc).map(([t, n]) => `<span class="pill">${esc(t)}: ${n}</span>`).join("")}</div><div class="table-wrap"><table><tr><th>#</th><th>Question</th><th>Options</th><th>Answer</th><th>Topic</th></tr>${r.questions.concat().slice(0, 40).map(q => `<tr><td>${q.num}</td><td>${esc(q.q.slice(0, 120))}${q.passage ? " <span class='pill'>passage</span>" : ""}</td><td>${q.options.length}</td><td>${"ABCDE"[q.answer]}</td><td>${esc(q.topic)}</td></tr>`).join("")}</table></div>` : "";
    };
    $("pyAdd").onclick = () => {
      const y = +$("pyY").value, r = parse();
      if (!r.questions.length) { $("pyMsg").textContent = r.total ? "Questions found but none has an answer — add an answer key." : "No questions recognised — check the format."; return; }
      const res = XAT.importQuestions(r.questions, r.passages);
      toast(`Saved ${res.ok} questions to XAT ${y}${r.missing.length ? ` • ${r.missing.length} skipped (no answer)` : ""}`); V.pyq(v);
    };
    $("pyPdf").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      $("pyMsg").textContent = "Reading PDF…";
      try { $("pyT").value = await pdfText(f); $("pyMsg").textContent = "PDF text loaded — check it, add the answer key, then Preview."; }
      catch (err) { $("pyMsg").textContent = "Couldn't read this PDF (" + err.message + "). Scanned PDFs have no text layer — copy the text manually instead."; }
    };
    v.querySelectorAll("[data-tp]").forEach(a => a.onclick = () => {
      const t = a.dataset.tp, y = a.dataset.ty;
      const qs = XAT.BANK.filter(q => q.source === "imported" && q.year && q.topic === t && (!y || String(q.year) === y));
      V.startSession({ title: `${t} — ${y ? "XAT " + y : "all previous years"}`, kind: "practice", instant: true, phases: [{ name: t, qs: shuffle(qs), seconds: null }] });
    });
    $("pyJ").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(txt => { try { const d = JSON.parse(txt); const r = XAT.importQuestions(Array.isArray(d) ? d : d.questions || [], d.passages); toast(`Imported ${r.ok} questions${r.bad ? `, skipped ${r.bad}` : ""}`); V.pyq(v); } catch (err) { toast("Invalid JSON: " + err.message); } }); };
  };

  /* ---------- Flashcards (Leitner boxes) ---------- */
  let fcSec = "all", fcIdx = 0, fcFlip = false;
  function deck() {
    const st = Store.s.cards || (Store.s.cards = {});
    return XAT.CARDS.filter(c => fcSec === "all" || c.sec === fcSec)
      .map(c => ({ c, box: (st[c.id] || {}).box || 0, seen: (st[c.id] || {}).ts || 0 }))
      .sort((a, b) => a.box - b.box || a.seen - b.seen).map(x => x.c);
  }
  V.cards = function (v) {
    const d = deck(); if (fcIdx >= d.length) fcIdx = 0;
    const card = d[fcIdx], st = Store.s.cards || {};
    const mastered = XAT.CARDS.filter(c => (st[c.id] || {}).box >= 3).length;
    v.innerHTML = `
      <div class="card row"><div class="tabs">${["all"].concat(SEC).map(s => `<button class="tab ${s === fcSec ? "active" : ""}" data-s="${s}">${s === "all" ? "All cards" : secName(s)}</button>`).join("")}</div><span class="spacer"></span><span class="small muted">${mastered}/${XAT.CARDS.length} mastered</span></div>
      ${card ? `<div class="flash ${fcFlip ? "flipped" : ""}" id="flash"><div class="flash-inner">
        <div class="flash-face"><div class="row"><span class="pill ${card.sec}">${card.sec}</span><span class="pill">${esc(card.topic)}</span><span class="spacer"></span><span class="small muted">Card ${fcIdx + 1} of ${d.length} • tap to flip</span></div><div class="big" style="margin-top:22px">${esc(card.front)}</div></div>
        <div class="flash-face back"><div class="row"><span class="pill ${card.sec}">${card.sec}</span><span class="spacer"></span><span class="small muted">Answer</span></div><div class="big" style="margin-top:18px">${esc(card.back)}</div></div>
      </div></div>
      <div class="row" style="margin-top:18px;justify-content:center"><button class="btn bad" id="fAgain">✗ Again</button><button class="btn ghost" id="fFlip">Flip (space)</button><button class="btn good" id="fGood">✓ Got it</button></div>
      <p class="small muted" style="text-align:center">Cards you miss come back first; cards you know move to the back.</p>` : `<p class="muted">No cards.</p>`}`;
    v.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { fcSec = b.dataset.s; fcIdx = 0; fcFlip = false; V.cards(v); });
    if (!card) return;
    const rate = good => { const s = Store.s.cards[card.id] || {}; s.box = good ? Math.min(5, (s.box || 0) + 1) : 0; s.ts = Date.now(); Store.s.cards[card.id] = s; Store.markActive(); Store.save(); fcFlip = false; fcIdx = good ? fcIdx : fcIdx + 1; V.cards(v); };
    $("flash").onclick = () => { fcFlip = !fcFlip; $("flash").classList.toggle("flipped", fcFlip); };
    $("fFlip").onclick = () => $("flash").click();
    $("fAgain").onclick = () => rate(false);
    $("fGood").onclick = () => rate(true);
  };
  document.addEventListener("keydown", e => { if (location.hash === "#cards" && e.key === " " && document.activeElement.tagName !== "INPUT") { e.preventDefault(); const f = $("flash"); if (f) f.click(); } });
})();
