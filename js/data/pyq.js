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

  /* ---------- automatic topic classification ---------- */
  const RULES = {
    VALR: [
      ["Critical Reasoning", /assum|strengthen|weaken|conclu|infer|argument|undermin|support the claim|flaw|paradox|course of action/i],
      ["Para Jumbles & Odd Sentence", /sequence|logical order|arrange the (sentences|statements)|odd one|does not fit|paragraph|coherent/i],
      ["Vocabulary & Grammar", /blank|synonym|antonym|meaning|grammatical|error|incorrect usage|word|idiom|phrase|spelling|preposition/i],
      ["Analytical Reasoning", /seated|sitting|facing|code[ds]?\b|series|related to|relation|puzzle|floor|day of the week|arranged in a row|syllogism/i]
    ],
    DM: [
      ["Analytical DM", /schedul|minimum|maximum|how many|cost|budget|allocat|eligib|criteria|rule|points|score|ranking|which of the following combinations/i],
      ["Ethical Dilemmas", /ethic|moral|right thing|honest|integrity|brib|whistle|fair|cheat|loyal|dilemma|confidential/i]
    ],
    QADI: [
      ["Data Interpretation", /table|graph|chart|bar|pie|the data|given data|caselet|sufficien/i],
      ["Geometry & Mensuration", /triangle|circle|angle|radius|diameter|chord|tangent|area|perimeter|square|rectangle|polygon|hexagon|cone|cylinder|sphere|cube|cuboid|volume|coordinate|parallel lines|rhombus|trapez/i],
      ["Modern Math", /probabil|how many ways|number of ways|arrange|select|committee|permutation|combination|dice|coin|cards|at random/i],
      ["Number System", /remainder|divisib|digit|factor|prime|hcf|lcm|gcd|integer|natural number|even|odd number|multiple of/i],
      ["Algebra", /equation|root|f\s*\(\s*x|log|progression|\bA\.?P\b|\bG\.?P\b|inequal|x\^|x²|polynomial|function|sequence|modulus|maximum value|minimum value/i]
    ],
    GK: [["Business & Economy", /rbi|bank|gdp|compan|ceo|budget|tax|gst|inflation|market|startup|brand|acqui|merger|econom|fiscal|stock|sebi|rupee|trade|ipo/i]]
  };
  const DEFAULT = { VALR: "Reading Comprehension", DM: "Managerial Decisions", QADI: "Arithmetic", GK: "Static GK" };
  XAT.classifyTopic = function (q, passageText) {
    if (q.sec === "VALR" && q.passage) return "Reading Comprehension";
    const text = q.q + " " + (q.options || []).join(" ") + (q.sec === "QADI" && passageText ? " " + passageText.slice(0, 400) : "");
    if (q.sec === "QADI" && q.passage && /table|graph|chart|\d+\s*%|\bcrore|\blakh/i.test(passageText || "")) return "Data Interpretation";
    for (const [topic, re] of RULES[q.sec] || []) if (re.test(text)) return topic;
    return DEFAULT[q.sec];
  };
  function normaliseTopic(sec, t) {
    if (!t) return null;
    const list = XAT.TOPICS[sec]; const low = t.toLowerCase();
    return list.find(x => x.toLowerCase() === low) || list.find(x => x.toLowerCase().startsWith(low.slice(0, 4))) || list.find(x => low.includes(x.toLowerCase().split(" ")[0])) || null;
  }

  /* Answer keys like "1-C 2-A 3 (D) 4.B" → {1:2, 2:0, ...} */
  XAT.parseAnswerKey = function (text) {
    const key = {}; const re = /(\d{1,3})\s*[-.:)=]?\s*\(?([A-Ea-e])\)?(?![a-z])/g; let m;
    while ((m = re.exec(text || ""))) key[+m[1]] = "ABCDE".indexOf(m[2].toUpperCase());
    return key;
  };

  /* Paste format (also handles text copied out of a PDF):
       PASSAGE: … END PASSAGE        (optional; applies to following questions; "NO PASSAGE" ends it)
       Q1: / 1. / Q.1 question text  (may span lines)
       A) / (A) / A. option           (A–E, each on its own line)
       Answer: C                      (or give a separate answer key)
       Explanation: …  Topic: …       (optional — topic is detected automatically if missing) */
  XAT.parsePYQText = function (text, year, sec, answerKeyText) {
    const lines = text.replace(/\r/g, "").split("\n");
    const out = [], passages = {}; let cur = null, passageId = null, pBuf = null, field = null;
    const flush = () => { if (cur && cur.q && cur.options.filter(Boolean).length >= 2) out.push(cur); cur = null; field = null; };
    for (const raw of lines) {
      const line = raw.trim();
      if (pBuf !== null) { if (/^END PASSAGE/i.test(line)) { passageId = "pyq" + year + "-" + sec + "-" + Date.now().toString(36) + "-" + Object.keys(passages).length; passages[passageId] = { title: `XAT ${year} — passage`, text: pBuf.trim() }; pBuf = null; } else pBuf += raw + "\n"; continue; }
      if (/^PASSAGE:?/i.test(line)) { flush(); pBuf = line.replace(/^PASSAGE:?/i, "").trim() + "\n"; continue; }
      if (/^NO PASSAGE/i.test(line)) { flush(); passageId = null; continue; }
      let m;
      if ((m = line.match(/^(?:Q(?:uestion)?\.?\s*(\d{1,3})?\s*[:.)]|(\d{1,3})\s*[.)])\s*(.*)$/i)) && !(field === "opt" && cur && cur.options.filter(Boolean).length < 2)) {
        flush(); cur = { year, sec, num: +(m[1] || m[2]) || out.length + 1, topic: null, q: m[3], options: [], answer: -1, exp: "", passage: passageId }; field = "q"; continue; }
      if (!cur) continue;
      if ((m = line.match(/^\(?([A-Ea-e])\s*[).:]\s*(.*)$/)) && field !== "exp") { cur.options["ABCDE".indexOf(m[1].toUpperCase())] = m[2]; field = "opt"; continue; }
      if ((m = line.match(/^(Answer|Ans|Correct(?: answer)?|Key)\s*[:\-.]?\s*\(?([A-E])\)?/i))) { cur.answer = "ABCDE".indexOf(m[2].toUpperCase()); field = null; continue; }
      if ((m = line.match(/^(Explanation|Solution|Exp)\s*[:\-]\s*(.*)$/i))) { cur.exp = m[2]; field = "exp"; continue; }
      if ((m = line.match(/^Topic\s*[:\-]\s*(.*)$/i))) { cur.topic = m[1].trim(); continue; }
      if (!line) continue;
      if (field === "q") cur.q += "\n" + line;
      else if (field === "exp") cur.exp += "\n" + line;
      else if (field === "opt") { const k = cur.options.length - 1; if (k >= 0) cur.options[k] += " " + line; }
    }
    flush();
    const key = XAT.parseAnswerKey(answerKeyText);
    const missing = [];
    out.forEach(q => {
      q.options = q.options.filter(o => o != null);
      if (q.answer < 0 && key[q.num] != null) q.answer = key[q.num];
      q.topic = normaliseTopic(sec, q.topic) || XAT.classifyTopic(q, q.passage && passages[q.passage] && passages[q.passage].text);
      q.autoTopic = true;
      if (!(q.answer >= 0 && q.answer < q.options.length)) missing.push(q.num);
    });
    return { questions: out.filter(q => q.answer >= 0 && q.answer < q.options.length), passages, missing, total: out.length };
  };
})();
