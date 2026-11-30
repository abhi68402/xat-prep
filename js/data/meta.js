/* Exam rules, syllabus, study plan, resources and tips. Everything here is plain data. */
window.XAT = window.XAT || {};

/* XAT pattern as followed in recent XATs (2024 onward: essay dropped, 3 sections in Part 1
   with no sectional time limit, GK separate and not counted in the percentile).
   All numbers are editable in Settings; check the official bulletin at xatonline.in. */
XAT.DEFAULT_RULES = {
  part1Minutes: 170,
  gkMinutes: 10,
  counts: { VALR: 26, DM: 21, QADI: 28, GK: 20 },
  correct: 1,
  wrong: 0.25,              // deducted per wrong answer (Part 1)
  freeUnattempted: 8,       // unattempted questions allowed without penalty
  unattemptedPenalty: 0.10, // per unattempted question beyond the free limit
  gkNegative: 0             // GK: no negative marking
};

XAT.SECTIONS = {
  VALR: { name: "Verbal & Logical Ability", short: "VALR" },
  DM:   { name: "Decision Making", short: "DM" },
  QADI: { name: "Quant & Data Interpretation", short: "QADI" },
  GK:   { name: "General Knowledge", short: "GK" }
};

XAT.SYLLABUS = [
  { sec: "VALR", topics: [
    { name: "Reading Comprehension", weight: "10–13 Q", pct: 45, priority: "High",
      sub: ["Main idea & title", "Inference", "Author's tone / attitude", "Strengthen / weaken in passage", "Philosophy & abstract passages", "Poem-based questions"] },
    { name: "Critical Reasoning", weight: "4–6 Q", pct: 20, priority: "High",
      sub: ["Assumption", "Strengthen / weaken", "Inference / conclusion", "Paradox resolution", "Course of action"] },
    { name: "Para Jumbles & Odd Sentence", weight: "2–3 Q", pct: 10, priority: "Medium",
      sub: ["Sentence ordering", "Odd sentence out", "Paragraph completion"] },
    { name: "Vocabulary & Grammar", weight: "3–4 Q", pct: 13, priority: "Medium",
      sub: ["Fill in the blanks (contextual vocab)", "Error spotting", "Word usage / collocations", "Idioms"] },
    { name: "Analytical Reasoning", weight: "2–4 Q", pct: 12, priority: "Medium",
      sub: ["Arrangements", "Coding / series", "Syllogism & logical connectives", "Puzzles"] }
  ]},
  { sec: "DM", topics: [
    { name: "Ethical Dilemmas", weight: "6–8 Q", pct: 35, priority: "High",
      sub: ["Stakeholder conflicts", "Whistle-blowing", "Fairness vs loyalty", "Long-term vs short-term"] },
    { name: "Managerial Decisions", weight: "6–8 Q", pct: 35, priority: "High",
      sub: ["HR & team conflicts", "Business strategy caselets", "Negotiation", "Crisis handling"] },
    { name: "Analytical DM", weight: "5–7 Q", pct: 30, priority: "High",
      sub: ["Scheduling & allocation", "Rule-based eligibility", "Cost / payoff comparisons", "Quant-flavoured decisions"] }
  ]},
  { sec: "QADI", topics: [
    { name: "Arithmetic", weight: "7–9 Q", pct: 30, priority: "High",
      sub: ["Percentages", "Profit, loss & discount", "SI & CI", "Ratio, proportion, mixtures", "Averages", "Time-speed-distance", "Time & work"] },
    { name: "Algebra", weight: "5–6 Q", pct: 20, priority: "High",
      sub: ["Linear & quadratic equations", "Inequalities & modulus", "Functions", "Progressions", "Logarithms"] },
    { name: "Geometry & Mensuration", weight: "4–6 Q", pct: 18, priority: "High",
      sub: ["Triangles", "Circles", "Polygons", "Coordinate geometry", "3D solids"] },
    { name: "Number System", weight: "2–3 Q", pct: 9, priority: "Medium",
      sub: ["Divisibility & remainders", "HCF / LCM", "Factors", "Unit digits"] },
    { name: "Modern Math", weight: "2–4 Q", pct: 10, priority: "Medium",
      sub: ["Permutations & combinations", "Probability", "Set theory"] },
    { name: "Data Interpretation", weight: "4–8 Q", pct: 13, priority: "High",
      sub: ["Tables", "Bar / line charts", "Caselets", "Data sufficiency"] }
  ]},
  { sec: "GK", topics: [
    { name: "Business & Economy", weight: "8–10 Q", pct: 50, priority: "Medium",
      sub: ["Current affairs (last 12 months)", "Indian economy", "Companies, CEOs, brands", "Banking & RBI"] },
    { name: "Static GK", weight: "8–10 Q", pct: 50, priority: "Low",
      sub: ["Polity & constitution", "History & geography", "International organisations", "Science & awards"] }
  ]}
];

XAT.TOPICS = {};
XAT.SYLLABUS.forEach(s => { XAT.TOPICS[s.sec] = s.topics.map(t => t.name); });

/* ---------- 30-day study plan template ---------- */
(function () {
  const S = (sec, topic, title, mins, tasks) => ({ sec, topic, title, mins, tasks });
  const MOCK = (kind) => ({ sec: "MOCK", topic: null, title: kind === "full" ? "Full XAT Mock" : "Mini Mock (mixed)", mins: kind === "full" ? 180 : 60, tasks: kind === "full" ? ["Attempt under exam conditions", "No instant feedback", "Analyse every wrong & skipped question"] : ["30 questions, 60 minutes", "Mixed sections"], mock: kind });
  const GK = S("GK", "Business & Economy", "Current Affairs", 30, ["Read business news (30 min)", "Note 10 facts in a GK diary"]);

  XAT.PLAN_TEMPLATE = [
    { type: "Study", s: [S("QADI","Arithmetic","Percentages & Ratios",120,["Percent ↔ fraction table (1/2 to 1/20)","Successive % change","Practice 15 Q"]), S("VALR","Reading Comprehension","RC fundamentals",45,["2 passages: main idea + inference","Note why wrong options are wrong"]), S("DM","Ethical Dilemmas","DM framework",45,["Learn: stakeholders → legality → ethics → practicality","5 dilemmas"]), GK] },
    { type: "Study", s: [S("QADI","Arithmetic","Profit, Loss & Discount",90,["CP/MP/SP relations","Successive discounts","15 Q"]), S("VALR","Critical Reasoning","Assumptions",60,["Negation test","10 CR questions"]), S("DM","Managerial Decisions","HR caselets",60,["Prefer options that solve root cause","6 Q"]), GK] },
    { type: "Study", s: [S("QADI","Arithmetic","SI, CI & Averages",90,["CI as successive %","Average deviation method","15 Q"]), S("VALR","Vocabulary & Grammar","Contextual vocab",45,["15 words","Fill-in-the-blank practice"]), S("DM","Analytical DM","Rule-based DM",60,["Make a rule table before reading options","6 Q"]), GK] },
    { type: "Study", s: [S("QADI","Arithmetic","Time, Speed & Distance",120,["Relative speed","Trains, boats, races","15 Q"]), S("VALR","Reading Comprehension","Tone & attitude",60,["2 passages","Tone word list"]), GK] },
    { type: "Study", s: [S("QADI","Arithmetic","Time & Work, Mixtures",90,["LCM-of-days method","Alligation","15 Q"]), S("VALR","Para Jumbles & Odd Sentence","Para jumbles",45,["Find opening / closing sentence","Link pairs"]), S("DM","Ethical Dilemmas","Ethics practice",45,["5 dilemmas, timed"]), GK] },
    { type: "Mock", s: [MOCK("mini"), S("ANY",null,"Analyse the mini mock",60,["Log every mistake in the Mistake Book","Re-attempt wrongs without timer"])] },
    { type: "Study", s: [S("QADI","Algebra","Equations & Inequalities",120,["Quadratic roots: sum/product","Modulus cases","15 Q"]), S("VALR","Critical Reasoning","Strengthen / weaken",60,["10 CR questions"]), GK] },
    { type: "Study", s: [S("QADI","Algebra","Progressions & Logs",90,["AP/GP sums","Log rules","12 Q"]), S("VALR","Reading Comprehension","Abstract passages",60,["2 philosophy passages"]), S("DM","Managerial Decisions","Business strategy",45,["5 caselets"]), GK] },
    { type: "Study", s: [S("QADI","Geometry & Mensuration","Triangles & Circles",120,["Similarity, Pythagorean triplets","Tangent & chord properties","15 Q"]), S("DM","Analytical DM","Scheduling",45,["4 sets"]), GK] },
    { type: "Study", s: [S("QADI","Geometry & Mensuration","Mensuration & Coordinate",90,["Area / volume formulas","Distance, slope, section formula","12 Q"]), S("VALR","Analytical Reasoning","Arrangements",60,["3 puzzles"]), GK] },
    { type: "Mock", s: [MOCK("full"), S("ANY",null,"Analyse full mock",60,["Section-wise accuracy","Mark 5 weakest topics"])] },
    { type: "Study", s: [S("QADI","Number System","Remainders & Divisibility",90,["Cyclicity","Remainder theorem basics","15 Q"]), S("VALR","Vocabulary & Grammar","Grammar & usage",45,["Error spotting drill"]), S("DM","Ethical Dilemmas","Ethics practice",45,["6 dilemmas"]), GK] },
    { type: "Study", s: [S("QADI","Modern Math","P&C and Probability",120,["nCr / nPr","Complement method","15 Q"]), S("VALR","Reading Comprehension","Speed RC",45,["3 passages, 8 min each"]), GK] },
    { type: "Study", s: [S("QADI","Data Interpretation","Tables & charts",90,["Approximation (±5%)","2 DI sets"]), S("DM","Analytical DM","Quant-flavoured DM",60,["5 Q"]), S("VALR","Critical Reasoning","Inference",45,["10 Q"]), GK] },
    { type: "Mock", s: [MOCK("full"), S("ANY",null,"Analyse full mock",60,["Compare with mock 1","Update weak list"])] },
    { type: "Study", s: [S("ANY",null,"Weak-topic repair",120,["Practise your 3 weakest topics (Analytics)","Mistake Book: redo all"]), S("VALR","Reading Comprehension","RC practice",60,["2 passages"]), GK] },
    { type: "Study", s: [S("QADI","Arithmetic","Arithmetic revision",90,["Mixed 20 Q, timed"]), S("DM","Managerial Decisions","DM mixed",60,["8 Q timed"]), GK] },
    { type: "Mock", s: [MOCK("full"), S("ANY",null,"Analyse full mock",60,["Attempt strategy: which section first?"])] },
    { type: "Study", s: [S("QADI","Algebra","Algebra + Geometry mixed",90,["20 Q mixed"]), S("VALR","Para Jumbles & Odd Sentence","VA mixed",45,["10 Q"]), S("DM","Ethical Dilemmas","Ethics speed round",45,["8 Q"]), GK] },
    { type: "Study", s: [S("ANY",null,"Weak-topic repair",120,["3 weakest topics","Mistake Book"]), S("QADI","Data Interpretation","DI sets",60,["2 sets"]), GK] },
    { type: "Mock", s: [MOCK("full"), S("ANY",null,"Analyse full mock",60,["Score trend check"])] },
    { type: "Study", s: [S("VALR","Reading Comprehension","RC + CR mixed",90,["3 passages + 8 CR"]), S("DM","Analytical DM","Analytical DM sets",60,["3 sets"]), GK] },
    { type: "Mock", s: [MOCK("full"), S("ANY",null,"Analyse full mock",60,["Fix time allocation"])] },
    { type: "Study", s: [S("ANY",null,"Weak-topic repair",120,["Weakest topics","Mistake Book"]), S("GK","Static GK","Static GK revision",45,["40 static facts"]), GK] },
    { type: "Mock", s: [MOCK("full"), S("ANY",null,"Analyse full mock",60,["Final attempt strategy"])] },
    { type: "Study", s: [S("QADI","Arithmetic","Formula revision",90,["Formula sheet","20 easy Q for speed"]), S("VALR","Reading Comprehension","Light RC",45,["2 passages"]), GK] },
    { type: "Mock", s: [MOCK("full"), S("ANY",null,"Light analysis",45,["Only note silly mistakes"])] },
    { type: "Revision", s: [S("ANY",null,"Mistake Book final pass",90,["Redo all wrongs"]), S("DM","Ethical Dilemmas","DM framework recap",30,["Re-read framework"]), GK] },
    { type: "Revision", s: [MOCK("mini"), S("GK","Business & Economy","GK final revision",45,["GK diary"])] },
    { type: "Rest", s: [S("ANY",null,"Light day",45,["Formula sheet glance","Sleep early","Check admit card, centre, ID"])] }
  ];
})();

/* ---------- Resources: all videos are from the MBA Wallah YouTube channel ---------- */
(function () {
  const W = id => "https://www.youtube.com/watch?v=" + id;
  XAT.RESOURCES = [
    { group: "Official", items: [
      { title: "XAT official website (bulletin, rules, mock link)", url: "https://xatonline.in", note: "Always verify pattern & marking here." }
    ]},
    { group: "MBA Wallah — Strategy & pattern", items: [
      { title: "MBA Wallah channel (subscribe)", url: "https://www.youtube.com/@mbawallah" },
      { title: "XAT 2026 Exam Strategy | How to Attempt XAT Smartly", url: W("rEWugye94yo") },
      { title: "XAT 2027 Complete Details | Exam Pattern, Syllabus, Eligibility", url: W("4iO80cyw3M8") },
      { title: "XAT 2027 Complete Guide | CAT vs XAT", url: W("SzC5gA2ehxg") },
      { title: "XAT Marking Scheme & Strategy (short)", url: "https://www.youtube.com/shorts/xDcAnQL_098" }
    ]},
    { group: "MBA Wallah — Decision Making", items: [
      { title: "XAT 2026 | Decision Making | OMETs Preparation", url: W("6Ra5n4YlkPU") },
      { title: "Decision Making Part 01 | XAT & OMETs", url: W("3yS_wGZ5aJA") },
      { title: "Decision Making Part 02 | XAT & OMETs", url: W("rZGch79evEU") },
      { title: "XAT 2023 Decision Making | Most Important Questions", url: W("SIEGLQJaJa4") },
      { title: "Decision Making | XAT 2024 & OMETs | Series 4", url: W("KtrvrgwVz2s") }
    ]},
    { group: "MBA Wallah — Verbal & Logical", items: [
      { title: "XAT 2026 VARC Section Test | Must-Solve Questions", url: W("Z_094wKiuLA") },
      { title: "XAT 2026 VARC Mixed Bag | Must-Solve Questions", url: W("WXZC1yrHeow") },
      { title: "XAT 2026 | Critical Reasoning | Must-Solve Questions", url: W("OWoT1ORUhy8") },
      { title: "XAT 2026 | Poem Comprehension | Must-Solve Questions", url: W("IxPNV7SUcMo") },
      { title: "XAT 2026 | Grammar | OMETs Preparation", url: W("GtR04t-M8Es") }
    ]},
    { group: "MBA Wallah — Quant & DI", items: [
      { title: "XAT 2026 Quants | Arithmetic | Must-Solve Questions", url: W("kegEMZjBEUs") },
      { title: "XAT 2026 | Percentage, Ratio, Time & Work, TSD", url: W("O9AnQ4Yooe4") },
      { title: "XAT 2026 Quants | P and C | Must-Solve Questions", url: W("KU5ylaCHshY") },
      { title: "Algebra One Shot CAT (CAT 2026 & 2027)", url: W("7FuE0OoXaxA") },
      { title: "Geometry + Functions in One Shot", url: W("Xm3CyQG6aLQ") },
      { title: "CAT 2025 Geometry Cheat Sheet | Last-minute revision", url: W("UHoa4CcZsxw") },
      { title: "XAT 2026 | LR Based DI", url: W("m3E-OiPwncI") },
      { title: "XAT 2026 LRDI | Caselet, Bar Graph, Candlestick & more", url: W("u5Vy_GD6VXU") }
    ]},
    { group: "MBA Wallah — General Knowledge", items: [
      { title: "XAT 2026 | General Knowledge Ep. 01", url: W("n5CkuwOfbcg") },
      { title: "PIB press releases (reading)", url: "https://pib.gov.in" },
      { title: "RBI press releases (reading)", url: "https://www.rbi.org.in" }
    ]},
    { group: "Past papers", items: [
      { title: "Search: XAT previous year papers with solutions", url: "https://www.google.com/search?q=" + encodeURIComponent("XAT previous year question papers with solutions pdf"), note: "Import them into the question bank from Settings → Import questions." }
    ]}
  ];
  XAT.TOPIC_VIDEO = {
    "Reading Comprehension": W("WXZC1yrHeow"), "Critical Reasoning": W("OWoT1ORUhy8"), "Para Jumbles & Odd Sentence": W("Z_094wKiuLA"),
    "Vocabulary & Grammar": W("GtR04t-M8Es"), "Analytical Reasoning": W("m3E-OiPwncI"),
    "Ethical Dilemmas": W("3yS_wGZ5aJA"), "Managerial Decisions": W("6Ra5n4YlkPU"), "Analytical DM": W("rZGch79evEU"),
    "Arithmetic": W("kegEMZjBEUs"), "Algebra": W("7FuE0OoXaxA"), "Geometry & Mensuration": W("Xm3CyQG6aLQ"),
    "Number System": W("jmmMvttU9XU"), "Modern Math": W("KU5ylaCHshY"), "Data Interpretation": W("u5Vy_GD6VXU"),
    "Business & Economy": W("n5CkuwOfbcg"), "Static GK": W("n5CkuwOfbcg")
  };
})();

/* ---------- Tips & tricks per topic (used by the offline tutor) ---------- */
XAT.TIPS = {
  "Reading Comprehension": [
    "Read the first and last paragraph slowly; skim the middle for structure (claim → evidence → counterpoint).",
    "Answer from the passage, not from what you believe. Extreme words (always, never, only) are usually traps.",
    "For tone questions, collect 3–4 opinion words from the passage before looking at the options.",
    "For 'main idea', the right answer covers the whole passage, not one paragraph."
  ],
  "Critical Reasoning": [
    "Find the conclusion first (often after 'therefore', 'so', 'hence').",
    "Assumption = the unstated bridge. Negation test: if negating an option breaks the argument, it is the assumption.",
    "Strengthen/weaken: target the link between evidence and conclusion, not the evidence itself.",
    "Paradox: the answer explains how BOTH facts can be true."
  ],
  "Para Jumbles & Odd Sentence": [
    "Opening sentence introduces a noun/idea without pronouns referring backwards.",
    "Find mandatory pairs (pronoun → its noun, 'however' → contrast, example → claim).",
    "Odd sentence: same keywords but a different focus or time frame."
  ],
  "Vocabulary & Grammar": [
    "Predict the word before reading options; check tone (positive/negative) of the blank.",
    "For double blanks, eliminate using the easier blank first.",
    "Subject–verb agreement and parallelism cause most grammar errors."
  ],
  "Analytical Reasoning": [
    "Draw the grid / seating line first; put fixed clues before conditional ones.",
    "'If A then B' also means 'if not B then not A' — never 'if B then A'.",
    "In series questions check differences, ratios, alternating terms, and squares/cubes ± 1."
  ],
  "Ethical Dilemmas": [
    "Framework: legal? → ethical? → protects all stakeholders? → practical & long-term?",
    "Reject extreme options (fire everyone, ignore issue). Prefer options that investigate, communicate and fix root causes.",
    "XAT rewards the option that is both principled and implementable — not the most idealistic one."
  ],
  "Managerial Decisions": [
    "Identify the decision-maker and their real objective before reading options.",
    "Prefer options that solve the problem without creating a bigger one.",
    "Short-term fixes that hurt trust, reputation or the law are usually wrong."
  ],
  "Analytical DM": [
    "Convert the rules into a table; apply rules in the order given.",
    "Check every option against every condition — one violation eliminates it.",
    "Watch for 'at least', 'at most' and 'exactly'."
  ],
  "Arithmetic": [
    "Successive % change a and b: a + b + ab/100.",
    "Profit% is on CP, discount% is on MP. SP = MP(1−d) = CP(1+p).",
    "CI for 2 years at r%: extra over SI = P(r/100)².",
    "Average speed for equal distances: 2xy/(x+y).",
    "Time & work: take LCM of days as total work; find per-day units."
  ],
  "Algebra": [
    "For ax² + bx + c: sum of roots = −b/a, product = c/a.",
    "Back-solve with the options when equations look messy.",
    "AP sum = n/2 × (first + last). GP infinite sum = a/(1−r) for |r|<1.",
    "log a + log b = log ab; log_a b = log b / log a."
  ],
  "Geometry & Mensuration": [
    "Know triplets: 3-4-5, 5-12-13, 8-15-17, 7-24-25.",
    "Equilateral triangle area = (√3/4)a²; inradius = a/(2√3); circumradius = a/√3.",
    "Angle in a semicircle = 90°. Tangent ⟂ radius.",
    "Draw it to scale — extreme cases often reveal the answer."
  ],
  "Number System": [
    "Unit digits cycle with period 4 (2,3,7,8) or 2 (4,9) or 1 (0,1,5,6).",
    "Divisibility by 11: alternating digit sum difference divisible by 11.",
    "Number of factors of p^a q^b = (a+1)(b+1)."
  ],
  "Modern Math": [
    "'At least one' → 1 − P(none).",
    "Arrangements with identical items: n!/(p!q!).",
    "Selection (order doesn't matter) → nCr; arrangement → nPr."
  ],
  "Data Interpretation": [
    "Approximate aggressively when options are far apart.",
    "Read units and the base of percentages carefully.",
    "Solve the easiest set first; skip calculation-heavy sets in a mock."
  ],
  "Business & Economy": [
    "Track RBI policy, budget highlights, big M&A, CEO changes and new schemes.",
    "Make a 1-page GK diary and revise it daily during the last 2 weeks."
  ],
  "Static GK": [
    "Focus on HQs of international organisations, constitution basics and economic terms.",
    "GK has no negative marking and does not count toward the XAT percentile — spend only the 10 minutes on it, never Part 1 time."
  ]
};

XAT.STRATEGY = [
  "Part 1 is 170 minutes for ~75 questions with no sectional time limit — you control the order.",
  "A common split: DM 50 min → QADI 65 min → VALR 55 min. Adjust after your first two mocks.",
  "Each wrong answer costs 0.25. Leaving more than 8 questions unattempted also costs 0.10 each — so with 50:50 guesses, attempt.",
  "Target accuracy ≥ 75%. Attempting 55–60 with that accuracy is a strong score.",
  "GK has no negative marks: attempt every GK question."
];
