import { store, today, daysBetween, addDays, srsDue, mastery } from './store.js';
import { UNITS } from './data/units.js';
import { PAPERS, convert, paperById } from './data/papers.js';

export const PHASES = {
  found: { name: 'Foundations', blurb: 'Learn every topic and the Paper 2 logic. Practise each unit untimed until it is secure.' },
  papers: { name: 'Past papers, untimed', blurb: 'Work through the older official papers slowly. Log every mistake and every new trick.' },
  timed: { name: 'Timed mocks', blurb: 'Sit the 2020–2023 papers under real timing, then the Pearson VUE practice tests in the real interface.' },
  sharpen: { name: 'Sharpen', blurb: 'Light timed practice, review your mistake log, rest the day before.' },
};

export function timeline(profile) {
  const t = today();
  const D = Math.max(0, daysBetween(t, profile.testDate));
  // Proportions adapt to how much time is left.
  let f; let p; let tm; let sh;
  if (D >= 70) { f = 0.45; p = 0.25; tm = 0.2; sh = 0.1; }
  else if (D >= 35) { f = 0.35; p = 0.25; tm = 0.28; sh = 0.12; }
  else if (D >= 14) { f = 0.25; p = 0.25; tm = 0.33; sh = 0.17; }
  else { f = 0.15; p = 0.2; tm = 0.4; sh = 0.25; }
  const seg = [['found', f], ['papers', p], ['timed', tm], ['sharpen', sh]];
  let cursor = 0; const out = [];
  for (const [id, frac] of seg) {
    const len = Math.max(1, Math.round(D * frac));
    out.push({ id, start: addDays(t, cursor), end: addDays(t, Math.min(D, cursor + len) - 1), days: len });
    cursor += len;
  }
  return { D, phases: out };
}

// Phase is driven by progress, not only by the calendar: you can't be "done" with foundations if units are weak.
export function currentPhase(profile) {
  const { D, phases } = timeline(profile);
  const s = store.get();
  const secure = UNITS.filter((u) => mastery(u.id).level >= 2).length;
  const learnAttempts = s.attempts.filter((a) => paperById(a.paperId)?.stage === 'learn').length;
  if (D <= Math.max(3, Math.round(D * 0.15)) || D <= 7) return 'sharpen';
  const calendarPhase = phases.find((ph) => today() >= ph.start && today() <= ph.end)?.id || 'found';
  if (calendarPhase === 'found' && secure >= UNITS.length) return 'papers';
  if (calendarPhase === 'papers' && learnAttempts >= 10) return 'timed';
  return calendarPhase;
}

export function weakestUnits() {
  const s = store.get();
  return [...UNITS].sort((a, b) => {
    const ma = mastery(a.id); const mb = mastery(b.id);
    if (ma.level !== mb.level) return ma.level - mb.level;
    const da = s.diagnostic?.results?.[a.id] ? 1 : 0; const db = s.diagnostic?.results?.[b.id] ? 1 : 0;
    if (da !== db) return da - db;
    return UNITS.indexOf(a) - UNITS.indexOf(b);
  });
}

export function nextPaper(stage) {
  const s = store.get();
  for (const p of PAPERS.filter((x) => x.stage === stage)) {
    for (const part of ['P1', 'P2']) {
      const done = s.attempts.some((a) => a.paperId === p.id && (a.part === part || a.part === 'full'));
      if (!done) return { paper: p, part };
    }
  }
  return null;
}

export function todaysTasks() {
  const s = store.get();
  const prof = s.profile; if (!prof) return [];
  const doneToday = new Set(s.done[today()] || []);
  const minsPerDay = Math.round((prof.hoursPerWeek * 60) / 6);
  const phase = currentPhase(prof);
  const tasks = [];
  const add = (t) => tasks.push({ ...t, done: doneToday.has(t.id) });

  if (!s.diagnostic) add({ id: 'diagnostic', title: 'Take the diagnostic', detail: '16 questions, one per topic, untimed. It decides where your plan starts.', mins: 25, href: '#/diagnostic' });

  const due = srsDue().length;
  if (due || doneToday.has('review')) add({ id: 'review', title: due ? `Review ${due} due card${due === 1 ? '' : 's'}` : 'Review done', detail: 'Retrieval practice on questions you missed and facts you need instantly.', mins: Math.min(20, Math.max(5, due * 1.5)), href: '#/review' });

  const { D } = timeline(prof);
  if (D === 1) {
    add({ id: 'rest', title: 'Rest and prepare', detail: 'No new papers. Skim your tricks notebook, check your test-centre route and ID, and sleep well.', mins: 20, href: '#/strategy' });
    return tasks;
  }

  if (phase === 'found') {
    const [u1, u2] = weakestUnits();
    add({ id: 'unit:' + u1.id, title: `Learn ${u1.title.toLowerCase()}`, detail: 'Read the lesson, then do the practice set untimed. Stare at a hard one before you look at the solution.', mins: 45, href: `#/unit/${u1.id}` });
    if (minsPerDay >= 90) add({ id: 'unit:' + u2.id, title: `Learn ${u2.title.toLowerCase()}`, detail: 'Second unit today. Mix a Paper 1 and a Paper 2 topic to keep practice interleaved.', mins: 45, href: `#/unit/${u2.id}` });
  }
  if (phase === 'papers' || (phase === 'found' && minsPerDay >= 150)) {
    const n = nextPaper('learn') || nextPaper('exam');
    if (n) add({ id: `paper:${n.paper.id}:${n.part}`, title: `${n.paper.label} ${n.part === 'P1' ? 'Paper 1' : 'Paper 2'}, untimed`, detail: 'Take as long as you need. Then mark it here and tag every mistake.', mins: 90, href: `#/mock/${n.paper.id}/${n.part}/untimed` });
    if (phase === 'papers') {
      add({ id: 'mixed', title: 'Mixed practice set', detail: 'Ten questions from your weakest topics, shuffled together.', mins: 25, href: '#/mixed' });
      const [w] = weakestUnits();
      if (mastery(w.id).level < 3) add({ id: 'unit:' + w.id, title: `Top up ${w.title.toLowerCase()}`, detail: 'Your weakest unit right now.', mins: 30, href: `#/unit/${w.id}` });
    }
  }
  if (phase === 'timed' || phase === 'sharpen') {
    const n = nextPaper('exam') || nextPaper('learn');
    if (n) {
      const full = minsPerDay >= 150;
      add({ id: full ? `paper:${n.paper.id}:full` : `paper:${n.paper.id}:${n.part}`, title: full ? `${n.paper.label} full mock, timed` : `${n.paper.label} ${n.part === 'P1' ? 'Paper 1' : 'Paper 2'}, timed`, detail: full ? 'Two 75-minute papers back to back, like the real test.' : '75 minutes. Work on paper beside the screen, like the real test.', mins: full ? 150 : 75, href: full ? `#/mock/${n.paper.id}/full/timed` : `#/mock/${n.paper.id}/${n.part}/timed` });
    } else {
      add({ id: 'pvue', title: 'Sit a Pearson VUE practice test', detail: 'You have used every official paper here. Do the official practice tests in the real interface, then redo papers you scored worst on.', mins: 150, href: '#/papers' });
    }
    add({ id: 'log', title: 'Go through your mistake log', detail: 'Re-solve three logged mistakes without looking at your notes.', mins: 20, href: '#/log' });
  }
  return tasks;
}

export function markDone(id) {
  store.update((s) => { const t = today(); s.done[t] ||= []; if (!s.done[t].includes(id)) s.done[t].push(id); });
}

// ── Scores ──
export function attemptScore(a) {
  const p = paperById(a.paperId);
  if (!p) return null;
  if (a.part === 'full') return { score: convert(p.table, a.raw.P1 + a.raw.P2), exact: true, raw: a.raw.P1 + a.raw.P2 };
  const r = a.raw[a.part];
  return { score: convert(p.table, r * 2), exact: false, raw: r };
}

export function scoreHistory() {
  return store.get().attempts.filter((a) => a.finished).map((a) => ({ ts: a.ts, ...attemptScore(a), a })).filter((x) => x.score != null);
}

export function estimatedScore() {
  const h = scoreHistory();
  if (!h.length) return null;
  const recent = h.slice(-3);
  // Full mocks count double.
  let w = 0; let sum = 0;
  for (const x of recent) { const wt = x.exact ? 2 : 1; w += wt; sum += x.score * wt; }
  return { value: Math.round((sum / w) * 10) / 10, n: recent.length };
}
