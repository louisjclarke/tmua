# TMUA Trainer

A free study site for the Test of Mathematics for University Admission (TMUA).

- **Learn**: 16 units covering the whole TMUA specification (Paper 1 maths and Paper 2 logic and proof), each with a lesson, common traps, fast routes and original practice questions with worked solutions.
- **Review**: spaced repetition (1, 3, 7, 14, 30, 60 days) for missed questions and key facts.
- **Papers**: every official TMUA paper from 2016 to 2023 plus the early specimen. Each opens straight from UAT-UK's website beside a timed answer sheet, is marked against the official answer key, and is converted to an estimated score with that year's official conversion table.
- **Tracker**: a green / yellow / red grid of every question you've sat, with mistake tags and a tricks notebook.
- **Plan**: a day-by-day plan built from your test date and weekly hours, which adapts as your topics become secure.

Progress is stored in the browser (localStorage) and can be exported and imported as a file. There is no server and no account.

## Content and copyright

Past papers, worked answers and answer keys are © UAT-UK. They are linked from UAT-UK's own server and are not copied into this repository. Every lesson and practice question on the site is original. Not affiliated with UAT-UK, Cambridge University Press & Assessment or Pearson VUE.

Conversion tables: official raw-mark tables issued by Cambridge Assessment Admissions Testing (2016–2022) and Cambridge University Press & Assessment (2023, via a Freedom of Information response). UAT-UK has published no table since October 2024, so all converted scores are estimates.

## Running locally

It's a static site with no build step:

```
python3 -m http.server
```

then open http://localhost:8000.

Bundled: [KaTeX](https://katex.org) (MIT) and [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) (SIL OFL).
