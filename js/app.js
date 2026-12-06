/* Router & app chrome. */
(function () {
  const ROUTES = {
    dashboard: ["Good to see you", "Your XAT preparation at a glance"],
    daily: ["Daily Practice", "Revise what you solved today, plus spaced repetition from earlier days"],
    plan: ["Study Plan", "A day-by-day plan tuned to XAT"],
    practice: ["Topic Practice", "Topic-wise questions with instant solutions"],
    mock: ["Mock Tests", "Full, mini and sectional mocks with XAT marking"],
    pyq: ["Previous Year Papers", "Year-wise XAT mocks and how much each topic has carried"],
    analytics: ["Analytics", "Where you gain marks — and where you lose them"],
    revise: ["Mistake Book", "Every wrong answer, ready to re-attempt"],
    cards: ["Flashcards", "Formulas, frameworks and shortcuts for quick revision"],
    syllabus: ["Syllabus & Weightage", "What XAT tests and how much each topic matters"],
    resources: ["Videos & Resources", "MBA Wallah lectures by section"],
    tutor: ["AI Tutor", "Explanations, tips and tricks"],
    settings: ["Settings", "Exam date, rules, daily goal, AI key, backups"]
  };
  let toastT;
  window.toast = msg => { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); };

  function refreshChrome() {
    const s = Store.s.settings;
    document.documentElement.dataset.theme = s.theme === "dark" ? "dark" : "light";
    document.getElementById("cdDays").textContent = Store.daysToExam();
    const st = Store.streak();
    document.getElementById("streak").textContent = `🔥 ${st}-day streak`;
    document.getElementById("brandSub").textContent = `Your ${Store.planLength()}-day coaching plan`;
    const done = Store.todayLog().length, goal = s.dailyGoal || 40;
    document.getElementById("goalText").textContent = `${done}/${goal} today`;
    document.getElementById("goalRing").style.strokeDashoffset = 94.2 * (1 - Math.min(1, done / goal));
  }

  let leaving = false;
  function route() {
    const name = (location.hash || "#dashboard").slice(1);
    if (!ROUTES[name]) { location.hash = "#dashboard"; return; }
    if (Quiz.active && !leaving) {
      if (!confirm("A test is running. Leave and abandon it?")) { leaving = true; history.back(); setTimeout(() => leaving = false, 50); return; }
      Quiz.stop();
    }
    document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("active", a.dataset.route === name));
    const act = document.querySelector("#nav a.active"); if (act) act.scrollIntoView({ block: "nearest", inline: "nearest" });
    document.getElementById("pageTitle").textContent = ROUTES[name][0];
    document.getElementById("pageSub").textContent = ROUTES[name][1];
    const v = document.getElementById("view");
    refreshChrome();
    if (name === "tutor") XAT.Tutor.render(); else XAT.Views[name](v);
    window.scrollTo(0, 0);
  }

  XAT.App = { refreshChrome, route };
  window.addEventListener("hashchange", () => { if (!leaving) route(); });
  window.addEventListener("pagehide", () => { if (Quiz.active) Quiz.persistNow(); });
  document.getElementById("themeBtn").onclick = () => { const s = Store.s.settings; s.theme = s.theme === "dark" ? "light" : "dark"; Store.save(); refreshChrome(); };
  // Tests and results render inside the current page, so re-clicking the current tab must re-open the page.
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => { if (location.hash === a.getAttribute("href")) { e.preventDefault(); route(); } }));
  XAT.App.go = name => { if (location.hash === "#" + name) route(); else location.hash = "#" + name; };
  setInterval(refreshChrome, 30000);
  if (Quiz.restore()) refreshChrome(); else route();

  // tap a past-paper image to zoom it
  document.addEventListener("click", e => {
    const z = document.querySelector(".pyq-zoom");
    if (z) { z.remove(); return; }
    const im = e.target.closest(".pyq-img");
    if (!im) return;
    const d = document.createElement("div"); d.className = "pyq-zoom";
    d.innerHTML = `<img src="${im.getAttribute("src")}" alt="">`;
    document.body.appendChild(d);
  });
})();
