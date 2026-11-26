# TMUA Trainer

A free study site for the Test of Mathematics for University Admission (TMUA): a daily plan that rebuilds itself from your results, lessons for every topic, unlimited practice, and every official past paper sat with a timer and marked into a score.

Live at **https://louisjclarke.github.io/tmua/** (landing page) and **/app/** (the app).

## How the planner works

- **Learner model** (`assets/js/model.js`): one ability estimate per topic (16 topics covering the whole specification), updated by every answer on a logistic scale. Official paper questions count too: all 360 are tagged by topic (`assets/js/data/tags.js`). Unpractised topics drift down slowly so they come back.
- **Planner** (`assets/js/planner.js`): every candidate task (lesson, drill, official paper, review, redo, checkpoint) is scored by expected raw marks gained per minute: topic exam weight × the expected rise in the chance of answering an exam-level question. Today's minutes are packed greedily, with reviews first, at most one paper a day, mixed topics, and papers rationed so they last to test day. A missed day loses nothing because the plan is rebuilt from state each morning.
- **Projection**: the same planner run forward to test day gives a six-day forecast and a projected score, and tells you if more weekly time is needed to reach your target.
- **Spaced repetition**: missed questions and key facts return after 1, 3, 7, 14, 30 and 60 days; wrong official questions come back for a cold redo after 3 days, opened at their page in the paper.
- **Generators** (`assets/js/gen.js`): 36 seeded question templates with computed answers and distractors built from common errors, fuzz-tested over 14,400 instances and independently re-solved.

## Official material

Every official paper from 2016 to 2023 and the early specimen, linked from UAT-UK's own server (never copied here), marked against the official answer keys and converted with each year's official raw-mark table. UAT-UK has released no questions from the computer-based sittings (October 2024 onwards), so none exist to include; the app points to UAT-UK's two Pearson VUE practice tests instead.

Past papers, worked answers and answer keys are © UAT-UK. Lessons and practice questions are original. Not affiliated with UAT-UK, Cambridge University Press & Assessment or Pearson VUE.

## Running locally

Static site, no build step: `python3 -m http.server`, then open http://localhost:8000.

Bundled: [KaTeX](https://katex.org) (MIT), [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) (SIL OFL).
