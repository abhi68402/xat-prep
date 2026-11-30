/* Router & app chrome. */
(function () {
  const ROUTES = {
    dashboard: ["Dashboard", "Your XAT prep at a glance"],
    plan: ["Study Plan", "Day-by-day plan tuned to XAT"],
    syllabus: ["Syllabus & Weightage", "What XAT tests and how much each topic matters"],
    practice: ["Topic Practice", "Topic-wise questions with instant solutions"],
    mock: ["Mock Test", "Full, mini and sectional mocks with XAT marking"],
    analytics: ["Analytics", "Where you gain marks — and where you lose them"],
    revise: ["Mistake Book", "Every wrong answer, ready to re-attempt"],
    resources: ["Resources", "MBA Wallah videos and reading"],
    tutor: ["AI Tutor", "Explanations, tips and tricks"],
    settings: ["Settings", "Exam date, rules, AI key, backups"]
  };
  let toastT;
  window.toast = msg => { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); };

  function refreshChrome() {
    document.documentElement.dataset.theme = Store.s.settings.theme === "light" ? "light" : "dark";
    document.getElementById("cdDays").textContent = Store.daysToExam();
    const st = Store.streak();
    document.getElementById("streak").textContent = `🔥 ${st} day streak`;
    document.getElementById("brandSub").textContent = `Personal • ${Store.planLength()}-day plan`;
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
    document.getElementById("pageTitle").textContent = ROUTES[name][0];
    document.getElementById("pageSub").textContent = ROUTES[name][1];
    document.getElementById("sidebar").classList.remove("open");
    const v = document.getElementById("view");
    refreshChrome();
    if (name === "tutor") XAT.Tutor.render(); else XAT.Views[name](v);
    window.scrollTo(0, 0);
  }

  XAT.App = { refreshChrome, route };
  window.addEventListener("hashchange", () => { if (!leaving) route(); });
  window.addEventListener("beforeunload", e => { if (Quiz.active) { e.preventDefault(); e.returnValue = ""; } });
  document.getElementById("menuBtn").onclick = () => document.getElementById("sidebar").classList.toggle("open");
  // clicking the active nav item while a test runs should also ask
  document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", e => { if (location.hash === a.getAttribute("href") && Quiz.active) { e.preventDefault(); route(); } }));
  route();
})();
