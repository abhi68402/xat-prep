# XAT Prep

A static study site built from the XAT question papers of 2019–2026 (2021 has the Quant section only).

- **Past papers**: take any year in its original order, as a timed exam or in practice mode with solutions.
- **Mock tests**: questions shuffled from every paper you pick, in the XAT section pattern. Each question shows which year's paper it came from. Reading and DI sets stay together.
- **Topic-wise practice**: 20 topics across Verbal & LR, Decision Making, Quant & DI and GK.
- XAT marking (+1, −0.25, −0.10 per unanswered beyond 8), section/topic/year breakdowns, saved questions, and history. Progress is stored in your browser (export/import on the History page).

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works.

## Host on GitHub Pages

Repository → Settings → Pages → Deploy from branch → `main` / root.

## Rebuilding the data

Questions and solutions are cropped from the PDFs as images (so equations, tables and charts stay intact), and topics are tagged automatically from the question text.

```bash
pip install pymupdf pillow
# put the papers in pdfs/2019.pdf … pdfs/2026.pdf
python tools/extract.py pdfs data 2019 2020 2021 2022 2023 2024 2025 2026
python tools/build.py data
```

Question papers and solutions are © their publishers; this repo is for personal study.
