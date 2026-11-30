/* Previous-year paper support.
   Actual XAT question papers are XLRI's copyrighted material, so they are not bundled here.
   Papers you own can be added on the "Previous Years" page (paste or JSON import); the page then
   builds year-wise mocks and computes real topic weightage from them. */
(function () {
  const now = new Date().getFullYear();
  // XAT is held in early January; the paper of year Y is "XAT Y".
  XAT.PYQ_YEARS = Array.from({ length: 10 }, (_, i) => now + 1 - 10 + i).filter(y => y <= now + 1).reverse();

  // Approximate questions per topic in recent XAT papers (ranges from public paper analyses — use as a guide).
  XAT.PYQ_TYPICAL = [
    { sec: "VALR", topic: "Reading Comprehension", range: [10, 13] },
    { sec: "VALR", topic: "Critical Reasoning", range: [4, 6] },
    { sec: "VALR", topic: "Vocabulary & Grammar", range: [3, 4] },
    { sec: "VALR", topic: "Para Jumbles & Odd Sentence", range: [2, 3] },
    { sec: "VALR", topic: "Analytical Reasoning", range: [2, 4] },
    { sec: "DM", topic: "Ethical Dilemmas", range: [6, 8] },
    { sec: "DM", topic: "Managerial Decisions", range: [6, 8] },
    { sec: "DM", topic: "Analytical DM", range: [5, 7] },
    { sec: "QADI", topic: "Arithmetic", range: [7, 9] },
    { sec: "QADI", topic: "Algebra", range: [5, 6] },
    { sec: "QADI", topic: "Geometry & Mensuration", range: [4, 6] },
    { sec: "QADI", topic: "Data Interpretation", range: [4, 8] },
    { sec: "QADI", topic: "Modern Math", range: [2, 4] },
    { sec: "QADI", topic: "Number System", range: [2, 3] }
  ];

  /* Plain-text paste format, one question per block:
       Q: question text (may span lines)
       A) option  B) option ... (each on its own line, A–E)
       Answer: C
       Explanation: ...        (optional)
       Topic: Arithmetic       (optional; defaults to the first topic of the section)
     A line "PASSAGE:" starts a passage that applies to following questions until "END PASSAGE". */
  XAT.parsePYQText = function (text, year, sec) {
    const lines = text.replace(/\r/g, "").split("\n");
    const out = [], passages = {}; let cur = null, passageId = null, pBuf = null, field = null;
    const flush = () => { if (cur && cur.q && cur.options.length >= 2 && cur.answer >= 0) out.push(cur); cur = null; field = null; };
    for (const raw of lines) {
      const line = raw.trim();
      if (pBuf !== null) { if (/^END PASSAGE/i.test(line)) { passageId = "pyq" + year + "-" + sec + "-" + Object.keys(passages).length; passages[passageId] = { title: `XAT ${year} — passage`, text: pBuf.trim() }; pBuf = null; } else pBuf += raw + "\n"; continue; }
      if (/^PASSAGE:?/i.test(line)) { flush(); pBuf = line.replace(/^PASSAGE:?/i, "").trim() + "\n"; continue; }
      if (/^NO PASSAGE/i.test(line)) { flush(); passageId = null; continue; }
      let m;
      if ((m = line.match(/^Q\d*[:.)]\s*(.*)$/i))) { flush(); cur = { year, sec, topic: null, q: m[1], options: [], answer: -1, exp: "", passage: passageId }; field = "q"; continue; }
      if (!cur) continue;
      if ((m = line.match(/^\(?([A-Ea-e])[).:]\s+(.*)$/)) && field !== "exp") { cur.options["ABCDE".indexOf(m[1].toUpperCase())] = m[2]; field = "opt"; continue; }
      if ((m = line.match(/^(Answer|Ans|Correct)\s*[:\-]\s*\(?([A-E])/i))) { cur.answer = "ABCDE".indexOf(m[2].toUpperCase()); field = null; continue; }
      if ((m = line.match(/^(Explanation|Solution|Exp)\s*[:\-]\s*(.*)$/i))) { cur.exp = m[2]; field = "exp"; continue; }
      if ((m = line.match(/^Topic\s*[:\-]\s*(.*)$/i))) { cur.topic = m[1].trim(); continue; }
      if (line && field === "q") cur.q += "\n" + line;
      else if (line && field === "exp") cur.exp += "\n" + line;
    }
    flush();
    out.forEach(q => { q.options = q.options.filter(o => o != null); if (!q.topic || !XAT.TOPICS[sec].includes(q.topic)) q.topic = (XAT.TOPICS[sec].find(t => q.topic && t.toLowerCase().startsWith(q.topic.toLowerCase().slice(0, 4))) || XAT.TOPICS[sec][0]); });
    return { questions: out.filter(q => q.answer < q.options.length), passages };
  };
})();
