/* AI tutor: Claude (with your own API key) or an offline tips engine. */
(function () {
  const L = "ABCDE";
  const SYSTEM = `You are an expert XAT (Xavier Aptitude Test) coach for an Indian MBA aspirant preparing alone, with about a month left.
Sections: Verbal & Logical Ability, Decision Making (ethical and analytical caselets), Quant & Data Interpretation, and General Knowledge.
Marking: +1 correct, -0.25 wrong, and -0.10 for each unattempted question beyond 8 in Part 1; GK has no negative marking.
When explaining a question:
1. Solve it step by step in the fastest exam-friendly way.
2. Say why each wrong option is wrong (briefly).
3. Teach one or two reusable tricks or patterns for similar questions, and a time-saving shortcut if one exists.
4. End with one short practice question of the same type (answer hidden under "Answer:" at the end).
Be concise and concrete. Use plain text with short headings; avoid long preambles.`;

  let pending = null;

  function qContext(q, chosen) {
    const p = q.passage && XAT.PASSAGES[q.passage];
    const strip = s => String(s).replace(/<[^>]+>/g, " ").replace(/\s+\n/g, "\n");
    return `Section: ${q.sec} — Topic: ${q.topic}\n` + (p ? `Passage/caselet:\n${strip(p.text)}\n\n` : "") +
      (q.plain ? `Question (from XAT ${q.year}, text extracted from the paper; options are inside it):\n${q.plain}\n` : `Question: ${strip(q.q)}\nOptions:\n${q.options.map((o, i) => `${L[i]}. ${o}`).join("\n")}\n`) +
      `Correct answer: ${L[q.answer]}\n` + (chosen != null ? `My answer: ${L[chosen]}\n` : "My answer: not attempted\n") +
      (q.exp ? `Reference solution${q.plain ? " (extracted text, equations may be garbled)" : ""}: ${q.exp}\n` : "");
  }

  async function callClaude(history) {
    const s = Store.s.settings;
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": s.apiKey,
        "anthropic-version": "2026-10-21",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({ model: s.model || "claude-opus-5-5", max_tokens: 16000, system: SYSTEM, output_config: { effort: "medium" }, messages: history })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data.error && data.error.message) || ("HTTP " + res.status));
    if (data.stop_reason === "refusal") return "The model declined to answer this one. Try rephrasing the question.";
    return (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim() || "(empty reply)";
  }

  function offline(text, ctx) {
    const topics = Object.keys(XAT.TIPS);
    let topic = ctx && ctx.q.topic;
    if (!topic) { const t = text.toLowerCase(); topic = topics.find(k => k.toLowerCase().split(/[ &]+/).some(w => w.length > 3 && t.includes(w))) ||
      (/(percent|profit|speed|work|interest|ratio|average|mixture)/.test(t) ? "Arithmetic" : /(ethic|dilemma)/.test(t) ? "Ethical Dilemmas" : /(decision|manager|case)/.test(t) ? "Managerial Decisions" :
       /(rc|passage|reading)/.test(t) ? "Reading Comprehension" : /(assum|strength|weaken|argument)/.test(t) ? "Critical Reasoning" : /(prob|permut|combin)/.test(t) ? "Modern Math" : null); }
    let out = "";
    if (ctx) {
      const q = ctx.q;
      out += `Answer: ${L[q.answer]} — ${q.options[q.answer]}\n` + (ctx.chosen != null && ctx.chosen !== q.answer ? `You chose ${L[ctx.chosen]}, which costs 0.25 marks.\n` : "") + `\nSolution:\n${q.exp || "—"}\n`;
      if (q.tip) out += `\nKey trick: ${q.tip}\n`;
    }
    if (topic && XAT.TIPS[topic]) out += `\nTips for ${topic}:\n• ` + XAT.TIPS[topic].join("\n• ");
    if (topic && XAT.TOPIC_VIDEO[topic]) out += `\n\nWatch (MBA Wallah): ${XAT.TOPIC_VIDEO[topic]}`;
    if (!out) out = "Ask me about any XAT topic (e.g. 'tips for time and work', 'how to approach ethical dilemmas', 'RC tone questions'), or open a question's solution and press “Explain with AI tutor”.\n\nGeneral strategy:\n• " + XAT.STRATEGY.join("\n• ");
    return out + "\n\n(Offline tutor. Add a Claude API key in Settings for full step-by-step explanations.)";
  }

  async function ask(text, ctx) {
    const chat = Store.s.chat;
    const userText = ctx ? qContext(ctx.q, ctx.chosen) + "\n" + text : text;
    chat.push({ role: "user", content: userText, display: ctx ? `📎 ${ctx.q.topic} question\n${text}` : text });
    render(true);
    let reply;
    if (Store.s.settings.apiKey) {
      try { reply = await callClaude(chat.slice(-12).map(m => ({ role: m.role, content: m.content }))); }
      catch (e) { reply = "⚠️ Claude API error: " + e.message + "\n\n" + offline(text, ctx); }
    } else reply = offline(text, ctx);
    chat.push({ role: "assistant", content: reply });
    if (chat.length > 60) chat.splice(0, chat.length - 60);
    Store.save(); render(false);
    return reply;
  }

  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }

  function render(thinking) {
    const v = document.getElementById("view"); if (!v || location.hash !== "#tutor") return;
    const s = Store.s.settings;
    v.innerHTML = `
      <div class="card row"><span>${s.apiKey ? `🟢 Connected to Claude (<b>${esc(s.model)}</b>)` : "🟡 Offline tutor — add your Claude API key in Settings for full explanations"}</span><span class="spacer"></span><button class="btn ghost sm" id="clearChat">Clear chat</button></div>
      <div class="card"><div class="chat" id="chat">${Store.s.chat.map(m => `<div class="msg ${m.role === "user" ? "user" : "bot"}">${md(m.display || m.content)}</div>`).join("") || `<div class="msg bot">Hi! I can explain any question, teach shortcuts, and quiz you. Try: “Give me 3 tricks for time & work”, or press “Explain with AI tutor” under any solution.</div>`}
        ${thinking ? `<div class="msg bot muted">Thinking…</div>` : ""}</div>
        <div class="row" style="margin-top:12px"><textarea id="chatIn" rows="2" placeholder="Ask about a topic, a doubt, or paste a question…"></textarea></div>
        <div class="row" style="margin-top:8px">${["Tricks for percentages", "How to approach ethical dilemmas", "RC tone questions", "Make me a 5-question DM drill", "What should I study today?"].map(t => `<button class="btn ghost sm" data-s="${t}">${t}</button>`).join("")}<span class="spacer"></span><button class="btn" id="send">Send</button></div>
      </div>`;
    const c = document.getElementById("chat"); c.scrollTop = c.scrollHeight;
    const send = () => { const t = document.getElementById("chatIn").value.trim(); if (t) ask(t); };
    document.getElementById("send").onclick = send;
    document.getElementById("chatIn").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
    v.querySelectorAll("[data-s]").forEach(b => b.onclick = () => ask(b.dataset.s === "What should I study today?" ? b.dataset.s + " My weakest topics: " + XAT.Views.weakTopics(4).map(w => `${w.topic} (${w.acc}%)`).join(", ") : b.dataset.s));
    document.getElementById("clearChat").onclick = () => { Store.s.chat = []; Store.save(); render(false); };
    if (pending) { const p = pending; pending = null; ask("Explain this question step by step and teach me tricks for similar questions.", p); }
  }

  XAT.Tutor = {
    render: () => render(false),
    openWith(q, chosen) {
      const box = document.getElementById("tutorInline");
      if (box) { // answer inline so a running test is never interrupted
        box.className = "feedback"; box.textContent = "🤖 Thinking…";
        ask("Explain this question step by step and teach me tricks for similar questions.", { q, chosen })
          .then(r => { box.innerHTML = md(r) + '<div class="small muted" style="margin-top:6px">Saved to the AI Tutor chat — continue the conversation there.</div>'; });
        return;
      }
      pending = { q, chosen }; location.hash = "#tutor"; if (location.hash === "#tutor") render(false);
    }
  };
})();
