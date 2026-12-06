/* Builds mock tests and practice sets from the bank (+ generated Quant/DI). */
(function () {
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function seenCounts() { const m = {}; Store.s.log.forEach(l => { m[l.qid] = (m[l.qid] || 0) + 1; }); return m; }

  function matchesSource(q, src) {
    if (!src || src === "all") return true;
    if (src === "original") return q.source === "original";
    if (src === "imported") return q.source === "imported";
    if (src === "pyq") return !!q.year;
    return String(q.year) === String(src);
  }

  // Groups keep passage/caselet questions together.
  function groups(pool) {
    const g = {}; pool.forEach(q => { const k = q.passage || q.id; (g[k] = g[k] || []).push(q); });
    return Object.values(g);
  }

  function pickFromBank(filterFn, n, src) {
    const seen = seenCounts();
    const pool = XAT.BANK.filter(q => filterFn(q) && matchesSource(q, src));
    // least-seen groups first, random within equal exposure
    const gs = shuffle(groups(pool)).map(g => ({ g, seen: g.reduce((s, q) => s + (seen[q.id] || 0), 0) / g.length }))
      .sort((a, b) => a.seen - b.seen).map(x => x.g);
    const out = []; let count = 0;
    for (const g of gs) { if (count >= n) break; if (count + g.length <= n) { out.push(g); count += g.length; } }
    // top up with part of an unused group so the section has exactly n questions
    const rest = gs.find(g => !out.includes(g));
    if (count < n && rest) out.push(rest.slice(0, n - count));
    return shuffle(out).flat();
  }

  function quantSet(n, src, withDI) {
    // Real past-paper and original Quant first; generated questions only top up if the bank runs short.
    let qs = pickFromBank(q => q.sec === "QADI", n, src);
    if (qs.length >= n || (src && src !== "all" && src !== "original")) return qs;
    if (withDI && n - qs.length >= 3) qs = qs.concat(XAT.generate("Data Interpretation", 3));
    const topics = XAT.GENERATED_TOPICS.filter(t => t !== "Data Interpretation");
    while (qs.length < n) qs = qs.concat(XAT.generate(topics[qs.length % topics.length], 1));
    // keep DI set together, shuffle the rest
    const di = qs.filter(q => q.topic === "Data Interpretation" && q.source === "generated");
    const rest = shuffle(qs.filter(q => !di.includes(q)));
    return rest.concat(di);
  }

  function sectionQs(sec, n, src) {
    if (sec === "QADI") return quantSet(n, src, n >= 10);
    return pickFromBank(q => q.sec === sec, n, src);
  }

  const Mock = {
    build(type, opts) {
      opts = opts || {}; const R = Store.s.settings.rules, src = opts.source || "all";
      const instant = !!opts.instant;
      if (type === "full") {
        const part1 = ["DM", "QADI", "VALR"].flatMap(s => sectionQs(s, R.counts[s], src));
        const phases = [{ name: "Part 1 (VALR + DM + QADI)", qs: part1, seconds: R.part1Minutes * 60 }];
        if (opts.gk !== false) phases.push({ name: "Part 2 — General Knowledge", qs: sectionQs("GK", R.counts.GK, src), seconds: R.gkMinutes * 60 });
        return { title: "Full XAT Mock", kind: "full", instant, phases };
      }
      if (type === "mini") {
        const qs = sectionQs("DM", 9, src).concat(sectionQs("QADI", 11, src), sectionQs("VALR", 10, src));
        return { title: "Mini Mock", kind: "mini", instant, phases: [{ name: "Mini mock (30 Q)", qs, seconds: 60 * 60 }] };
      }
      if (type === "sectional") {
        const sec = opts.sec; const n = R.counts[sec];
        const mins = sec === "GK" ? R.gkMinutes : Math.round(R.part1Minutes * n / (R.counts.VALR + R.counts.DM + R.counts.QADI));
        return { title: "Sectional — " + XAT.SECTIONS[sec].name, kind: "sectional", instant, phases: [{ name: XAT.SECTIONS[sec].name, qs: sectionQs(sec, n, src), seconds: mins * 60 }] };
      }
    },
    practice(sec, topic, n, opts) {
      opts = opts || {};
      let qs = pickFromBank(q => q.sec === sec && (!topic || q.topic === topic) && (!opts.diff || q.diff === +opts.diff), n, opts.source);
      if (sec === "QADI" && qs.length < n && (!opts.source || opts.source === "all" || opts.source === "original")) {
        const gt = topic && XAT.GENERATED_TOPICS.includes(topic) ? topic : null;
        if (!topic || gt) while (qs.length < n) qs = qs.concat(XAT.generate(gt || XAT.GENERATED_TOPICS[qs.length % 5], 1));
        qs = qs.slice(0, Math.max(n, qs.length));
      }
      const mins = opts.timed ? Math.max(5, Math.round(qs.length * (sec === "GK" ? 0.5 : 2.2))) : null;
      return { title: "Practice — " + (topic || XAT.SECTIONS[sec].name), kind: "practice", instant: opts.instant !== false, phases: [{ name: topic || sec, qs, seconds: mins ? mins * 60 : null }] };
    },
    revise(limit) {
      const items = Object.values(Store.s.mistakes).filter(m => !m.fixed).slice(-(limit || 25));
      items.forEach(m => { if (m.passage && m.q.passage && !XAT.PASSAGES[m.q.passage]) XAT.PASSAGES[m.q.passage] = m.passage; });
      return { title: "Mistake Book re-attempt", kind: "revise", instant: true, phases: [{ name: "Re-attempt wrong answers", qs: items.map(m => m.q), seconds: null }] };
    },
    availableYears() { return [...new Set(XAT.BANK.filter(q => q.year).map(q => q.year))].sort(); }
  };
  XAT.Mock = Mock;
})();
