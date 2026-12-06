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
| Previous Years | Real XAT papers 2019–2026 built in (2021: Quant only) — take any year as a full mock or practise it with solutions; topic × year grid to practise one topic across all years; every question is labelled with the paper and question number it came from. Other years can still be added by PDF or pasted text |
| Flashcards | 37 cards of formulas, DM framework and shortcuts with Leitner-style repetition |
| Mistake Book | Every wrong answer saved; re-attempt them all with instant feedback |
| Resources | MBA Wallah YouTube videos by section, plus official site and GK reading |
| AI Tutor | Offline tips engine out of the box; add a Claude API key in Settings for step-by-step explanations, tricks and drills |

## Question bank

- **718 real XAT questions from the 2019–2026 papers** with answer keys and worked solutions. Questions, passages and solutions are images cropped from the papers, so equations, tables and charts appear exactly as printed (tap one to zoom). They feed Topic Practice, Mock Tests (choose "All past papers" or a single year as the source), Previous Years, the Mistake Book and Analytics, and each one shows "From XAT <year> paper · Q<n>".
- ~110 original XAT-style questions (RC passages, poem, CR, para-jumbles, vocab, LR, DM caselets, Quant, static GK) with solutions.
- Generated Quant & DI questions top up practice when the bank runs short.
- To rebuild the past-paper data from the PDFs: `pip install pymupdf pillow`, put the papers in `pdfs/2019.pdf` … `pdfs/2026.pdf`, then run `python tools/extract.py pdfs data 2019 2020 2021 2022 2023 2024 2025 2026` and `python tools/to_bank.py .`.
- Question papers and solutions are © their publishers; this site is for personal study.

## AI tutor key

The Claude key is saved only in your browser and sent only to `api.anthropic.com`. Don't paste it on a shared computer.
