# XAT Desk (XAT Prep)

A personal, single-user XAT preparation site: 30-day study plan, syllabus & weightage, topic practice, timed mocks with real XAT marking, analytics showing where you lose marks, a mistake book, MBA Wallah video resources and an AI tutor.

It is a plain static site (HTML/CSS/JS, no build, no backend). All your progress is stored in your own browser (localStorage) — nothing is uploaded anywhere.

## Run it

- **Online:** open the GitHub Pages link of this repo.
- **Locally:** `python3 -m http.server 8000` in this folder, then open http://localhost:8000 (opening `index.html` directly also works).

## Features

| Section | What it does |
|---|---|
| Home | Today's plan session, daily question goal, accuracy, weakest topics, mock trend |
| Daily Practice | Re-attempt today's wrong/skipped questions, similar new questions on today's topics, re-test all of today, and spaced repetition (1, 3, 7 days ago) |
| Study Plan | Day-by-day plan stretched to your exam date; ▶ Play starts the right practice or mock |
| Syllabus & Weightage | Pattern, typical questions per topic, priority, your accuracy per topic |
| Topic Practice | VALR / DM / QADI / GK by topic; instant feedback or timed; difficulty & source filters |
| Mock Test | Full XAT (Part 1 + GK), mini (30 Q / 60 min) and sectional mocks; shuffled, least-seen first; Quant/DI freshly generated every time; optional **instant feedback** mode |
| Scoring | +1 correct, −0.25 wrong, −0.10 per unattempted beyond 8 (Part 1), GK no negative & not counted — all editable in Settings |
| Analytics | Section & topic accuracy, time per question, mock score trend, marks awarded vs deducted, "where you lack" |
| Previous Years | Year-wise papers (last 10 XATs) as full mocks once you add them — upload the PDF or paste text, plus the answer key; topics are detected automatically; topic × year grid to practise one topic across all years; every question is labelled with the paper it came from |
| Flashcards | 37 cards of formulas, DM framework and shortcuts with Leitner-style repetition |
| Mistake Book | Every wrong answer saved; re-attempt them all with instant feedback |
| Resources | MBA Wallah YouTube videos by section, plus official site and GK reading |
| AI Tutor | Offline tips engine out of the box; add a Claude API key in Settings for step-by-step explanations, tricks and drills |

## Question bank

- ~110 original XAT-style questions (RC passages, poem, CR, para-jumbles, vocab, LR, DM caselets, Quant, static GK) with solutions.
- Unlimited generated Quant & DI questions (arithmetic, algebra, geometry, number system, modern math, DI tables), each with a worked solution.
- **Past papers:** actual XAT papers are XLRI's copyrighted material and are not bundled. Add papers you own on the **Previous Years** page (paste text in a simple `Q: / A) … E) / Answer:` format) or via **Settings → Import questions** using [`data/import-template.json`](data/import-template.json) (tag each question with `year`). Mocks can then draw from them, mixed or year-by-year.

## AI tutor key

The Claude key is saved only in your browser and sent only to `api.anthropic.com`. Don't paste it on a shared computer.
