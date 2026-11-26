import { store, today, addDays, daysBetween, srsDue, srsSchedule, srsEnsure, recordAttempt, mastery, streak, logMinutes } from './store.js';
import { UNITS, FACTS, unitById, questionById, factById, ALL_QUESTIONS } from './data/units.js';
import { PAPERS, OFFICIAL_LINKS, paperById, convert, CONVERSIONS } from './data/papers.js';
import { PHASES, timeline, currentPhase, todaysTasks, markDone, attemptScore, scoreHistory, estimatedScore, weakestUnits, nextPaper } from './plan.js';
import { $, $$, esc, math, LETTERS, fmtClock, fmtDate, toast, ring, lozenge, ask } from './ui.js';
import { runQuiz } from './quiz.js';
import { strategyHTML } from './strategy.js';

const view = () => document.getElementById('view');
const s = () => store.get();

const TAGS = [
  ['slip', 'Careless slip'],
  ['trick', 'Missed the trick'],
  ['content', "Didn't know the content"],
  ['misread', 'Misread the question'],
  ['time', 'Ran out of time'],
  ['logic', 'Logic error'],
  ['guess', 'Guessed'],
];
const tagName = (t) => TAGS.find((x) => x[0] === t)?.[1] || '';

// ───────────── Router ─────────────
const routes = [
  [/^#\/?$/, home],
  [/^#\/welcome$/, welcome],
  [/^#\/diagnostic$/, diagnostic],
  [/^#\/learn$/, learn],
  [/^#\/unit\/([\w-]+)$/, unit],
  [/^#\/practice\/([\w-]+)$/, practice],
  [/^#\/mixed$/, mixed],
  [/^#\/review$/, review],
  [/^#\/papers$/, papers],
  [/^#\/mock\/([\w-]+)\/(P1|P2|full)\/(timed|untimed)$/, mock],
  [/^#\/result\/(\d+)$/, result],
  [/^#\/tracker$/, tracker],
  [/^#\/log$/, log],
  [/^#\/progress$/, progress],
  [/^#\/plan$/, plan],
  [/^#\/strategy$/, strategy],
  [/^#\/settings$/, settings],
];

function route() {
  const h = location.hash || '#/';
  if (!s().profile && !/^#\/(welcome|strategy|settings)$/.test(h)) { location.replace('#/welcome'); return; }
  document.body.classList.toggle('exam-mode', h.startsWith('#/mock/'));
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      $$('.rail a, .tabbar a').forEach((a) => a.classList.toggle('active', h.startsWith(a.getAttribute('href')) && (a.getAttribute('href') !== '#/' || h === '#/')));
      const v = view(); v.innerHTML = ''; window.scrollTo(0, 0);
      fn(...m.slice(1));
      math(v);
      const h1 = v.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
      return;
    }
  }
  location.replace('#/');
}

function page(html) { view().innerHTML = `<div class="page">${html}</div>`; return view().firstElementChild; }

// ───────────── Onboarding ─────────────
function welcome() {
  const p = s().profile;
  const def = p?.testDate || addDays(today(), 42);
  const el = page(`
    <header class="hero-welcome">
      <h1>Train for the TMUA on real papers.</h1>
      <p class="lede">Every topic on the specification, taught and drilled. Every official past paper, sat under real timing and marked here. A plan that fits the days you have left.</p>
    </header>
    <form class="sheet setup" id="setup">
      <h2>Set up your plan</h2>
      <label class="field"><span>Your first name <em>(optional)</em></span><input name="name" autocomplete="given-name" value="${esc(p?.name || '')}"></label>
      <label class="field"><span>Test date</span><input type="date" name="testDate" required min="${today()}" value="${def}"></label>
      <label class="field"><span>Hours you can study per week: <strong id="hv">${p?.hoursPerWeek || 8}</strong></span><input type="range" name="hours" min="2" max="30" step="1" value="${p?.hoursPerWeek || 8}"></label>
      <label class="field"><span>Target score</span>
        <select name="target">${['5.0', '6.0', '6.5', '7.0', '7.5', '8.0', '9.0'].map((v) => `<option ${v === (p?.target || '7.0') ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <p class="muted small">Your progress is saved in this browser only. Export it from Settings to move it to another device.</p>
      <div class="row gap">
        <button class="btn primary" type="submit">${p ? 'Save plan' : 'Start with the diagnostic'}</button>
        ${p ? '' : '<button class="btn quiet" type="submit" name="skip" value="1">Skip the diagnostic</button>'}
      </div>
    </form>
    <section class="pillars">
      <div><h3>Learn</h3><p>16 units covering Paper 1 maths and Paper 2 logic, each with a lesson, traps, speed moves and practice questions.</p></div>
      <div><h3>Practise</h3><p>Spaced review brings back what you got wrong until you get it right. Every question shows a worked solution and a fast route.</p></div>
      <div><h3>Sit real papers</h3><p>Official UAT-UK papers 2016–2023 with a timer, an answer sheet, instant marking and an estimated score.</p></div>
    </section>`);
  const f = $('#setup', el);
  f.hours.addEventListener('input', () => { $('#hv', el).textContent = f.hours.value; });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const skip = e.submitter?.name === 'skip';
    store.update((st) => {
      st.profile = { name: f.name.value.trim(), testDate: f.testDate.value, hoursPerWeek: +f.hours.value, target: f.target.value, created: st.profile?.created || today() };
    });
    location.hash = p ? '#/plan' : (skip ? '#/' : '#/diagnostic');
  });
}

// ───────────── Today ─────────────
function home() {
  const st = s(); const prof = st.profile;
  const D = daysBetween(today(), prof.testDate);
  const tasks = todaysTasks();
  const est = estimatedScore();
  const phase = currentPhase(prof);
  const mins = st.activity[today()] || 0;
  const hello = prof.name ? `, ${esc(prof.name)}` : '';
  page(`
    <header class="today-head">
      <div class="countdown">
        <span class="big-num">${D > 0 ? D : D === 0 ? 'Today' : '—'}</span>
        <span class="big-label">${D > 1 ? 'days until your TMUA' : D === 1 ? 'day until your TMUA' : D === 0 ? 'is test day. Good luck.' : 'Your test date has passed. Update it in your plan.'}</span>
      </div>
      <div class="today-meta">
        <h1>Today${hello}</h1>
        <p class="muted">${fmtDate(today(), { weekday: 'long', day: 'numeric', month: 'long' })}. Phase: <a href="#/plan">${PHASES[phase].name}</a>.</p>
      </div>
    </header>
    <div class="today-grid">
      <section class="sheet tasks">
        <h2>Your plan for today</h2>
        ${tasks.length ? `<ol class="checklist">${tasks.map((t) => `
          <li class="${t.done ? 'done' : ''}">
            <span class="box" aria-hidden="true">${t.done ? '✓' : ''}</span>
            <div><a href="${t.href}">${esc(t.title)}</a><p>${esc(t.detail)}</p></div>
            <span class="mins">${Math.round(t.mins)} min</span>
          </li>`).join('')}</ol>` : '<p>Nothing scheduled. Pick a unit or a paper.</p>'}
      </section>
      <aside class="stack">
        <section class="sheet stat">
          <h2>Estimated score</h2>
          ${est ? `<p class="score-num">${est.value.toFixed(1)}</p><p class="muted small">From your last ${est.n} official paper${est.n > 1 ? 's' : ''}, converted with that year's official table. Target ${esc(prof.target)}.</p>`
            : '<p class="muted">Sit an official paper and your estimate appears here. Practice questions don\'t count: only real papers predict real scores.</p><a class="btn" href="#/papers">Open the papers</a>'}
        </section>
        <section class="sheet stat">
          <h2>Momentum</h2>
          <p><strong>${streak()}</strong> day streak. <strong>${Math.round(mins)}</strong> min today.</p>
          <p class="muted small">${srsDue().length} review card${srsDue().length === 1 ? '' : 's'} due.</p>
        </section>
        <section class="sheet stat">
          <h2>Weakest topics</h2>
          <ul class="mini-units">${weakestUnits().slice(0, 4).map((u) => { const m = mastery(u.id); return `<li>${ring(m.pct, m.level)}<a href="#/unit/${u.id}">${esc(u.title)}</a></li>`; }).join('')}</ul>
        </section>
      </aside>
    </div>`);
}

// ───────────── Diagnostic ─────────────
function diagnostic() {
  const qs = UNITS.map((u) => ({ ...u.questions.find((q) => q.diag) || u.questions[0], unit: u.id }));
  const el = page(`<header><h1>Diagnostic</h1><p class="lede">One question from each of the 16 topics. Work on paper, no calculator, take your time. If you have no idea, say so: guessing hides what you need to learn.</p></header><div id="quiz"></div>`);
  runQuiz($('#quiz', el), qs, {
    mode: 'diagnostic', title: 'Diagnostic',
    onAnswer: (q, correct, secs) => recordAttempt(q.unit, q.id, correct, secs),
    onFinish: (res) => {
      store.update((st) => { st.diagnostic = { ts: Date.now(), results: Object.fromEntries(res.map((r) => [r.unit, r.correct])) }; });
      markDone('diagnostic');
      const n = res.filter((r) => r.correct).length;
      const box = $('#quiz', el);
      box.innerHTML = `
        <section class="sheet">
          <h2>${n} of ${res.length} correct</h2>
          <p>Your plan now starts with the topics you missed. Here's how each one went:</p>
          <ul class="diag-list">${res.map((r) => { const u = unitById(r.unit); return `<li class="${r.correct ? 'ok' : 'no'}"><span class="mark-sym">${r.correct ? '✓' : '✗'}</span><a href="#/unit/${u.id}">${esc(u.title)}</a><span class="muted small">Paper ${u.paper}</span></li>`; }).join('')}</ul>
          <a class="btn primary" href="#/">Go to today's plan</a>
        </section>`;
    },
  });
}

// ───────────── Learn ─────────────
function learn() {
  const group = (p) => UNITS.filter((u) => u.paper === p).map((u) => {
    const m = mastery(u.id);
    return `<a class="unit-row" href="#/unit/${u.id}">${ring(m.pct, m.level)}<span class="unit-name"><strong>${esc(u.title)}</strong><span class="muted small">${esc(u.short)}</span></span><span class="unit-state small">${m.label}${m.pct != null ? `, ${m.pct}%` : ''}</span></a>`;
  }).join('');
  page(`
    <header><h1>Learn</h1><p class="lede">Each unit has a lesson, the traps examiners set, the fast routes, and a practice set. A unit becomes secure once you've got 80% of your last four or more questions right.</p></header>
    <section class="sheet mixed-cta"><h2>Mixed practice</h2><p>Ten questions drawn from your weakest topics, shuffled together. Mixing topics trains you to spot which method a question needs, which is exactly what the exam tests.</p><a class="btn primary" href="#/mixed">Start a mixed set</a></section>
    <section><h2 class="sec">Paper 1: Applications of mathematical knowledge</h2><div class="unit-list">${group(1)}</div></section>
    <section><h2 class="sec">Paper 2: Mathematical reasoning</h2><p class="muted">Paper 2 uses all the Paper 1 maths too, plus logic and proof.</p><div class="unit-list">${group(2)}</div></section>`);
}

function unit(id) {
  const u = unitById(id); if (!u) return location.replace('#/learn');
  const m = mastery(id);
  const el = page(`
    <nav class="crumbs"><a href="#/learn">Learn</a></nav>
    <header class="unit-head">
      <div><h1>${esc(u.title)}</h1><p class="muted">Paper ${u.paper}. Specification ${esc(u.spec)}. ${u.questions.length} practice questions.</p></div>
      <div class="unit-mastery">${ring(m.pct, m.level)}<span>${m.label}</span></div>
    </header>
    <article class="sheet lesson">${u.lesson}</article>
    <div class="row gap sticky-actions">
      <a class="btn primary" href="#/practice/${u.id}" id="go">Practise this unit</a>
      <span class="muted small">Untimed. Have a proper go before you look at the solution.</span>
    </div>`);
  $('#go', el).addEventListener('click', () => store.update((st) => { (st.units[id] ||= { lessonDone: false, attempts: [] }).lessonDone = true; }));
}

function practice(id) {
  const u = unitById(id); if (!u) return location.replace('#/learn');
  const qs = u.questions.map((q) => ({ ...q, unit: u.id }));
  const el = page(`<nav class="crumbs"><a href="#/learn">Learn</a> <a href="#/unit/${u.id}">${esc(u.title)}</a></nav><div id="quiz"></div>`);
  runQuiz($('#quiz', el), qs, {
    title: u.title,
    onAnswer: (q, correct, secs) => recordAttempt(u.id, q.id, correct, secs),
    onFinish: (res) => {
      markDone('unit:' + u.id);
      u.questions.length && FACTS.filter((f) => f.unit === u.id).forEach((f) => srsEnsure('f:' + f.id));
      const n = res.filter((r) => r.correct).length; const m = mastery(u.id);
      $('#quiz', el).innerHTML = `
        <section class="sheet">
          <h2>${n} of ${res.length} correct</h2>
          <p>Unit status: <strong>${m.label}</strong>. Missed questions come back in your review queue, along with this unit's key facts.</p>
          <div class="row gap"><a class="btn primary" href="#/">Back to today</a><a class="btn" href="#/practice/${u.id}">Practise again</a><a class="btn quiet" href="#/review">Review now</a></div>
          <label class="field"><span>Learned a new trick? Write it in your notebook.</span><textarea id="trick" rows="2" placeholder="e.g. Sum of roots of each quadratic gives the total without solving."></textarea></label>
          <button class="btn" id="savetrick">Save to notebook</button>
        </section>`;
      $('#savetrick', el).addEventListener('click', () => {
        const v = $('#trick', el).value.trim(); if (!v) return;
        store.update((st) => st.tricks.push({ ts: Date.now(), text: v, ref: u.title })); $('#trick', el).value = ''; toast('Saved to your tricks notebook');
      });
    },
  });
}

function mixed() {
  const st = s();
  const weak = weakestUnits().slice(0, 6).map((u) => u.id);
  const lastResult = new Map();
  Object.values(st.units).forEach((u) => u.attempts.forEach((a) => lastResult.set(a.qid, a.correct)));
  const pool = ALL_QUESTIONS.filter((q) => weak.includes(q.unit))
    .map((q) => ({ q, w: (lastResult.get(q.id) === true ? 0.2 : lastResult.has(q.id) ? 1.5 : 1) * Math.random() }))
    .sort((a, b) => b.w - a.w).slice(0, 10).map((x) => x.q);
  const el = page(`<nav class="crumbs"><a href="#/learn">Learn</a></nav><div id="quiz"></div>`);
  runQuiz($('#quiz', el), pool, {
    title: 'Mixed practice',
    onAnswer: (q, correct, secs) => recordAttempt(q.unit, q.id, correct, secs),
    onFinish: (res) => {
      markDone('mixed');
      const n = res.filter((r) => r.correct).length;
      $('#quiz', el).innerHTML = `<section class="sheet"><h2>${n} of ${res.length} correct</h2><ul class="diag-list">${res.map((r) => `<li class="${r.correct ? 'ok' : 'no'}"><span class="mark-sym">${r.correct ? '✓' : '✗'}</span><a href="#/unit/${r.unit}">${esc(unitById(r.unit).title)}</a></li>`).join('')}</ul><div class="row gap"><a class="btn primary" href="#/">Back to today</a><a class="btn" href="#/mixed">Another mixed set</a></div></section>`;
    },
  });
}

// ───────────── Review (spaced repetition) ─────────────
function review() {
  const due = srsDue();
  if (!due.length) {
    page(`<header><h1>Review</h1></header><section class="sheet"><h2>Nothing due right now</h2><p>Questions you get wrong and the key facts from units you've practised come back here on a schedule: tomorrow, then 3, 7, 14 and 30 days later. Each correct recall pushes the next one further out.</p><a class="btn primary" href="#/learn">Practise a unit</a></section>`);
    return;
  }
  const qKeys = due.filter((k) => k.startsWith('q:')).slice(0, 15);
  const fKeys = due.filter((k) => k.startsWith('f:')).slice(0, 20);
  const el = page(`<header><h1>Review</h1><p class="lede">${fKeys.length} fact card${fKeys.length === 1 ? '' : 's'} and ${qKeys.length} question${qKeys.length === 1 ? '' : 's'} due. Say the answer out loud or write it before you reveal it.</p></header><div id="rv"></div>`);
  const box = $('#rv', el);
  let fi = 0; const t0 = Date.now();
  const finish = () => { markDone('review'); logMinutes((Date.now() - t0) / 60000); box.innerHTML = `<section class="sheet"><h2>Review done</h2><p>Come back tomorrow for the next batch.</p><a class="btn primary" href="#/">Back to today</a></section>`; };
  const doQuestions = () => {
    if (!qKeys.length) return finish();
    const qs = qKeys.map((k) => questionById(k.slice(2))).filter(Boolean);
    runQuiz(box, qs, { title: 'Review', onAnswer: (q, c, secs) => recordAttempt(q.unit, q.id, c, secs), onFinish: finish });
  };
  const showFact = () => {
    if (fi >= fKeys.length) return doQuestions();
    const f = factById(fKeys[fi].slice(2));
    if (!f) { fi++; return showFact(); }
    box.innerHTML = `
      <article class="sheet flash">
        <p class="muted small">Card ${fi + 1} of ${fKeys.length}. ${esc(unitById(f.unit)?.title || '')}</p>
        <div class="flash-front">${f.front}</div>
        <div class="flash-back" hidden>${f.back}</div>
        <div class="row gap"><button class="btn primary" id="reveal">Show answer</button></div>
        <div class="row gap" id="grade" hidden><button class="btn ok" id="got">I knew it</button><button class="btn no" id="miss">I didn't</button></div>
      </article>`;
    math(box);
    $('#reveal', box).addEventListener('click', () => { $('.flash-back', box).hidden = false; $('#reveal', box).parentElement.hidden = true; $('#grade', box).hidden = false; $('#got', box).focus(); });
    $('#got', box).addEventListener('click', () => { srsSchedule(fKeys[fi], true); fi++; showFact(); });
    $('#miss', box).addEventListener('click', () => { srsSchedule(fKeys[fi], false); fi++; showFact(); });
  };
  showFact();
}

// ───────────── Papers ─────────────
function papers() {
  const st = s();
  const row = (p) => {
    const cell = (part) => {
      const a = st.attempts.filter((x) => x.paperId === p.id && x.finished && (x.part === part || x.part === 'full')).at(-1);
      if (!a) return `<span class="muted small">Not sat</span>`;
      return `<a class="small" href="#/result/${st.attempts.indexOf(a)}"><strong>${a.raw[part]}</strong>/20</a>`;
    };
    return `<tr>
      <th scope="row">${esc(p.label)}</th>
      <td>${cell('P1')}</td><td>${cell('P2')}</td>
      <td class="paper-actions"><div>
        <details class="menu"><summary class="btn small">Sit</summary><div class="menu-pop">
          <a href="#/mock/${p.id}/full/timed">Full test, timed (2 × 75 min)</a>
          <a href="#/mock/${p.id}/P1/timed">Paper 1, timed</a>
          <a href="#/mock/${p.id}/P2/timed">Paper 2, timed</a>
          <a href="#/mock/${p.id}/P1/untimed">Paper 1, untimed</a>
          <a href="#/mock/${p.id}/P2/untimed">Paper 2, untimed</a>
        </div></details>
        <a class="small" href="${p.p1}" target="_blank" rel="noopener">P1 pdf</a>
        <a class="small" href="${p.p2}" target="_blank" rel="noopener">P2 pdf</a>
      </div></td></tr>`;
  };
  const nl = nextPaper('learn'); const ne = nextPaper('exam');
  page(`
    <header><h1>Official papers</h1><p class="lede">Every official TMUA paper, opened straight from UAT-UK's website beside an answer sheet. Mark it here, tag your mistakes, and get an estimated score.</p></header>
    <section class="sheet order">
      <h2>What order to sit them in</h2>
      <ol class="steps">
        <li><strong>Specimen and 2016–2019, untimed.</strong> They're relatively easier. Use them to learn techniques: stare at a question until you find the method. ${nl ? `Next up: <a href="#/mock/${nl.paper.id}/${nl.part}/untimed">${nl.paper.label} ${nl.part === 'P1' ? 'Paper 1' : 'Paper 2'}</a>.` : 'Done.'}</li>
        <li><strong>2020–2023, timed.</strong> Save these for exam-condition practice once your topics are secure. ${ne ? `Next up: <a href="#/mock/${ne.paper.id}/full/timed">${ne.paper.label} full test</a>.` : 'Done.'}</li>
        <li><strong>Pearson VUE practice tests.</strong> The real test is on screen. Sit the official practice tests in the real interface in your final weeks: <a href="https://www.pearsonvue.com/us/en/uatuk.html" target="_blank" rel="noopener">open them on Pearson VUE</a> (desktop only).</li>
      </ol>
    </section>
    <div class="table-wrap"><table class="papers">
      <thead><tr><th scope="col">Paper</th><th scope="col">Paper 1</th><th scope="col">Paper 2</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
      <tbody>
        <tr class="group"><td colspan="4">For learning (untimed)</td></tr>
        ${PAPERS.filter((p) => p.stage === 'learn').map(row).join('')}
        <tr class="group"><td colspan="4">For timed mocks</td></tr>
        ${PAPERS.filter((p) => p.stage === 'exam').map(row).join('')}
      </tbody></table></div>
    <p class="muted small">Papers, worked answers and answer keys are © UAT-UK and open from their website. Estimated scores use each year's official conversion table (raw mark out of 40). UAT-UK has published no table since October 2024 and the current scale may differ slightly, so treat every estimate as a guide.</p>`);
  $$('details.menu').forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('details.menu').forEach((o) => o !== d && (o.open = false)); }));
}

// ───────────── Mock exam ─────────────
const PART_SECS = 75 * 60;
function mock(paperId, part, mode) {
  const p = paperById(paperId); if (!p) return location.replace('#/papers');
  const st = s();
  // Resume an unfinished attempt with the same settings, or start a new one.
  let idx = st.attempts.findIndex((a) => !a.finished && a.paperId === paperId && a.part === part && a.mode === mode);
  if (idx < 0) {
    store.update((x) => x.attempts.push({ paperId, part, mode, ts: Date.now(), finished: false, stage: part === 'full' ? 'P1' : part, answers: { P1: Array(20).fill(null), P2: Array(20).fill(null) }, flags: { P1: [], P2: [] }, elapsed: { P1: 0, P2: 0 }, raw: { P1: 0, P2: 0 }, review: { P1: {}, P2: {} } }));
    idx = s().attempts.length - 1;
  }
  const A = () => s().attempts[idx];
  let started = false; let lastTick = Date.now(); let timer;

  const shell = () => {
    const a = A(); const sp = a.stage;
    const pdf = sp === 'P1' ? p.p1 : p.p2;
    view().innerHTML = `
      <div class="exam">
        <header class="exam-bar">
          <a class="exam-exit" href="#/papers" aria-label="Leave the mock (progress is saved)">Leave</a>
          <div class="exam-title"><strong>${esc(p.label)} ${sp === 'P1' ? 'Paper 1' : 'Paper 2'}</strong><span class="muted small">${mode === 'timed' ? 'Timed, 75 minutes' : 'Untimed'}${a.part === 'full' ? `, part ${sp === 'P1' ? '1' : '2'} of 2` : ''}</span></div>
          <div class="exam-clock" role="timer" aria-live="off"><span id="clock">${mode === 'timed' ? fmtClock(PART_SECS - a.elapsed[sp]) : fmtClock(a.elapsed[sp])}</span><span class="small muted">${mode === 'timed' ? 'remaining' : 'elapsed'}</span></div>
          <button class="btn primary" id="finish">${a.part === 'full' && sp === 'P1' ? 'Finish Paper 1' : 'Finish and mark'}</button>
        </header>
        <div class="exam-tabs" role="tablist"><button role="tab" aria-selected="true" data-pane="paper">Question paper</button><button role="tab" aria-selected="false" data-pane="sheet">Answer sheet <span id="cnt"></span></button></div>
        <div class="exam-body">
          <section class="pane paper-pane" data-pane="paper">
            <div class="pdf-tools small"><span class="muted">Official paper from UAT-UK.</span> <a href="${pdf}" target="_blank" rel="noopener">Open in a new tab</a> if it doesn't show here.</div>
            <iframe title="${esc(p.label)} ${sp} question paper" src="${pdf}#view=FitH"></iframe>
          </section>
          <section class="pane sheet-pane" data-pane="sheet" aria-label="Answer sheet">
            <div class="answer-sheet">
              <p class="small muted sheet-note">Mark one answer per question. No negative marking: never leave one blank. Flag any you want to come back to.</p>
              <ol class="ans-rows">${Array.from({ length: 20 }, (_, i) => `
                <li class="ans-row" data-q="${i}">
                  <span class="qn">${i + 1}</span>
                  <span class="lozs" role="radiogroup" aria-label="Question ${i + 1}">${LETTERS.map((L) => `<button type="button" class="lz" role="radio" aria-checked="false" aria-label="${L}" data-l="${L}">${lozenge(L)}</button>`).join('')}</span>
                  <button type="button" class="flag" aria-pressed="false" title="Flag to come back">⚑</button>
                </li>`).join('')}</ol>
            </div>
          </section>
        </div>
      </div>`;
    paint();
    $$('.exam-tabs [role=tab]').forEach((t) => t.addEventListener('click', () => {
      $$('.exam-tabs [role=tab]').forEach((x) => x.setAttribute('aria-selected', x === t));
      $('.exam-body').dataset.show = t.dataset.pane;
    }));
    $('.ans-rows').addEventListener('click', (e) => {
      const row = e.target.closest('.ans-row'); if (!row) return; const q = +row.dataset.q; const stg = A().stage;
      const lz = e.target.closest('.lz');
      if (lz) store.update((x) => { const ans = x.attempts[idx].answers[stg]; ans[q] = ans[q] === lz.dataset.l ? null : lz.dataset.l; });
      if (e.target.closest('.flag')) store.update((x) => { const f = x.attempts[idx].flags[stg]; const k = f.indexOf(q); k >= 0 ? f.splice(k, 1) : f.push(q); });
      paint();
    });
    $('#finish').addEventListener('click', finishPart);
    $('.exam-exit').addEventListener('click', () => { save(); clearInterval(timer); });
    start();
  };

  const paint = () => {
    const a = A(); const sp = a.stage; const ans = a.answers[sp];
    $$('.ans-row').forEach((row) => {
      const q = +row.dataset.q;
      row.querySelectorAll('.lz').forEach((b) => { const on = ans[q] === b.dataset.l; b.setAttribute('aria-checked', on); b.querySelector('.loz').classList.toggle('on', on); });
      const fl = a.flags[sp].includes(q); const fb = row.querySelector('.flag'); fb.setAttribute('aria-pressed', fl); row.classList.toggle('flagged', fl);
    });
    const n = ans.filter(Boolean).length; const c = $('#cnt'); if (c) c.textContent = `(${n}/20)`;
  };

  const save = () => {
    const now = Date.now(); const dt = (now - lastTick) / 1000; lastTick = now;
    if (!started) return;
    store.update((x) => { const a = x.attempts[idx]; a.elapsed[a.stage] += dt; });
  };

  const start = () => {
    started = true; lastTick = Date.now();
    timer = setInterval(() => {
      if (!document.body.contains($('#clock'))) { clearInterval(timer); return; }
      save();
      const a = A(); const e = a.elapsed[a.stage];
      if (mode === 'timed') {
        const left = PART_SECS - e; $('#clock').textContent = fmtClock(left);
        $('.exam-clock').classList.toggle('low', left <= 300);
        if (left <= 0) { clearInterval(timer); toast('Time is up. Pens down.'); finishPart(true); }
      } else $('#clock').textContent = fmtClock(e);
    }, 1000);
  };

  async function finishPart(forced) {
    const a = A(); const sp = a.stage; const blanks = a.answers[sp].filter((x) => !x).length;
    if (forced !== true && blanks && !(await ask(`${blanks} question${blanks > 1 ? 's are' : ' is'} still blank. There's no negative marking, so a guess can only help.`, { yes: 'Finish anyway', no: 'Keep going' }))) return;
    save(); clearInterval(timer);
    logMinutes(a.elapsed[sp] / 60);
    if (a.part === 'full' && sp === 'P1') {
      store.update((x) => { x.attempts[idx].stage = 'P2'; });
      view().innerHTML = `<div class="page"><section class="sheet interlude"><h1>Paper 1 done</h1><p>In the real test Paper 2 follows straight on. Take a breath, then start Paper 2 when you're ready: its 75 minutes begin when you press start.</p><button class="btn primary" id="go2">Start Paper 2</button></section></div>`;
      $('#go2').addEventListener('click', shell);
      return;
    }
    // Mark
    store.update((x) => {
      const at = x.attempts[idx];
      for (const pp of at.part === 'full' ? ['P1', 'P2'] : [at.part]) {
        const key = pp === 'P1' ? p.a1 : p.a2;
        at.raw[pp] = at.answers[pp].reduce((n, v, i) => n + (v === key[i] ? 1 : 0), 0);
      }
      at.finished = true; at.finishedTs = Date.now();
    });
    const a2 = A();
    markDone(`paper:${p.id}:${a2.part}`); if (a2.part === 'full') { markDone(`paper:${p.id}:P1`); markDone(`paper:${p.id}:P2`); }
    location.hash = `#/result/${idx}`;
  }

  const a = A();
  if (a.finished) { location.replace(`#/result/${idx}`); return; }
  if (a.elapsed[a.stage] === 0) {
    view().innerHTML = `<div class="page"><section class="sheet interlude">
      <h1>${esc(p.label)} ${part === 'full' ? 'full test' : part === 'P1' ? 'Paper 1' : 'Paper 2'}</h1>
      <ul class="rules">
        <li>${mode === 'timed' ? `${part === 'full' ? 'Two papers of 75 minutes, back to back' : '75 minutes'}. The clock starts when you press start and the paper is marked automatically when it runs out.` : 'Untimed. The clock counts up so you can see how long you took, but nothing stops you.'}</li>
        <li>No calculator. Work on paper beside the screen, as in the real test.</li>
        <li>Don't open the worked answers until you've finished.</li>
        <li>Your answers save as you go. If you leave, you can carry on later from the Papers page.</li>
      </ul>
      <button class="btn primary" id="begin">Start ${part === 'P2' ? 'Paper 2' : 'Paper 1'}</button>
    </section></div>`;
    $('#begin').addEventListener('click', shell);
  } else shell();
}

// ───────────── Results ─────────────
function result(i) {
  const a = s().attempts[+i]; if (!a?.finished) return location.replace('#/papers');
  const p = paperById(a.paperId); const sc = attemptScore(a);
  const parts = a.part === 'full' ? ['P1', 'P2'] : [a.part];
  const cell = (pp, q) => {
    const key = (pp === 'P1' ? p.a1 : p.a2)[q]; const mine = a.answers[pp][q]; const ok = mine === key;
    const rv = a.review[pp][q] || {};
    return `<tr class="${ok ? (rv.shaky ? 'shaky' : 'ok') : mine ? 'no' : 'blank'}" data-pp="${pp}" data-q="${q}">
      <th scope="row">${q + 1}${a.flags[pp].includes(q) ? ' <span title="Flagged">⚑</span>' : ''}</th>
      <td>${mine || '—'}</td><td>${key}</td>
      <td class="mark-sym">${ok ? '✓' : '✗'}</td>
      <td>${ok
        ? `<label class="small chk"><input type="checkbox" class="shaky" ${rv.shaky ? 'checked' : ''}> Unsure or slow</label>`
        : `<select class="tag" aria-label="Why was question ${q + 1} wrong?"><option value="">Why?</option>${TAGS.map(([v, l]) => `<option value="${v}" ${rv.tag === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`}</td>
      <td><input class="note" placeholder="${ok ? 'Note (optional)' : 'What will you do differently?'}" value="${esc(rv.note || '')}" aria-label="Note for question ${q + 1}"></td>
    </tr>`;
  };
  const el = page(`
    <nav class="crumbs"><a href="#/papers">Papers</a></nav>
    <header class="result-head">
      <div>
        <h1>${esc(p.label)} ${a.part === 'full' ? 'full test' : a.part === 'P1' ? 'Paper 1' : 'Paper 2'}</h1>
        <p class="muted">${a.mode === 'timed' ? 'Timed' : 'Untimed'}. ${parts.map((pp) => `${pp === 'P1' ? 'Paper 1' : 'Paper 2'}: <strong>${a.raw[pp]}/20</strong> in ${fmtClock(a.elapsed[pp])}`).join('. ')}.</p>
      </div>
      <div class="result-score">
        <span class="score-num">${sc.score.toFixed(1)}</span>
        <span class="small muted">${sc.exact ? `Estimated TMUA score: ${sc.raw}/40 on the ${p.table} conversion` : `Single-paper estimate: ${sc.raw}/20 doubled on the ${p.table} conversion`}</span>
      </div>
    </header>
    <section class="sheet">
      <h2>Mark your paper</h2>
      <p class="muted">For every wrong answer, pick why it went wrong. Tick "Unsure or slow" on any you got right by luck or took too long over: they count as yellow in your tracker. Then read the official worked answers for every red and yellow question.</p>
      <div class="row gap">${parts.map((pp) => `<a class="btn" href="${pp === 'P1' ? p.p1w : p.p2w}" target="_blank" rel="noopener">${pp === 'P1' ? 'Paper 1' : 'Paper 2'} worked answers</a>`).join('')}<a class="btn quiet" href="#/tracker">Open tracker</a></div>
      ${parts.map((pp) => `
        <h3>${pp === 'P1' ? 'Paper 1' : 'Paper 2'}</h3>
        <div class="table-wrap"><table class="marktab"><thead><tr><th scope="col">Q</th><th scope="col">You</th><th scope="col">Key</th><th scope="col"><span class="sr-only">Mark</span></th><th scope="col">Status</th><th scope="col">Note</th></tr></thead>
        <tbody>${Array.from({ length: 20 }, (_, q) => cell(pp, q)).join('')}</tbody></table></div>`).join('')}
    </section>`);
  const upd = (tr, fn) => {
    const pp = tr.dataset.pp; const q = +tr.dataset.q;
    store.update((x) => {
      const at = x.attempts[+i]; const rv = (at.review[pp][q] ||= {}); fn(rv);
      // Keep the mistake log in sync with tagged questions.
      const ref = `${p.label} ${pp === 'P1' ? 'P1' : 'P2'} Q${q + 1}`;
      x.log = x.log.filter((l) => !(l.attempt === +i && l.ref === ref));
      if (rv.tag || rv.shaky) x.log.push({ ts: at.finishedTs || Date.now(), attempt: +i, ref, tag: rv.tag || 'shaky', note: rv.note || '', pdf: pp === 'P1' ? p.p1w : p.p2w });
    });
  };
  $$('.marktab tr[data-q]', el).forEach((tr) => {
    tr.querySelector('.tag')?.addEventListener('change', (e) => upd(tr, (rv) => { rv.tag = e.target.value; }));
    tr.querySelector('.shaky')?.addEventListener('change', (e) => { upd(tr, (rv) => { rv.shaky = e.target.checked; }); tr.className = e.target.checked ? 'shaky' : 'ok'; });
    tr.querySelector('.note').addEventListener('change', (e) => upd(tr, (rv) => { rv.note = e.target.value; }));
  });
}

// ───────────── Tracker (the colour-coded spreadsheet) ─────────────
function tracker() {
  const st = s(); const rows = [];
  st.attempts.forEach((a, i) => {
    if (!a.finished) return;
    const p = paperById(a.paperId);
    for (const pp of a.part === 'full' ? ['P1', 'P2'] : [a.part]) rows.push({ i, a, p, pp });
  });
  const cell = ({ a, p, pp }, q) => {
    const key = (pp === 'P1' ? p.a1 : p.a2)[q]; const mine = a.answers[pp][q]; const rv = a.review[pp][q] || {};
    const cls = mine === key ? (rv.shaky ? 'y' : 'g') : mine ? 'r' : 'r blank';
    const lbl = rv.tag ? tagName(rv.tag) : rv.shaky ? 'Unsure or slow' : mine === key ? 'Correct' : mine ? 'Wrong' : 'Blank';
    return `<td class="${cls}" title="Q${q + 1}: ${esc(lbl)}${rv.note ? ' – ' + esc(rv.note) : ''}">${rv.tag ? `<span>${rv.tag}</span>` : ''}</td>`;
  };
  const tally = {}; TAGS.forEach(([t]) => (tally[t] = 0));
  st.log.forEach((l) => { if (tally[l.tag] != null) tally[l.tag]++; });
  page(`
    <header><h1>Tracker</h1><p class="lede">One row per paper sat. Green: right. Yellow: right but unsure or slow. Red: wrong or blank. The patterns tell you what to practise next.</p></header>
    ${rows.length ? `
    <div class="table-wrap tracker-wrap"><table class="tracker">
      <thead><tr><th scope="col">Paper</th><th scope="col">Time</th>${Array.from({ length: 20 }, (_, q) => `<th scope="col">${q + 1}</th>`).join('')}<th scope="col">Mark</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row"><a href="#/result/${r.i}">${esc(r.p.label)} ${r.pp}</a></th><td class="time">${fmtClock(r.a.elapsed[r.pp])}${r.a.mode === 'untimed' ? '*' : ''}</td>${Array.from({ length: 20 }, (_, q) => cell(r, q)).join('')}<td class="num">${r.a.raw[r.pp]}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="muted small">* untimed. Hover or tap a cell for its note.</p>
    <section class="sheet"><h2>Why marks were lost</h2><ul class="bars">${TAGS.map(([t, l]) => { const max = Math.max(1, ...Object.values(tally)); return `<li><span>${l}</span><span class="bar"><span style="width:${(100 * tally[t]) / max}%"></span></span><span class="num">${tally[t]}</span></li>`; }).join('')}</ul>
    <p class="muted small">Mostly slips? Slow down on the easy questions and check units and signs. Mostly missed tricks? Do more untimed papers and write each new trick in your notebook. Mostly content? Go back to the matching unit.</p></section>`
    : '<section class="sheet"><h2>No papers sat yet</h2><p>Sit an official paper and mark it, and it appears here as a row of coloured cells.</p><a class="btn primary" href="#/papers">Open the papers</a></section>'}`);
}

// ───────────── Mistake log + tricks ─────────────
function log() {
  const st = s();
  const el = page(`
    <header><h1>Mistakes and tricks</h1><p class="lede">Your mistake log fills in as you mark papers. Re-solve each one without notes a few days later, then tick it off.</p></header>
    <section class="sheet">
      <h2>Mistake log</h2>
      <div class="row gap filters"><label class="small">Show <select id="filt"><option value="">all reasons</option>${TAGS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}<option value="shaky">Unsure or slow</option></select></label><label class="small chk"><input type="checkbox" id="hideFixed" checked> Hide re-solved</label></div>
      <ul class="loglist" id="ll"></ul>
    </section>
    <section class="sheet">
      <h2>Tricks notebook</h2>
      <p class="muted">Every new technique you meet, in one line. Read it before every mock.</p>
      <form id="tf" class="row gap"><input id="tt" placeholder="e.g. Counting solutions? Sketch both sides and count crossings." aria-label="New trick"><button class="btn">Add</button></form>
      <ul class="tricks">${st.tricks.slice().reverse().map((t) => `<li><p>${esc(t.text)}</p><span class="muted small">${esc(t.ref || '')} ${new Date(t.ts).toLocaleDateString('en-GB')}</span></li>`).join('') || '<li class="muted">No tricks yet.</li>'}</ul>
    </section>`);
  const draw = () => {
    const f = $('#filt', el).value; const hide = $('#hideFixed', el).checked;
    const items = s().log.map((l, k) => ({ ...l, k })).filter((l) => (!f || l.tag === f) && (!hide || !l.fixed)).reverse();
    $('#ll', el).innerHTML = items.length ? items.map((l) => `
      <li class="${l.fixed ? 'fixed' : ''}"><label class="chk"><input type="checkbox" data-k="${l.k}" ${l.fixed ? 'checked' : ''}> <strong>${esc(l.ref)}</strong></label>
      <span class="tagpill t-${l.tag}">${esc(l.tag === 'shaky' ? 'Unsure or slow' : tagName(l.tag))}</span>
      ${l.note ? `<p>${esc(l.note)}</p>` : ''}${l.pdf ? `<a class="small" href="${l.pdf}" target="_blank" rel="noopener">Worked answers</a>` : ''}</li>`).join('')
      : '<li class="muted">Nothing here yet. Tag the questions you get wrong after marking a paper.</li>';
    $$('#ll input', el).forEach((c) => c.addEventListener('change', () => { store.update((x) => { x.log[+c.dataset.k].fixed = c.checked; }); markDone('log'); draw(); }));
  };
  $('#filt', el).addEventListener('change', draw); $('#hideFixed', el).addEventListener('change', draw); draw();
  $('#tf', el).addEventListener('submit', (e) => { e.preventDefault(); const v = $('#tt', el).value.trim(); if (!v) return; store.update((x) => x.tricks.push({ ts: Date.now(), text: v, ref: 'Notebook' })); route(); });
}

// ───────────── Progress ─────────────
function chart(hist) {
  const W = 640; const H = 240; const L = 34; const R = 12; const T = 12; const B = 28;
  const n = hist.length; const x = (k) => L + (n === 1 ? (W - L - R) / 2 : (k * (W - L - R)) / (n - 1)); const y = (v) => T + ((9 - v) * (H - T - B)) / 8;
  const grid = [1, 3, 4.5, 5, 7, 9].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="${v === 4.5 || v === 7 ? 'ref' : 'g'}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const pts = hist.map((h, k) => `${x(k)},${y(h.score)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Estimated score after each paper">
    ${grid}<text x="${W - R}" y="${y(4.5) - 5}" text-anchor="end" class="lbl">typical candidate 4.5</text><text x="${W - R}" y="${y(7) - 5}" text-anchor="end" class="lbl">top 10%, 7.0</text>
    <polyline points="${pts}" class="line"/>
    ${hist.map((h, k) => `<circle cx="${x(k)}" cy="${y(h.score)}" r="${h.exact ? 5 : 3.5}" class="${h.exact ? 'full' : 'part'}"><title>${esc(paperById(h.a.paperId).label)} ${h.a.part}: ${h.score.toFixed(1)}</title></circle>`).join('')}
  </svg>`;
}

function progress() {
  const st = s(); const hist = scoreHistory();
  const qCount = Object.values(st.units).reduce((n, u) => n + u.attempts.length, 0);
  const qRight = Object.values(st.units).reduce((n, u) => n + u.attempts.filter((a) => a.correct).length, 0);
  const totalMin = Object.values(st.activity).reduce((a, b) => a + b, 0);
  const days = Array.from({ length: 56 }, (_, k) => addDays(today(), k - 55));
  const est = estimatedScore();
  page(`
    <header><h1>Progress</h1></header>
    <div class="kpis">
      <div><span class="score-num">${est ? est.value.toFixed(1) : '–'}</span><span class="small muted">estimated score</span></div>
      <div><span class="kpi">${hist.length}</span><span class="small muted">papers marked</span></div>
      <div><span class="kpi">${qCount}</span><span class="small muted">questions practised${qCount ? `, ${Math.round((100 * qRight) / qCount)}% right` : ''}</span></div>
      <div><span class="kpi">${(totalMin / 60).toFixed(1)}</span><span class="small muted">hours studied</span></div>
    </div>
    <section class="sheet"><h2>Estimated score after each paper</h2>${hist.length ? chart(hist) + '<p class="muted small">Large dots: full tests. Small dots: single papers (doubled, so less reliable). The real test\'s measurement error is about 0.6 either way, so watch the trend, not one result.</p>' : '<p class="muted">Sit and mark an official paper to start your chart.</p>'}</section>
    <section class="sheet"><h2>Topics</h2><ul class="bars topics">${UNITS.map((u) => { const m = mastery(u.id); return `<li><a href="#/unit/${u.id}">${esc(u.title)}</a><span class="bar lvl${m.level}"><span style="width:${m.pct ?? 0}%"></span></span><span class="small">${m.label}</span></li>`; }).join('')}</ul></section>
    <section class="sheet"><h2>Last eight weeks</h2><div class="heat" role="img" aria-label="Minutes studied per day">${days.map((d) => { const m = st.activity[d] || 0; const lv = m === 0 ? 0 : m < 20 ? 1 : m < 60 ? 2 : m < 120 ? 3 : 4; return `<span class="h${lv}" title="${fmtDate(d)}: ${Math.round(m)} min"></span>`; }).join('')}</div></section>`);
}

// ───────────── Plan ─────────────
function plan() {
  const prof = s().profile; const { D, phases } = timeline(prof); const cur = currentPhase(prof);
  const total = phases.reduce((n, p) => n + p.days, 0) || 1;
  page(`
    <header><h1>Your plan</h1><p class="lede">${D > 0 ? `${D} days to go, about ${prof.hoursPerWeek} hours a week.` : 'Set a future test date to build a plan.'} The plan adapts: you move on from Foundations early once your topics are secure, and stay longer if they aren't.</p></header>
    <div class="phasebar" role="list">${phases.map((p) => `<div role="listitem" class="ph ${p.id} ${p.id === cur ? 'cur' : ''}" style="flex:${p.days / total}"><strong>${PHASES[p.id].name}</strong><span class="small">${fmtDate(p.start)}–${fmtDate(p.end)}</span></div>`).join('')}</div>
    <ol class="phases">${phases.map((p) => `<li class="${p.id === cur ? 'cur' : ''}"><h3>${PHASES[p.id].name}${p.id === cur ? ' <span class="now">now</span>' : ''}</h3><p>${PHASES[p.id].blurb}</p></li>`).join('')}</ol>
    <section class="sheet"><h2>Change your plan</h2><p>Test date ${fmtDate(prof.testDate, { day: 'numeric', month: 'long', year: 'numeric' })}. Target ${esc(prof.target)}. ${prof.hoursPerWeek} hours a week.</p><a class="btn" href="#/welcome">Edit</a></section>`);
}

function strategy() { page(strategyHTML(CONVERSIONS, OFFICIAL_LINKS)); }

// ───────────── Settings ─────────────
function settings() {
  const st = s();
  const el = page(`
    <header><h1>Settings</h1></header>
    <section class="sheet"><h2>Appearance</h2>
      <div class="row gap" role="radiogroup" aria-label="Theme">${[['auto', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<label class="chk"><input type="radio" name="theme" value="${v}" ${st.settings.theme === v ? 'checked' : ''}> ${l}</label>`).join('')}</div></section>
    <section class="sheet"><h2>Your data</h2><p>Progress is stored only in this browser. Export a file to back it up or move it to another device, then import it there.</p>
      <div class="row gap"><button class="btn" id="exp">Export progress</button><label class="btn">Import progress<input type="file" id="imp" accept="application/json" hidden></label><button class="btn no" id="rst">Delete all progress</button></div></section>
    <section class="sheet"><h2>About</h2><p>TMUA Trainer is an independent study tool, not affiliated with UAT-UK, Cambridge University Press & Assessment or Pearson VUE. Past papers, worked answers and answer keys belong to UAT-UK and open from their website. All practice questions and lessons on this site are original.</p></section>`);
  $$('input[name=theme]', el).forEach((r) => r.addEventListener('change', () => { store.update((x) => { x.settings.theme = r.value; }); applyTheme(); }));
  $('#exp', el).addEventListener('click', () => {
    const blob = new Blob([store.export()], { type: 'application/json' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `tmua-progress-${today()}.json`; a.click(); URL.revokeObjectURL(url);
  });
  $('#imp', el).addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { store.import(await f.text()); toast('Progress imported'); applyTheme(); location.hash = '#/'; } catch (err) { toast(err.message || 'Could not read that file'); }
  });
  $('#rst', el).addEventListener('click', async () => { if (await ask('Delete all your progress in this browser? This cannot be undone. Export a backup first if you might want it.', { yes: 'Delete everything', danger: true })) { store.reset(); location.hash = '#/welcome'; } });
}

function applyTheme() {
  const t = s().settings.theme;
  document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
}

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
window.addEventListener('hashchange', route);
applyTheme();
route();
