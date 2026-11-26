import { store, today, addDays, daysBetween, srsDue, srsSchedule, srsEnsure, recordAttempt, streak, logMinutes } from './store.js';
import { UNITS, FACTS, unitById, questionById, factById } from './data/units.js';
import { PAPERS, OFFICIAL_LINKS, paperById, convert, CONVERSIONS } from './data/papers.js';
import { TAGS, TOPIC_WEIGHT, tagOf } from './data/tags.js';
import { topicStatus, estimate, mockHistory, recordOfficial, updateAbility, officialB, ab } from './model.js';
import { todayPlan, project, timeToTarget, availability, budgetFor, taskTitle, taskHref, KIND_LABEL } from './planner.js';
import { freshFor, fromId, GEN_BY_UNIT, generate } from './gen.js';
import { $, $$, esc, math, LETTERS, fmtClock, fmtDate, toast, lozenge, ask, T } from './ui.js';
import { runQuiz } from './quiz.js';
import { strategyHTML } from './strategy.js';

const view = () => document.getElementById('view');
const s = () => store.get();
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const REASONS = [
  ['slip', 'Careless slip'], ['trick', 'Missed the trick'], ['content', "Didn't know the content"],
  ['misread', 'Misread the question'], ['time', 'Ran out of time'], ['logic', 'Logic error'], ['guess', 'Guessed'],
];
const reasonName = (t) => REASONS.find((x) => x[0] === t)?.[1] || (t === 'shaky' ? 'Unsure or slow' : '');

export function markDone(id) {
  store.update((st) => { const t = today(); st.done[t] ||= []; if (!st.done[t].includes(id)) st.done[t].push(id); });
}

// ───────────── Router ─────────────
const routes = [
  [/^#\/?$/, home], [/^#\/welcome$/, welcome], [/^#\/diagnostic$/, diagnostic], [/^#\/checkpoint$/, checkpoint],
  [/^#\/learn$/, learn], [/^#\/unit\/([\w-]+)$/, unit], [/^#\/drill\/([\w-]+)(?:\/(\d+))?$/, drill],
  [/^#\/review$/, review], [/^#\/redo$/, redo], [/^#\/papers$/, papers],
  [/^#\/mock\/([\w-]+)\/(P1|P2|full)\/(timed|untimed)(?:\/h([12]))?$/, mock], [/^#\/result\/(\d+)$/, result],
  [/^#\/tracker$/, tracker], [/^#\/log$/, log], [/^#\/progress$/, progress], [/^#\/plan$/, plan],
  [/^#\/strategy$/, strategy], [/^#\/settings$/, settings],
];

function route() {
  const h = location.hash || '#/';
  if (!s().profile && !/^#\/(welcome|strategy|settings)$/.test(h)) { location.replace('#/welcome'); return; }
  document.body.classList.toggle('exam-mode', h.startsWith('#/mock/'));
  document.getElementById('moreMenu')?.removeAttribute('open');
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      $$('[data-nav] a').forEach((a) => { const href = a.getAttribute('href'); a.classList.toggle('active', href === '#/' ? h === '#/' : h.startsWith(href)); });
      const v = view(); v.innerHTML = ''; window.scrollTo(0, 0);
      fn(...m.slice(1));
      math(v);
      const h1 = v.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
      return;
    }
  }
  location.replace('#/');
}
function page(html, cls = '') { view().innerHTML = `<div class="page ${cls}">${html}</div>`; return view().firstElementChild; }
const weekLabel = (t) => (['lesson', 'drill', 'paper'].includes(t.kind) ? `${KIND_LABEL[t.kind]}: ${taskTitle(t)}` : taskTitle(t));
const meter = (pct, level) => `<span class="meter l${level}" role="img" aria-label="${pct}%"><span style="width:${Math.max(4, pct)}%"></span></span>`;

// ───────────── Onboarding ─────────────
function welcome() {
  const p = s().profile;
  const params = new URLSearchParams(location.search);
  const def = p?.testDate || params.get('date') || addDays(today(), 42);
  const av = s().availability || availability({ profile: { hoursPerWeek: p?.hoursPerWeek || 8 } });
  const el = page(`
    <header class="lead-head"><h1>${p ? 'Your plan settings' : 'Build your plan'}</h1>
    <p class="lede">The plan is rebuilt every day from what you've done, aimed at the date and the time you give it here.</p></header>
    <form class="panel setup" id="setup">
      <label class="field"><span>First name, optional</span><input name="name" autocomplete="given-name" value="${esc(p?.name || '')}"></label>
      <label class="field"><span>Test date</span><input type="date" name="testDate" required min="${today()}" value="${def}"></label>
      <label class="field"><span>Target score</span><select name="target">${['5.0', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'].map((v) => `<option ${v === (p?.target || '7.0') ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <fieldset class="field avail"><legend>Minutes you can study on each day</legend>
        <div class="days">${DAYS.map((d, i) => `<label><span>${d}</span><input type="number" min="0" max="600" step="5" name="d${i}" value="${av[i]}" inputmode="numeric"></label>`).join('')}</div>
        <p class="small muted" id="weekTotal"></p></fieldset>
      <div class="row gap"><button class="btn primary" type="submit">${p ? 'Save and replan' : 'Start with the diagnostic'}</button></div>
    </form>`);
  const f = $('#setup', el);
  const total = () => { const m = DAYS.reduce((t, _, i) => t + (+f['d' + i].value || 0), 0); $('#weekTotal', el).textContent = `${Math.round(m / 6) / 10} hours a week.`; };
  f.addEventListener('input', total); total();
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const days = DAYS.map((_, i) => Math.max(0, +f['d' + i].value || 0));
    store.update((st) => {
      st.profile = { name: f.name.value.trim(), testDate: f.testDate.value, hoursPerWeek: Math.round(days.reduce((a, b) => a + b, 0) / 60), target: f.target.value, created: st.profile?.created || today() };
      st.availability = days; st.plans = {};
    });
    location.hash = p ? '#/' : '#/diagnostic';
  });
}

// ───────────── Today ─────────────
function home() {
  const st = s(); const prof = st.profile;
  const D = daysBetween(today(), prof.testDate);
  const pl = todayPlan(); const done = new Set(st.done[today()] || []);
  const est = estimate(); const proj = project(7); const t2t = timeToTarget();
  const lastActive = Object.keys(st.activity).filter((d) => st.activity[d] >= 1).sort().at(-1);
  const missed = lastActive ? daysBetween(lastActive, today()) - 1 : 0;
  const allDone = pl.tasks.length && pl.tasks.every((t) => done.has(t.id) || t.kind === 'rest');
  const target = parseFloat(prof.target);
  const el = page(`
    <section class="today-hero">
      <div class="count"><span class="display">${D > 0 ? D : D === 0 ? '0' : '–'}</span><span class="count-label">${D > 1 ? 'days to your TMUA' : D === 1 ? 'day to your TMUA' : D === 0 ? 'Test day. Good luck.' : 'Your test date has passed'}</span></div>
      <div class="scores">
        <div><span class="score">${est.value.toFixed(1)}</span><span class="small muted">${est.source === 'blend' ? 'estimate now, from your recent papers and topic model' : 'estimate now, from your topic model'}</span></div>
        <div><span class="score">${proj.projected.toFixed(1)}</span><span class="small muted">projected on test day if you follow the plan</span></div>
      </div>
    </section>
    ${missed >= 2 ? `<p class="notice">You've had ${missed} days off. Nothing is lost: the plan has been rebuilt around the most valuable work now, and the rest moves forward.</p>` : ''}
    ${proj.projected < target - 0.05 ? `<p class="notice">At your current hours the model projects ${proj.projected.toFixed(1)} against your target of ${prof.target}. ${t2t.factor ? `About ${Math.round((t2t.factor - 1) * 100)}% more time a week would close the gap.` : 'Even much more time may not close it fully, so make every session count.'} <a href="#/welcome">Change your hours</a>.</p>` : ''}
    <section class="plan-today">
      <header class="row between"><h1>Today${prof.name ? `, ${esc(prof.name)}` : ''}</h1>
        <div class="time-chips" role="group" aria-label="Minutes available today">${[30, 45, 60, 90, 120, 150].map((m) => `<button class="chip ${pl.budget === m ? 'on' : ''}" data-m="${m}">${m} min</button>`).join('')}<span class="small muted">${pl.budget} min planned</span></div>
      </header>
      <ol class="tasks">${pl.tasks.map((t) => `
        <li class="${done.has(t.id) ? 'done' : ''}">
          <span class="dot" aria-hidden="true"></span>
          <div class="task-body"><span class="kind">${KIND_LABEL[t.kind]}, ${Math.round(t.mins)} min</span><a class="task-title" href="${taskHref(t)}">${esc(taskTitle(t))}</a><p>${esc(t.why)}</p></div>
          ${done.has(t.id) ? '<span class="done-mark">Done</span>' : `<a class="btn small" href="${taskHref(t)}">Start</a>`}
        </li>`).join('') || '<li><div class="task-body"><p>Nothing planned today. Set some minutes above.</p></div></li>'}</ol>
      ${allDone ? '<p class="notice ok">Today\'s plan is done. If you want more, the next best task is below.</p><button class="btn" id="more">Plan one more task</button>' : ''}
    </section>
    <section class="week">
      <h2>The next six days</h2>
      <div class="week-grid">${proj.days.slice(1).map((d) => `<div class="day"><strong>${fmtDate(d.date, { weekday: 'short', day: 'numeric' })}</strong><span class="small muted">${d.budget} min</span><ul>${d.tasks.map((t) => `<li>${esc(weekLabel(t))}</li>`).join('') || '<li class="muted">Rest</li>'}</ul></div>`).join('')}</div>
      <p class="small muted">These days are a forecast. Each morning the plan is rebuilt from what you actually did.</p>
    </section>`, 'today');
  $$('.chip', el).forEach((c) => c.addEventListener('click', () => { store.update((x) => { x.todayMins[today()] = +c.dataset.m; }); route(); }));
  $('#more', el)?.addEventListener('click', () => { store.update((x) => { x.todayMins[today()] = (pl.budget || 0) + 30; }); route(); });
}

// ───────────── Diagnostic & checkpoint ─────────────
function diagnostic() {
  const qs = UNITS.map((u) => ({ ...(u.questions.find((q) => q.diag) || u.questions[0]), unit: u.id }));
  const el = page(`<header class="lead-head"><h1>Diagnostic</h1><p class="lede">One question from each of the 16 topics. Work on paper, no calculator. If you have no idea, say so: a guess hides what you need to learn.</p></header><div id="quiz"></div>`);
  runQuiz($('#quiz', el), qs, {
    mode: 'diagnostic', title: 'Diagnostic',
    onAnswer: (q, correct, secs) => recordAttempt(q.unit, q.id, correct, secs, q.d),
    onFinish: (res) => {
      store.update((st) => { st.diagnostic = { ts: Date.now(), results: Object.fromEntries(res.map((r) => [r.unit, r.correct])) }; st.checkpointTs = today(); });
      markDone('diagnostic');
      const n = res.filter((r) => r.correct).length;
      $('#quiz', el).innerHTML = `<section class="panel"><h2>${n} of ${res.length} right</h2><p>Your plan is now built around these results.</p>
        <ul class="result-list">${res.map((r) => `<li class="${r.correct ? 'ok' : 'no'}"><span class="tick">${r.correct ? 'Right' : 'Wrong'}</span><a href="#/unit/${r.unit}">${esc(unitById(r.unit).title)}</a></li>`).join('')}</ul>
        <a class="btn primary" href="#/">See today's plan</a></section>`;
    },
  });
}

function checkpoint() {
  const st = s();
  const pri = UNITS.map((u) => { const a = ab(st, u.id); const stale = a.last ? daysBetween(a.last, today()) : 30; return { u, score: (TOPIC_WEIGHT[u.id] || 0.02) * (1 + stale / 7) / Math.sqrt(1 + a.n) }; }).sort((a, b) => b.score - a.score).slice(0, 12);
  const qs = pri.map(({ u }, i) => (GEN_BY_UNIT[u.id] ? generate(GEN_BY_UNIT[u.id][i % GEN_BY_UNIT[u.id].length], (Date.now() + i * 101) >>> 0) : { ...u.questions[i % u.questions.length], unit: u.id }));
  const el = page(`<header class="lead-head"><h1>Weekly checkpoint</h1><p class="lede">Twelve fresh questions on the topics the model is least sure about. Answer honestly: the plan re-aims itself from this.</p></header><div id="quiz"></div>`);
  runQuiz($('#quiz', el), qs, {
    mode: 'diagnostic', title: 'Checkpoint',
    onAnswer: (q, correct, secs) => recordAttempt(q.unit, q.id, correct, secs, q.d),
    onFinish: (res) => {
      store.update((x) => { x.checkpointTs = today(); }); markDone('checkpoint');
      const n = res.filter((r) => r.correct).length;
      $('#quiz', el).innerHTML = `<section class="panel"><h2>${n} of ${res.length} right</h2><ul class="result-list">${res.map((r) => `<li class="${r.correct ? 'ok' : 'no'}"><span class="tick">${r.correct ? 'Right' : 'Wrong'}</span><a href="#/unit/${r.unit}">${esc(unitById(r.unit).title)}</a></li>`).join('')}</ul><a class="btn primary" href="#/">Back to today</a></section>`;
    },
  });
}

// ───────────── Learn ─────────────
function learn() {
  const row = (u) => { const t = topicStatus(u.id); return `<a class="unit-row" href="#/unit/${u.id}"><span class="unit-name"><strong>${esc(u.title)}</strong><span class="small muted">${esc(u.short)}</span></span><span class="unit-weight small muted">${Math.round(t.weight * 100)}% of questions</span><span class="unit-state">${meter(t.pct, t.level)}<span class="small">${t.label}</span></span></a>`; };
  page(`
    <header class="lead-head"><h1>Topics</h1><p class="lede">Every topic on the specification, how often it comes up in official papers, and how likely you are to get an exam-level question on it right.</p></header>
    <section class="block"><h2>Paper 1 maths</h2><div class="unit-list">${UNITS.filter((u) => u.paper === 1).map(row).join('')}</div></section>
    <section class="block"><h2>Paper 2 logic and proof</h2><div class="unit-list">${UNITS.filter((u) => u.paper === 2).map(row).join('')}</div></section>`);
}

function unit(id) {
  const u = unitById(id); if (!u) return location.replace('#/learn');
  const t = topicStatus(id);
  const el = page(`
    <nav class="crumbs"><a href="#/learn">Topics</a></nav>
    <header class="unit-head"><div><h1>${esc(u.title)}</h1><p class="muted">Paper ${u.paper}, specification ${esc(u.spec)}. ${Math.round(t.weight * 100)}% of official questions.</p></div>
      <div class="unit-state big">${meter(t.pct, t.level)}<span>${t.label}${t.n ? `, about ${t.pct}% at exam level` : ''}</span></div></header>
    <article class="panel lesson">${T(u.lesson)}</article>
    <div class="row gap sticky-actions"><button class="btn primary" id="go">I've read it: drill this topic</button><a class="btn" href="#/drill/${u.id}/6">Drill without marking the lesson</a></div>`);
  $('#go', el).addEventListener('click', () => { store.update((st) => { (st.units[id] ||= { lessonDone: false, attempts: [] }).lessonDone = true; }); markDone('lesson:' + id); FACTS.filter((f) => f.unit === id).forEach((f) => srsEnsure('f:' + f.id)); location.hash = `#/drill/${id}/8`; });
}

function drill(id, n = 8) {
  const u = unitById(id); if (!u) return location.replace('#/learn');
  n = Math.max(3, Math.min(15, +n || 8));
  const st = s(); const last = new Map(); (st.units[id]?.attempts || []).forEach((a) => last.set(a.qid, a.correct));
  const bank = u.questions.filter((q) => last.get(q.id) !== true).map((q) => ({ ...q, unit: id }));
  const qs = [...bank.slice(0, Math.ceil(n / 2)), ...freshFor(id, n, (Date.now() & 0xffffff) + 17)].slice(0, n);
  const el = page(`<nav class="crumbs"><a href="#/learn">Topics</a><a href="#/unit/${id}">${esc(u.title)}</a></nav><div id="quiz"></div>`);
  runQuiz($('#quiz', el), qs, {
    title: u.title,
    onAnswer: (q, correct, secs) => recordAttempt(id, q.id, correct, secs, q.d),
    onFinish: (res) => {
      markDone('drill:' + id); FACTS.filter((f) => f.unit === id).forEach((f) => srsEnsure('f:' + f.id));
      const k = res.filter((r) => r.correct).length; const t = topicStatus(id);
      $('#quiz', el).innerHTML = `<section class="panel"><h2>${k} of ${res.length} right</h2>
        <p>${esc(u.title)} is now <strong>${t.label.toLowerCase()}</strong>: about ${t.pct}% at exam level. Missed questions come back in review.</p>
        <div class="row gap"><a class="btn primary" href="#/">Back to today</a><a class="btn" href="#/drill/${id}/${n}">Another set</a></div>
        <label class="field wide"><span>Learned a trick? Note it in one line.</span><textarea id="trick" rows="2"></textarea></label><button class="btn small" id="savetrick">Save to notebook</button></section>`;
      $('#savetrick', el).addEventListener('click', () => { const v = $('#trick', el).value.trim(); if (!v) return; store.update((x) => x.tricks.push({ ts: Date.now(), text: v, ref: u.title })); $('#trick', el).value = ''; toast('Saved to your notebook'); });
    },
  });
}

// ───────────── Review ─────────────
function review() {
  const due = srsDue().filter((k) => !k.startsWith('o:'));
  if (!due.length) {
    page(`<header class="lead-head"><h1>Review</h1></header><section class="panel"><h2>Nothing due right now</h2><p>Questions you miss and the key facts of topics you've studied come back here after 1, 3, 7, 14, 30 and 60 days. Each correct recall pushes the next one further out.</p>${srsDue().length ? '<a class="btn primary" href="#/redo">Redo official questions</a>' : '<a class="btn primary" href="#/">Back to today</a>'}</section>`);
    return;
  }
  const qKeys = due.filter((k) => !k.startsWith('f:')).slice(0, 15); const fKeys = due.filter((k) => k.startsWith('f:')).slice(0, 20);
  const el = page(`<header class="lead-head"><h1>Review</h1><p class="lede">${fKeys.length} fact${fKeys.length === 1 ? '' : 's'} and ${qKeys.length} question${qKeys.length === 1 ? '' : 's'} due. Say or write the answer before you reveal it.</p></header><div id="rv"></div>`);
  const box = $('#rv', el); let fi = 0; const t0 = Date.now();
  const finish = () => { markDone('review'); logMinutes((Date.now() - t0) / 60000); box.innerHTML = `<section class="panel"><h2>Review done</h2><a class="btn primary" href="#/">Back to today</a></section>`; };
  const doQuestions = () => {
    const qs = qKeys.map((k) => (k.startsWith('g:') ? fromId(k) : questionById(k.slice(2)))).filter(Boolean);
    if (!qs.length) return finish();
    runQuiz(box, qs, { title: 'Review', onAnswer: (q, c, secs) => { recordAttempt(q.unit, q.id, c, secs, q.d); if (q.gen) srsSchedule(q.id, c); }, onFinish: finish });
  };
  const showFact = () => {
    if (fi >= fKeys.length) return doQuestions();
    const f = factById(fKeys[fi].slice(2)); if (!f) { fi++; return showFact(); }
    box.innerHTML = `<article class="panel flash"><p class="small muted">${fi + 1} of ${fKeys.length}, ${esc(unitById(f.unit)?.title || '')}</p>
      <div class="flash-front">${T(f.front)}</div><div class="flash-back" hidden>${T(f.back)}</div>
      <div class="row gap center" id="rev"><button class="btn primary" id="reveal">Show answer</button></div>
      <div class="row gap center" id="grade" hidden><button class="btn primary" id="got">I knew it</button><button class="btn" id="miss">I didn't</button></div></article>`;
    math(box);
    $('#reveal', box).addEventListener('click', () => { $('.flash-back', box).hidden = false; $('#rev', box).hidden = true; $('#grade', box).hidden = false; $('#got', box).focus(); });
    $('#got', box).addEventListener('click', () => { srsSchedule(fKeys[fi], true); fi++; showFact(); });
    $('#miss', box).addEventListener('click', () => { srsSchedule(fKeys[fi], false); fi++; showFact(); });
  };
  showFact();
}

// Redo official questions you missed, a few days later, without notes.
function redo() {
  const due = srsDue().filter((k) => k.startsWith('o:')).slice(0, 5);
  if (!due.length) { page(`<header class="lead-head"><h1>Redo</h1></header><section class="panel"><h2>Nothing to redo today</h2><p>Official questions you get wrong come back here three days after you mark the paper.</p><a class="btn primary" href="#/">Back to today</a></section>`); return; }
  const el = page(`<header class="lead-head"><h1>Redo official questions</h1><p class="lede">You got these wrong a few days ago. Solve each one cold, then check.</p></header><div id="rd"></div>`);
  const box = $('#rd', el); let i = 0;
  const show = () => {
    if (i >= due.length) { markDone('redo'); box.innerHTML = `<section class="panel"><h2>Done</h2><a class="btn primary" href="#/">Back to today</a></section>`; return; }
    const [, pid, part, qs] = due[i].split(':'); const q = +qs; const P = paperById(pid); const tag = tagOf(pid, part, q);
    const key = (part === 'P1' ? P.a1 : P.a2)[q]; const pdf = (part === 'P1' ? P.p1 : P.p2) + `#page=${tag?.p || 1}&view=FitH`;
    box.innerHTML = `<section class="redo"><div class="redo-paper"><iframe title="${esc(P.label)} ${part} question ${q + 1}" src="${pdf}"></iframe></div>
      <div class="panel redo-side"><p class="small muted">${i + 1} of ${due.length}</p><h2>${esc(P.label)} ${part === 'P1' ? 'Paper 1' : 'Paper 2'}, question ${q + 1}</h2>
        <p class="small muted">${esc(unitById(tag?.u)?.title || '')}. <a href="${pdf}" target="_blank" rel="noopener">Open the paper at this page</a>.</p>
        <div class="lozs big" role="radiogroup" aria-label="Your answer">${LETTERS.map((L) => `<button class="lz" data-l="${L}" role="radio" aria-checked="false" aria-label="${L}">${lozenge(L)}</button>`).join('')}</div>
        <div id="out" aria-live="polite"></div></div></section>`;
    $$('.lz', box).forEach((b) => b.addEventListener('click', () => {
      const ok = b.dataset.l === key;
      $$('.lz', box).forEach((x) => { x.disabled = true; x.querySelector('.loz').classList.toggle('on', x === b); if (x.dataset.l === key) x.classList.add('right'); });
      store.update((st) => { if (tag) updateAbility(st, tag.u, ok, officialB(part, q), 0.5); });
      srsSchedule(due[i], ok);
      $('#out', box).innerHTML = `<p class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Right this time.' : `Still not it: the answer is ${key}. It'll come back again tomorrow.`}</p><div class="row gap"><a class="btn" href="${part === 'P1' ? P.p1w : P.p2w}" target="_blank" rel="noopener">Worked answers</a><button class="btn primary" id="nx">Next</button></div>`;
      $('#nx', box).addEventListener('click', () => { i++; show(); }); $('#nx', box).focus();
    }));
  };
  show();
}

// ───────────── Papers ─────────────
function papers() {
  const st = s();
  const cell = (p, part) => {
    const a = st.attempts.filter((x) => x.paperId === p.id && x.finished && (x.part === part || x.part === 'full')).at(-1);
    const open = st.attempts.find((x) => x.paperId === p.id && !x.finished && x.part === part);
    if (a) return `<a href="#/result/${st.attempts.indexOf(a)}"><strong>${a.raw[part]}</strong> of 20</a>`;
    if (open) return `<a href="#/mock/${p.id}/${part}/${open.mode}">In progress</a>`;
    return '<span class="muted">Not sat</span>';
  };
  const row = (p) => `<tr><th scope="row">${esc(p.label)}</th><td>${cell(p, 'P1')}</td><td>${cell(p, 'P2')}</td>
    <td class="acts"><details class="menu"><summary class="btn small">Sit</summary><div class="menu-pop">
      <a href="#/mock/${p.id}/full/timed">Full test, timed</a><a href="#/mock/${p.id}/P1/timed">Paper 1, timed</a><a href="#/mock/${p.id}/P2/timed">Paper 2, timed</a><a href="#/mock/${p.id}/P1/untimed">Paper 1, untimed</a><a href="#/mock/${p.id}/P2/untimed">Paper 2, untimed</a></div></details></td></tr>`;
  page(`
    <header class="lead-head"><h1>Official papers</h1><p class="lede">Every TMUA paper UAT-UK has published, opened from their website beside an answer sheet, marked here and scored on that year's conversion table. Your plan schedules them for you; this is the full list.</p></header>
    <div class="table-wrap"><table class="papers">
      <thead><tr><th scope="col">Paper</th><th scope="col">Paper 1</th><th scope="col">Paper 2</th><th scope="col"><span class="sr-only">Sit</span></th></tr></thead>
      <tbody><tr class="group"><td colspan="4">For learning, untimed</td></tr>${PAPERS.filter((p) => p.stage === 'learn').map(row).join('')}
      <tr class="group"><td colspan="4">For timed mocks</td></tr>${PAPERS.filter((p) => p.stage === 'exam').map(row).join('')}</tbody></table></div>
    <section class="panel two">
      <div><h2>October 2024 to now</h2><p>Since the TMUA moved on screen in October 2024, UAT-UK hasn't published any sitting's questions, so no paper after 2023 exists publicly. UAT-UK says the specification and question style are unchanged, which is why the 2016–2023 archive is still the real thing.</p></div>
      <div><h2>Practise the real interface</h2><p>UAT-UK's two on-screen practice tests run in the actual Pearson VUE software. The plan sends you to them in your final weeks. They need a desktop computer.</p>
        <div class="row gap"><a class="btn" href="https://www.pearsonvue.com/us/en/redirects/uatuk/tmua-sample1.html" target="_blank" rel="noopener">Specimen test</a><a class="btn" href="https://www.pearsonvue.com/us/en/redirects/uatuk/tmua-sample2.html" target="_blank" rel="noopener">Sample exam</a></div></div>
    </section>
    <p class="small muted">Papers, worked answers and answer keys are © UAT-UK and open from their website. Scores use each year's official conversion table; UAT-UK has published none since 2024, so treat them as estimates.</p>`);
  $$('details.menu').forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('details.menu').forEach((o) => o !== d && (o.open = false)); }));
}

// ───────────── Mock exam ─────────────
const PART_SECS = 75 * 60;
function mock(paperId, part, mode, half) {
  const p = paperById(paperId); if (!p) return location.replace('#/papers');
  half = half ? +half : 0;
  let idx = s().attempts.findIndex((a) => !a.finished && a.paperId === paperId && a.part === part && a.mode === mode);
  if (idx < 0) {
    store.update((x) => x.attempts.push({ paperId, part, mode, ts: Date.now(), finished: false, stage: part === 'full' ? 'P1' : part, answers: { P1: Array(20).fill(null), P2: Array(20).fill(null) }, flags: { P1: [], P2: [] }, elapsed: { P1: 0, P2: 0 }, raw: { P1: 0, P2: 0 }, review: { P1: {}, P2: {} } }));
    idx = s().attempts.length - 1;
  }
  const A = () => s().attempts[idx];
  let started = false; let lastTick = Date.now(); let timer;
  const range = half === 1 ? [0, 10] : half === 2 ? [10, 20] : [0, 20];

  const shell = () => {
    const a = A(); const sp = a.stage; const pdf = sp === 'P1' ? p.p1 : p.p2;
    view().innerHTML = `
      <div class="exam">
        <header class="exam-bar">
          <a class="exam-exit" href="#/">Leave and save</a>
          <div class="exam-title"><strong>${esc(p.label)} ${sp === 'P1' ? 'Paper 1' : 'Paper 2'}</strong><span class="small muted">${mode === 'timed' ? '75 minutes' : 'Untimed'}${a.part === 'full' ? `, part ${sp === 'P1' ? 1 : 2} of 2` : ''}${half ? `, questions ${range[0] + 1}–${range[1]} today` : ''}</span></div>
          <div class="exam-clock" role="timer"><span id="clock">${mode === 'timed' ? fmtClock(PART_SECS - a.elapsed[sp]) : fmtClock(a.elapsed[sp])}</span><span class="small muted">${mode === 'timed' ? 'left' : 'so far'}</span></div>
          ${half === 1 ? '<button class="btn" id="pause">Stop here for today</button>' : ''}
          <button class="btn primary" id="finish">${a.part === 'full' && sp === 'P1' ? 'Finish Paper 1' : 'Finish and mark'}</button>
        </header>
        <div class="exam-tabs" role="tablist"><button role="tab" aria-selected="true" data-pane="paper">Question paper</button><button role="tab" aria-selected="false" data-pane="sheet">Answer sheet <span id="cnt"></span></button></div>
        <div class="exam-body">
          <section class="paper-pane" data-pane="paper"><div class="pdf-tools small"><span class="muted">Official paper from UAT-UK.</span> <a href="${pdf}" target="_blank" rel="noopener">Open in a new tab</a> if it doesn't show here.</div><iframe title="${esc(p.label)} ${sp} question paper" src="${pdf}#view=FitH${half === 2 ? `&page=${TAGS[p.id]?.[sp]?.[10]?.p || 1}` : ''}"></iframe></section>
          <section class="sheet-pane" data-pane="sheet" aria-label="Answer sheet"><div class="answer-sheet">
            <p class="small muted">One answer per question. Wrong answers cost nothing, so never leave one blank. Flag any to come back to.</p>
            <ol class="ans-rows">${Array.from({ length: 20 }, (_, i) => `<li class="ans-row ${i < range[0] || i >= range[1] ? 'out' : ''}" data-q="${i}"><span class="qn">${i + 1}</span><span class="lozs" role="radiogroup" aria-label="Question ${i + 1}">${LETTERS.map((L) => `<button type="button" class="lz" role="radio" aria-checked="false" aria-label="${L}" data-l="${L}">${lozenge(L)}</button>`).join('')}</span><button type="button" class="flag" aria-pressed="false" aria-label="Flag question ${i + 1}">Flag</button></li>`).join('')}</ol>
          </div></section>
        </div>
      </div>`;
    paint();
    $$('.exam-tabs [role=tab]').forEach((t) => t.addEventListener('click', () => { $$('.exam-tabs [role=tab]').forEach((x) => x.setAttribute('aria-selected', x === t)); $('.exam-body').dataset.show = t.dataset.pane; }));
    $('.ans-rows').addEventListener('click', (e) => {
      const r = e.target.closest('.ans-row'); if (!r) return; const q = +r.dataset.q; const stg = A().stage; const lz = e.target.closest('.lz');
      if (lz) store.update((x) => { const ans = x.attempts[idx].answers[stg]; ans[q] = ans[q] === lz.dataset.l ? null : lz.dataset.l; });
      if (e.target.closest('.flag')) store.update((x) => { const f = x.attempts[idx].flags[stg]; const k = f.indexOf(q); k >= 0 ? f.splice(k, 1) : f.push(q); });
      paint();
    });
    $('#finish').addEventListener('click', finishPart);
    $('#pause')?.addEventListener('click', () => { save(); clearInterval(timer); markDone(`paper:${p.id}:${part}:h1`); logMinutes(1); toast('Saved. The plan schedules questions 11–20 next.'); location.hash = '#/'; });
    $('.exam-exit').addEventListener('click', () => { save(); clearInterval(timer); });
    start();
  };
  const paint = () => {
    const a = A(); const sp = a.stage; const ans = a.answers[sp];
    $$('.ans-row').forEach((r) => {
      const q = +r.dataset.q;
      r.querySelectorAll('.lz').forEach((b) => { const on = ans[q] === b.dataset.l; b.setAttribute('aria-checked', on); b.querySelector('.loz').classList.toggle('on', on); });
      const fl = a.flags[sp].includes(q); r.querySelector('.flag').setAttribute('aria-pressed', fl); r.classList.toggle('flagged', fl);
    });
    const c = $('#cnt'); if (c) c.textContent = `${ans.filter(Boolean).length} of 20`;
  };
  const save = () => { const now = Date.now(); const dt = (now - lastTick) / 1000; lastTick = now; if (started) store.update((x) => { const a = x.attempts[idx]; a.elapsed[a.stage] += dt; }); };
  const start = () => {
    started = true; lastTick = Date.now();
    timer = setInterval(() => {
      if (!document.body.contains($('#clock'))) { clearInterval(timer); return; }
      save(); const a = A(); const e = a.elapsed[a.stage];
      if (mode === 'timed') { const left = PART_SECS - e; $('#clock').textContent = fmtClock(left); $('.exam-clock').classList.toggle('low', left <= 300); if (left <= 0) { clearInterval(timer); toast('Time is up.'); finishPart(true); } } else $('#clock').textContent = fmtClock(e);
    }, 1000);
  };
  async function finishPart(forced) {
    const a = A(); const sp = a.stage; const blanks = a.answers[sp].filter((x) => !x).length;
    if (forced !== true && blanks && !(await ask(`${blanks} question${blanks > 1 ? 's are' : ' is'} still blank. Wrong answers cost nothing, so a guess can only help.`, { yes: 'Finish anyway', no: 'Keep going' }))) return;
    save(); clearInterval(timer); logMinutes(a.elapsed[sp] / 60);
    if (a.part === 'full' && sp === 'P1') {
      store.update((x) => { x.attempts[idx].stage = 'P2'; });
      view().innerHTML = `<div class="page"><section class="panel interlude"><h1>Paper 1 done</h1><p>In the real test Paper 2 follows straight on. Its 75 minutes start when you press the button.</p><button class="btn primary" id="go2">Start Paper 2</button></section></div>`;
      $('#go2').addEventListener('click', shell); return;
    }
    store.update((x) => {
      const at = x.attempts[idx];
      for (const pp of at.part === 'full' ? ['P1', 'P2'] : [at.part]) {
        const key = pp === 'P1' ? p.a1 : p.a2;
        at.raw[pp] = at.answers[pp].reduce((n, v, i) => n + (v === key[i] ? 1 : 0), 0);
        recordOfficial(x, p.id, pp, at.answers[pp], key);
        at.answers[pp].forEach((v, q) => { if (v !== key[q]) x.srs[`o:${p.id}:${pp}:${q}`] = { box: 2, due: addDays(today(), 3) }; });
      }
      at.finished = true; at.finishedTs = Date.now();
    });
    const a2 = A();
    [`paper:${p.id}:${a2.part}`, `paper:${p.id}:${a2.part}:h2`, ...(a2.part === 'full' ? [`paper:${p.id}:P1`, `paper:${p.id}:P2`] : [])].forEach(markDone);
    location.hash = `#/result/${idx}`;
  }
  const a = A();
  if (a.finished) { location.replace(`#/result/${idx}`); return; }
  if (a.elapsed[a.stage] === 0) {
    view().innerHTML = `<div class="page"><section class="panel interlude">
      <h1>${esc(p.label)} ${part === 'full' ? 'full test' : part === 'P1' ? 'Paper 1' : 'Paper 2'}</h1>
      <ul class="plain">
        <li>${mode === 'timed' ? `${part === 'full' ? 'Two 75-minute papers back to back' : '75 minutes'}. It's marked automatically when time runs out.` : half ? `Untimed, split over two sittings: questions ${range[0] + 1}–${range[1]} today.` : 'Untimed. The clock counts up so you can see your pace, but nothing stops you.'}</li>
        <li>No calculator. Work on paper beside the screen, as you will on test day.</li>
        <li>Leave the worked answers until you've finished.</li>
      </ul>
      <button class="btn primary" id="begin">Start</button></section></div>`;
    $('#begin').addEventListener('click', shell);
  } else shell();
}

// ───────────── Results ─────────────
function result(i) {
  const a = s().attempts[+i]; if (!a?.finished) return location.replace('#/papers');
  const p = paperById(a.paperId); const full = a.part === 'full';
  const raw = full ? a.raw.P1 + a.raw.P2 : a.raw[a.part]; const score = convert(p.table, full ? raw : raw * 2);
  const parts = full ? ['P1', 'P2'] : [a.part];
  const row = (pp, q) => {
    const key = (pp === 'P1' ? p.a1 : p.a2)[q]; const mine = a.answers[pp][q]; const ok = mine === key; const rv = a.review[pp][q] || {}; const tag = tagOf(p.id, pp, q);
    return `<tr class="${ok ? (rv.shaky ? 'shaky' : 'ok') : 'no'}" data-pp="${pp}" data-q="${q}"><th scope="row">${q + 1}</th><td>${mine || 'Blank'}</td><td>${key}</td><td class="small">${esc(unitById(tag?.u)?.title || '')}</td>
      <td>${ok ? `<label class="chk small"><input type="checkbox" class="shaky" ${rv.shaky ? 'checked' : ''}> Unsure or slow</label>` : `<select class="tag" aria-label="Why was question ${q + 1} wrong?"><option value="">Why?</option>${REASONS.map(([v, l]) => `<option value="${v}" ${rv.tag === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`}</td>
      <td><input class="note" placeholder="${ok ? 'Note' : 'What will you do differently?'}" value="${esc(rv.note || '')}" aria-label="Note for question ${q + 1}"></td></tr>`;
  };
  const el = page(`
    <nav class="crumbs"><a href="#/papers">Papers</a></nav>
    <header class="result-head"><div><h1>${esc(p.label)} ${full ? 'full test' : a.part === 'P1' ? 'Paper 1' : 'Paper 2'}</h1>
      <p class="muted">${parts.map((pp) => `${pp === 'P1' ? 'Paper 1' : 'Paper 2'}: ${a.raw[pp]} of 20 in ${fmtClock(a.elapsed[pp])}`).join('. ')}. ${a.mode === 'timed' ? 'Timed.' : 'Untimed.'}</p></div>
      <div class="result-score"><span class="display">${score.toFixed(1)}</span><span class="small muted">${full ? `${raw} of 40 on the ${p.table} table` : `${raw} of 20, doubled, on the ${p.table} table`}</span></div></header>
    <section class="panel">
      <h2>Mark your paper</h2>
      <p>Pick a reason for every wrong answer and tick "Unsure or slow" on any right answer you weren't sure of. Your topic levels have already been updated, and every wrong question comes back for a cold redo in three days.</p>
      <div class="row gap">${parts.map((pp) => `<a class="btn" href="${pp === 'P1' ? p.p1w : p.p2w}" target="_blank" rel="noopener">${pp === 'P1' ? 'Paper 1' : 'Paper 2'} worked answers</a>`).join('')}<a class="btn" href="#/tracker">Tracker</a></div>
      ${parts.map((pp) => `<h3>${pp === 'P1' ? 'Paper 1' : 'Paper 2'}</h3><div class="table-wrap"><table class="marktab"><thead><tr><th scope="col">Q</th><th scope="col">You</th><th scope="col">Key</th><th scope="col">Topic</th><th scope="col">Status</th><th scope="col">Note</th></tr></thead><tbody>${Array.from({ length: 20 }, (_, q) => row(pp, q)).join('')}</tbody></table></div>`).join('')}
    </section>`);
  const upd = (tr, fn) => {
    const pp = tr.dataset.pp; const q = +tr.dataset.q;
    store.update((x) => {
      const at = x.attempts[+i]; const rv = (at.review[pp][q] ||= {}); fn(rv);
      const ref = `${p.label} ${pp} Q${q + 1}`;
      x.log = x.log.filter((l) => !(l.attempt === +i && l.ref === ref));
      if (rv.tag || rv.shaky) x.log.push({ ts: at.finishedTs || Date.now(), attempt: +i, ref, tag: rv.tag || 'shaky', note: rv.note || '', pdf: pp === 'P1' ? p.p1w : p.p2w, unit: tagOf(p.id, pp, q)?.u });
    });
  };
  $$('.marktab tr[data-q]', el).forEach((tr) => {
    tr.querySelector('.tag')?.addEventListener('change', (e) => upd(tr, (rv) => { rv.tag = e.target.value; }));
    tr.querySelector('.shaky')?.addEventListener('change', (e) => { upd(tr, (rv) => { rv.shaky = e.target.checked; }); tr.className = e.target.checked ? 'shaky' : 'ok'; });
    tr.querySelector('.note').addEventListener('change', (e) => upd(tr, (rv) => { rv.note = e.target.value; }));
  });
}

// ───────────── Tracker ─────────────
function tracker() {
  const st = s(); const rows = [];
  st.attempts.forEach((a, i) => { if (!a.finished) return; const p = paperById(a.paperId); for (const pp of a.part === 'full' ? ['P1', 'P2'] : [a.part]) rows.push({ i, a, p, pp }); });
  const cell = ({ a, p, pp }, q) => {
    const key = (pp === 'P1' ? p.a1 : p.a2)[q]; const mine = a.answers[pp][q]; const rv = a.review[pp][q] || {};
    const cls = mine === key ? (rv.shaky ? 'y' : 'g') : 'r';
    const lbl = rv.tag ? reasonName(rv.tag) : rv.shaky ? 'Unsure or slow' : mine === key ? 'Right' : mine ? 'Wrong' : 'Blank';
    return `<td class="${cls}" title="Q${q + 1}, ${esc(unitById(tagOf(p.id, pp, q)?.u)?.title || '')}: ${esc(lbl)}${rv.note ? '. ' + esc(rv.note) : ''}"><span class="sr-only">${esc(lbl)}</span></td>`;
  };
  const tally = Object.fromEntries(REASONS.map(([t]) => [t, 0])); st.log.forEach((l) => { if (tally[l.tag] != null) tally[l.tag]++; });
  const byTopic = {}; rows.forEach(({ a, p, pp }) => a.answers[pp].forEach((v, q) => { const u = tagOf(p.id, pp, q)?.u; if (!u) return; byTopic[u] ||= [0, 0]; byTopic[u][1]++; if (v === (pp === 'P1' ? p.a1 : p.a2)[q]) byTopic[u][0]++; }));
  const max = Math.max(1, ...Object.values(tally));
  page(`
    <header class="lead-head"><h1>Tracker</h1><p class="lede">One row per paper. Green is right, yellow is right but unsure or slow, orange is wrong or blank.</p></header>
    ${rows.length ? `<div class="table-wrap"><table class="tracker"><thead><tr><th scope="col">Paper</th><th scope="col">Time</th>${Array.from({ length: 20 }, (_, q) => `<th scope="col">${q + 1}</th>`).join('')}<th scope="col">Mark</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row"><a href="#/result/${r.i}">${esc(r.p.label)} ${r.pp}</a></th><td class="time">${fmtClock(r.a.elapsed[r.pp])}</td>${Array.from({ length: 20 }, (_, q) => cell(r, q)).join('')}<td class="num">${r.a.raw[r.pp]}</td></tr>`).join('')}</tbody></table></div>
    <div class="split">
      <section class="panel"><h2>Why marks were lost</h2><ul class="bars">${REASONS.map(([t, l]) => `<li><span>${l}</span><span class="meter l0"><span style="width:${(100 * tally[t]) / max}%"></span></span><span class="num">${tally[t]}</span></li>`).join('')}</ul></section>
      <section class="panel"><h2>Official questions by topic</h2><ul class="bars">${Object.entries(byTopic).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).map(([u, [r, n]]) => `<li><a href="#/unit/${u}">${esc(unitById(u).title)}</a>${meter(Math.round((100 * r) / n), r / n < 0.35 ? 1 : r / n < 0.6 ? 2 : r / n < 0.8 ? 3 : 4)}<span class="num">${r} of ${n}</span></li>`).join('')}</ul></section>
    </div>`
    : '<section class="panel"><h2>No papers sat yet</h2><p>Every official paper you mark appears here as a row of coloured cells.</p><a class="btn primary" href="#/papers">Papers</a></section>'}`);
}

// ───────────── Mistakes and tricks ─────────────
function log() {
  const st = s();
  const el = page(`
    <header class="lead-head"><h1>Mistakes and tricks</h1><p class="lede">Every tagged mistake from your papers, and every technique worth keeping. Read the notebook before each mock.</p></header>
    <div class="split">
      <section class="panel"><h2>Mistake log</h2>
        <div class="row gap"><label class="small">Show <select id="filt"><option value="">all reasons</option>${REASONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}<option value="shaky">Unsure or slow</option></select></label><label class="chk small"><input type="checkbox" id="hideFixed" checked> Hide re-solved</label></div>
        <ul class="loglist" id="ll"></ul></section>
      <section class="panel"><h2>Tricks notebook</h2>
        <form id="tf" class="row gap"><input id="tt" placeholder="Counting solutions? Sketch both sides." aria-label="New trick"><button class="btn small">Add</button></form>
        <ul class="tricks">${st.tricks.slice().reverse().map((t) => `<li><p>${esc(t.text)}</p><span class="small muted">${esc(t.ref || '')}, ${new Date(t.ts).toLocaleDateString('en-GB')}</span></li>`).join('') || '<li class="muted">No tricks yet.</li>'}</ul></section>
    </div>`);
  const draw = () => {
    const f = $('#filt', el).value; const hide = $('#hideFixed', el).checked;
    const items = s().log.map((l, k) => ({ ...l, k })).filter((l) => (!f || l.tag === f) && (!hide || !l.fixed)).reverse();
    $('#ll', el).innerHTML = items.length ? items.map((l) => `<li class="${l.fixed ? 'fixed' : ''}"><label class="chk"><input type="checkbox" data-k="${l.k}" ${l.fixed ? 'checked' : ''}> <strong>${esc(l.ref)}</strong></label><span class="pill">${esc(reasonName(l.tag))}</span>${l.unit ? `<a class="small" href="#/unit/${l.unit}">${esc(unitById(l.unit)?.title || '')}</a>` : ''}${l.note ? `<p>${esc(l.note)}</p>` : ''}${l.pdf ? `<a class="small" href="${l.pdf}" target="_blank" rel="noopener">Worked answers</a>` : ''}</li>`).join('') : '<li class="muted">Nothing here yet. Tag wrong answers after marking a paper.</li>';
    $$('#ll input', el).forEach((c) => c.addEventListener('change', () => { store.update((x) => { x.log[+c.dataset.k].fixed = c.checked; }); draw(); }));
  };
  $('#filt', el).addEventListener('change', draw); $('#hideFixed', el).addEventListener('change', draw); draw();
  $('#tf', el).addEventListener('submit', (e) => { e.preventDefault(); const v = $('#tt', el).value.trim(); if (!v) return; store.update((x) => x.tricks.push({ ts: Date.now(), text: v, ref: 'Notebook' })); route(); });
}

// ───────────── Progress ─────────────
function chart(hist) {
  const W = 680; const H = 260; const L = 34; const R = 12; const T = 14; const B = 26; const n = hist.length;
  const x = (k) => L + (n === 1 ? (W - L - R) / 2 : (k * (W - L - R)) / (n - 1)); const y = (v) => T + ((9 - v) * (H - T - B)) / 8;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Score after each paper">
    ${[1, 3, 5, 7, 9].map((v) => `<text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    <rect x="${L}" y="${y(9)}" width="${W - L - R}" height="${y(7) - y(9)}" class="band"/><text x="${W - R - 6}" y="${y(7) - 8}" text-anchor="end" class="lbl">top 10% of candidates</text>
    <polyline points="${hist.map((h, k) => `${x(k)},${y(h.score)}`).join(' ')}" class="line"/>
    ${hist.map((h, k) => `<circle cx="${x(k)}" cy="${y(h.score)}" r="${h.exact ? 6 : 4}" class="${h.exact ? 'full' : 'part'}"><title>${esc(paperById(h.a.paperId).label)} ${h.a.part}: ${h.score.toFixed(1)}</title></circle>`).join('')}</svg>`;
}

function progress() {
  const st = s(); const hist = mockHistory(); const est = estimate(); const pr = project(0);
  const qCount = Object.values(st.units).reduce((n, u) => n + u.attempts.length, 0);
  const totalMin = Object.values(st.activity).reduce((a, b) => a + b, 0);
  const days = Array.from({ length: 56 }, (_, k) => addDays(today(), k - 55));
  page(`
    <header class="lead-head"><h1>Progress</h1></header>
    <div class="kpis">
      <div><span class="display">${est.value.toFixed(1)}</span><span class="small muted">estimate now</span></div>
      <div><span class="display">${pr.projected.toFixed(1)}</span><span class="small muted">projected on test day</span></div>
      <div><span class="kpi">${hist.length}</span><span class="small muted">papers marked</span></div>
      <div><span class="kpi">${qCount}</span><span class="small muted">questions practised</span></div>
      <div><span class="kpi">${(totalMin / 60).toFixed(1)}</span><span class="small muted">hours studied, ${streak()} day streak</span></div>
    </div>
    <section class="panel"><h2>Score after each official paper</h2>${hist.length ? chart(hist) + '<p class="small muted">Large points are full tests; small points are single papers, doubled. UAT-UK puts the test\'s own measurement error at about 0.6, so read the trend, not one point.</p>' : '<p class="muted">Your first marked paper starts this chart.</p>'}</section>
    <section class="panel"><h2>Topics, weighted by how often they're tested</h2><ul class="bars topics">${UNITS.slice().sort((a, b) => (TOPIC_WEIGHT[b.id] || 0) - (TOPIC_WEIGHT[a.id] || 0)).map((u) => { const t = topicStatus(u.id); return `<li><a href="#/unit/${u.id}">${esc(u.title)}</a>${meter(t.pct, t.level)}<span class="small">${t.label}</span></li>`; }).join('')}</ul></section>
    <section class="panel"><h2>Last eight weeks</h2><div class="heat" role="img" aria-label="Minutes studied each day">${days.map((d) => { const m = st.activity[d] || 0; const lv = m === 0 ? 0 : m < 20 ? 1 : m < 60 ? 2 : m < 120 ? 3 : 4; return `<span class="h${lv}" title="${fmtDate(d)}: ${Math.round(m)} min"></span>`; }).join('')}</div></section>`);
}

// ───────────── Plan ─────────────
function plan() {
  const prof = s().profile; const pr = project(14); const t2t = timeToTarget(); const av = availability();
  page(`
    <header class="lead-head"><h1>Your plan</h1><p class="lede">Rebuilt every day from your results. Each task is chosen for the most marks it can add per minute, so a missed day only moves work along; nothing is skipped.</p></header>
    <div class="kpis">
      <div><span class="display">${pr.projected.toFixed(1)}</span><span class="small muted">projected on ${fmtDate(prof.testDate, { day: 'numeric', month: 'long' })}</span></div>
      <div><span class="kpi">${prof.target}</span><span class="small muted">your target</span></div>
      <div><span class="kpi">${Math.round(av.reduce((a, b) => a + b, 0) / 6) / 10}</span><span class="small muted">hours a week</span></div>
      <div><span class="kpi">${pr.papersUsed} of ${PAPERS.length * 2}</span><span class="small muted">official paper parts you'll have sat</span></div>
    </div>
    ${pr.projected < parseFloat(prof.target) - 0.05 ? `<p class="notice">${t2t.factor ? `The model needs about ${Math.round((t2t.factor - 1) * 100)}% more weekly time to reach ${prof.target}.` : `Reaching ${prof.target} looks out of reach on this timeline, even with far more time; the plan will still get you as high as it can.`}</p>` : ''}
    <section class="panel"><h2>The next two weeks</h2><ol class="fortnight">${pr.days.map((d) => `<li><div class="fd"><strong>${fmtDate(d.date, { weekday: 'long', day: 'numeric', month: 'short' })}</strong><span class="small muted">${d.budget} min</span></div><ul>${d.tasks.map((t) => `<li>${esc(weekLabel(t))} <span class="muted small">${Math.round(t.mins)} min</span></li>`).join('') || '<li class="muted">Rest</li>'}</ul></li>`).join('')}</ol></section>
    <section class="panel"><h2>How the plan decides</h2><ul class="plain">
      <li>Every answer you give updates a level for each of the 16 topics. Official papers count too: each question is tagged to its topic.</li>
      <li>A topic's value is how often it's tested times how much one more session would raise your chance of getting it right. Weak, frequently tested topics come first; topics you haven't touched lately slowly drift down and come back.</li>
      <li>Reviews come first each day, then redos of official questions you missed, then the best lessons, drills and papers that fit your time.</li>
      <li>Official papers are rationed so they last to test day. Older ones are for learning, untimed; 2020–2023 are for timed mocks once you're ready or the date is close.</li>
      <li>A weekly checkpoint re-measures the topics the model is least sure of.</li>
    </ul><p class="small muted">The projection is a model, not a promise: it assumes you do the plan and learn at a typical rate. Your real papers correct it as you go.</p></section>
    <a class="btn" href="#/welcome">Change date, target or hours</a>`);
}

function strategy() { page(strategyHTML(CONVERSIONS, OFFICIAL_LINKS)); }

// ───────────── Settings ─────────────
function settings() {
  const st = s();
  const el = page(`
    <header class="lead-head"><h1>Settings</h1></header>
    <section class="panel"><h2>Plan</h2><p>Test date, target and the minutes you have each day.</p><a class="btn" href="#/welcome">Edit plan settings</a></section>
    <section class="panel"><h2>Appearance</h2><div class="row gap" role="radiogroup" aria-label="Theme">${[['dark', 'Graphite'], ['light', 'Light'], ['auto', 'Match my device']].map(([v, l]) => `<label class="chk"><input type="radio" name="theme" value="${v}" ${st.settings.theme === v ? 'checked' : ''}> ${l}</label>`).join('')}</div></section>
    <section class="panel"><h2>Your data</h2><p>Everything is stored in this browser only. Export a file to back it up or move it to another device.</p>
      <div class="row gap"><button class="btn" id="exp">Export progress</button><label class="btn">Import progress<input type="file" id="imp" accept="application/json" hidden></label><button class="btn danger" id="rst">Delete all progress</button></div></section>
    <section class="panel"><h2>About</h2><p>An independent study tool, not affiliated with UAT-UK, Cambridge University Press & Assessment or Pearson VUE. Official papers, worked answers and keys belong to UAT-UK and open from their website. Lessons and practice questions here are original.</p></section>`);
  $$('input[name=theme]', el).forEach((r) => r.addEventListener('change', () => { store.update((x) => { x.settings.theme = r.value; }); applyTheme(); }));
  $('#exp', el).addEventListener('click', () => { const url = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = `tmua-progress-${today()}.json`; a.click(); URL.revokeObjectURL(url); });
  $('#imp', el).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { store.import(await f.text()); toast('Progress imported'); applyTheme(); location.hash = '#/'; } catch (err) { toast(err.message || 'That file could not be read'); } });
  $('#rst', el).addEventListener('click', async () => { if (await ask('Delete all progress in this browser? This cannot be undone.', { yes: 'Delete everything', danger: true })) { store.reset(); location.hash = '#/welcome'; } });
}

function applyTheme() {
  const t = s().settings.theme || 'dark';
  document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t;
}

matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);
window.addEventListener('hashchange', route);
applyTheme();
route();
