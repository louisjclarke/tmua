// The planner. Every day it rebuilds the plan from what you actually did, so a missed day never
// loses content: the work is re-ranked and the most valuable tasks move forward.
//
// Each candidate task is scored by expected raw marks gained per minute, using the learner model
// (topic abilities × how often each topic appears in official papers). Today's minutes are packed
// greedily with the best tasks, under a few teaching rules: review first, at most one paper a day,
// mix topics, lessons before drills on weak topics. The same planner run forward day by day gives the
// week ahead and a projected test-day score.
import { store, today, addDays, daysBetween, srsDue } from './store.js';
import { UNITS, unitById } from './data/units.js';
import { PAPERS } from './data/papers.js';
import { TOPIC_WEIGHT } from './data/tags.js';
import { p, ab, thEff, modelRaw, EXAM_B } from './model.js';
import { convert } from './data/papers.js';

const WEEK_SHARE = [0.14, 0.14, 0.14, 0.14, 0.14, 0.2, 0.1]; // Mon..Sun

export function availability(s = store.get()) {
  if (s.availability) return s.availability;
  const H = s.profile?.hoursPerWeek || 8;
  return WEEK_SHARE.map((f) => Math.round((H * 60 * f) / 5) * 5);
}
const weekday = (iso) => (new Date(iso + 'T12:00:00').getDay() + 6) % 7;
export function budgetFor(date, s = store.get()) {
  return s.todayMins?.[date] ?? availability(s)[weekday(date)];
}

// ── Simulation state ──
function snapshot(s) {
  const done = new Set();
  for (const a of s.attempts) if (a.finished) { if (a.part === 'full') { done.add(a.paperId + ':P1'); done.add(a.paperId + ':P2'); } else done.add(a.paperId + ':' + a.part); }
  const ability = {}; for (const u of UNITS) ability[u.id] = { ...ab(s, u.id) };
  const lessons = new Set(UNITS.filter((u) => s.units[u.id]?.lessonDone).map((u) => u.id));
  const due = srsDue().length;
  const officialDue = srsDue().filter((k) => k.startsWith('o:')).length;
  const half = {};
  for (const a of s.attempts) if (!a.finished && a.mode === 'untimed' && a.part !== 'full' && a.answers[a.part].slice(0, 10).filter(Boolean).length >= 8) half[a.paperId + ':' + a.part] = true;
  return { half, ability, lessons, papers: done, papersCount: done.size, due: due - officialDue, officialDue, lastCheck: s.checkpointTs || (s.diagnostic ? new Date(s.diagnostic.ts).toISOString().slice(0, 10) : null), diag: !!s.diagnostic, recent: {} };
}

const readiness = (sim, date) => UNITS.reduce((t, u) => t + (TOPIC_WEIGHT[u.id] || 0) * p(thEff(sim.ability[u.id], date)), 0);
const learnRateOf = (a) => 0.34 / Math.sqrt(1 + a.n / 24);
const dRaw = (u, th0, dth) => 40 * (TOPIC_WEIGHT[u] || 0.02) * (p(th0 + dth) - p(th0));

function nextPaper(sim, stage) {
  for (const pp of PAPERS.filter((x) => x.stage === stage)) for (const part of ['P1', 'P2']) if (!sim.papers.has(pp.id + ':' + part)) return { paper: pp, part, both: !sim.papers.has(pp.id + ':P1') && !sim.papers.has(pp.id + ':P2') };
  return null;
}

function candidates(sim, date, D, budget) {
  const out = []; const R = readiness(sim, date);
  const partsLeft = PAPERS.length * 2 - sim.papers.size;
  for (const u of UNITS) {
    const a = sim.ability[u.id]; const th = thEff(a, date); const pe = p(th);
    const spaced = sim.recent[u.id] && daysBetween(sim.recent[u.id], date) < 2 ? 0.45 : 1;
    if (!sim.lessons.has(u.id) && pe < 0.55) {
      out.push({ kind: 'lesson', unit: u.id, mins: 15, value: dRaw(u.id, th, 0.35) * spaced + 0.05, why: `${u.title} is ${Math.round((TOPIC_WEIGHT[u.id] || 0) * 100)}% of exam questions and you haven't covered the lesson yet.` });
    }
    if (pe < 0.93) {
      const learnRate = learnRateOf(a); // early practice moves fastest; returns diminish
      const v = dRaw(u.id, th, learnRate) * spaced * (sim.lessons.has(u.id) || pe >= 0.5 ? 1 : 0.55);
      out.push({ kind: 'drill', unit: u.id, mins: 24, flex: true, value: v,
        why: `${u.title}: you get about ${Math.round(pe * 100)}% of exam-level questions right, and it's ${Math.round((TOPIC_WEIGHT[u.id] || 0) * 100)}% of the test. That's one of the biggest gains available per minute.` });
    }
  }
  // Papers: rationed so they last until test day, unlocked by readiness or by the calendar.
  const learnOK = sim.diag && (R >= 0.4 || D <= 35); const examOK = sim.diag && (R >= 0.52 || D <= 21);
  let next = null; let mode = 'untimed';
  const nl = nextPaper(sim, 'learn'); const ne = nextPaper(sim, 'exam');
  if (examOK && ne && (D <= 21 || !nl)) { next = ne; mode = 'timed'; } else if (learnOK && nl) { next = nl; } else if (examOK && ne) { next = ne; mode = 'timed'; }
  if (next && D > 1) {
    const rate = partsLeft / Math.max(1, D - 2);
    const technique = 1.6 * Math.pow(0.92, sim.papersCount);
    const breadth = UNITS.reduce((t, u) => t + dRaw(u.id, thEff(sim.ability[u.id], date), 0.05), 0);
    const urgency = 1.8 * Math.min(rate, 2);
    const full = mode === 'timed' && next.both && budget >= 150;
    const k = next.paper.id + ':' + next.part;
    const halfNo = mode === 'untimed' ? (sim.half[k] ? 2 : budget < 85 ? 1 : 0) : 0;
    const mins = full ? 150 : mode === 'timed' ? 75 : halfNo ? 48 : 95;
    const value = (technique + breadth + urgency) * (full ? 2 : 1) * (halfNo ? 0.5 : 1);
    out.push({ kind: 'paper', paper: next.paper.id, part: full ? 'full' : next.part, mode, mins, value, half: halfNo || undefined,
      why: mode === 'timed' ? `Timed practice on a recent official paper. ${partsLeft} paper parts left and ${D} days to go, so they need to be spread out from now.` : `An older official paper, untimed, to learn how real TMUA questions are built. Tag every mistake when you mark it.` });
  }
  if (sim.diag && D > 5 && (!sim.lastCheck || daysBetween(sim.lastCheck, date) >= 7)) {
    out.push({ kind: 'checkpoint', mins: 20, value: 0.45, why: 'Weekly checkpoint: twelve fresh questions across every topic so the plan re-measures where you are, not where you were.' });
  }
  return out;
}

function apply(sim, t, date) {
  if (t.kind === 'lesson') { sim.lessons.add(t.unit); sim.ability[t.unit].th += 0.35; }
  if (t.kind === 'drill') { const a = sim.ability[t.unit]; const q = Math.round(t.mins / 3); a.th = thEff(a, date) + learnRateOf(a) * (t.mins / 24); a.n += q; a.last = date; sim.recent[t.unit] = date; sim.due += Math.round(q * 0.3); }
  if (t.kind === 'paper' && t.half === 1) { sim.half[t.paper + ':' + t.part] = true; return; }
  if (t.kind === 'paper') { (t.part === 'full' ? ['P1', 'P2'] : [t.part]).forEach((pt) => sim.papers.add(t.paper + ':' + pt)); sim.papersCount += t.part === 'full' ? 2 : 1; for (const u of UNITS) sim.ability[u.id].th += 0.04; sim.officialDue += 6; }
  if (t.kind === 'checkpoint' || t.kind === 'diagnostic') { sim.lastCheck = date; sim.diag = true; }
  if (t.kind === 'review') { sim.due = Math.max(0, sim.due - t.count); }
  if (t.kind === 'redo') { sim.officialDue = Math.max(0, sim.officialDue - t.count); }
}

export function planDay(sim, date, testDate, budget) {
  const D = daysBetween(date, testDate);
  const tasks = []; let left = budget;
  const push = (t) => { tasks.push(t); left -= t.mins; apply(sim, t, date); };
  if (D < 0 || budget <= 0) return tasks;
  if (!sim.diag) { push({ kind: 'diagnostic', mins: 25, value: 9, why: 'Sixteen questions, one per topic. It sets your starting point, and the rest of today\'s plan is built from the result.' }); return tasks; }
  if (sim.due > 0 && left > 0) { const n = Math.min(sim.due, 20); push({ kind: 'review', count: n, mins: Math.max(5, Math.min(25, Math.round(n * 1.2))), why: 'Questions you missed and facts you need instantly, due today on their spacing schedule. Retrieval now stops them being forgotten.' }); }
  if (D <= 1) { if (left > 0) tasks.push({ kind: 'rest', mins: 15, why: 'Day before the test: no new papers. Read your tricks notebook, check your route and ID, sleep well.' }); return tasks; }
  if (sim.officialDue > 0 && left >= 10) { const n = Math.min(sim.officialDue, 5); push({ kind: 'redo', count: n, mins: n * 4, why: 'Official questions you got wrong a few days ago. Re-solving them cold is how a mistake turns into a technique.' }); }
  let papers = 0; let drills = 0; let lessons = 0; let lastPaperType = null;
  // People with little time a day still need full papers: they go on the week's longest day.
  const av = availability(); const bigDay = Math.max(...av) < 85 && weekday(date) === av.indexOf(Math.max(...av));
  for (let guard = 0; guard < 8 && left >= 10; guard++) {
    const cands = candidates(sim, date, D, left).filter((c) => {
      if (c.kind === 'paper') return papers === 0 && (c.mins <= left + 10 || (bigDay && left >= 30 && c.mode !== 'full'));
      if (c.kind === 'drill') return drills < 3 && !tasks.some((t) => t.unit === c.unit && t.kind === 'drill');
      if (c.kind === 'lesson') return lessons < 2;
      if (c.kind === 'checkpoint') return !tasks.some((t) => t.kind === 'checkpoint');
      return true;
    }).map((c) => {
      // Interleave: a second drill on the same paper's topics is worth a little less.
      if (c.kind === 'drill' && lastPaperType && unitById(c.unit).paper === lastPaperType) c.value *= 0.85;
      return { ...c, rate: c.value / c.mins };
    }).sort((a, b) => b.rate - a.rate);
    const best = cands[0]; if (!best) break;
    if (best.flex) best.mins = Math.max(12, Math.min(30, left));
    if (best.mins > left + 10 && !(best.kind === 'paper' && bigDay)) break;
    if (best.kind === 'paper' && best.mins > left + 10) best.why += ' It runs past your usual time today because a paper needs one unbroken sitting.';
    push(best);
    if (best.kind === 'paper') papers++;
    if (best.kind === 'drill') { drills++; lastPaperType = unitById(best.unit).paper; }
    if (best.kind === 'lesson') lessons++;
  }
  return tasks;
}

// ── Public API ──
export function taskId(t) {
  return t.kind === 'lesson' || t.kind === 'drill' ? `${t.kind}:${t.unit}` : t.kind === 'paper' ? `paper:${t.paper}:${t.part}${t.half ? ':h' + t.half : ''}` : t.kind;
}

export function todayPlan({ force = false } = {}) {
  const s = store.get(); if (!s.profile) return null;
  const d = today(); const budget = budgetFor(d, s);
  const frozen = s.plans?.[d];
  const key = `${!!s.diagnostic}|${s.checkpointTs || ''}`;
  if (!force && frozen && frozen.budget === budget && frozen.key === key) return frozen;
  const tasks = planDay(snapshot(s), d, s.profile.testDate, budget).map((t) => ({ ...t, id: taskId(t) }));
  const plan = { date: d, budget, tasks, made: Date.now(), key };
  store.update((x) => { x.plans = Object.fromEntries(Object.entries(x.plans || {}).filter(([k]) => k >= addDays(d, -14))); x.plans[d] = plan; });
  return plan;
}

// Run the planner forward to test day. Returns the coming days and a projected score.
export function project(daysToShow = 7, scale = 1) {
  const s = store.get(); if (!s.profile) return null;
  const sim = snapshot(s); const t0 = today(); const D = Math.max(0, daysBetween(t0, s.profile.testDate));
  const days = [];
  for (let k = 0; k <= Math.min(D, 150); k++) {
    const date = addDays(t0, k);
    const budget = Math.round(budgetFor(date, s) * (k === 0 ? 1 : scale));
    const tasks = k === 0 && scale === 1 ? (todayPlan()?.tasks || []) : planDay(sim, date, s.profile.testDate, budget);
    if (k === 0 && scale === 1) { const fresh = snapshot(s); Object.assign(sim, fresh); tasks.forEach((t) => apply(sim, t, date)); }
    if (k < daysToShow) days.push({ date, budget, tasks });
  }
  const raw = modelRaw(null, s.profile.testDate, sim.ability);
  return { days, projected: convert(2023, raw), raw, papersUsed: sim.papers.size };
}

// How much more weekly time the model thinks the target needs, if any.
export function timeToTarget() {
  const s = store.get(); const target = parseFloat(s.profile?.target || '7');
  for (const f of [1, 1.25, 1.5, 2, 3]) { const pr = project(0, f); if (pr && pr.projected >= target) return { factor: f, projected: pr.projected }; }
  return { factor: null, projected: project(0, 3)?.projected };
}

export const KIND_LABEL = { diagnostic: 'Diagnostic', review: 'Review', redo: 'Redo official questions', lesson: 'Lesson', drill: 'Drill', paper: 'Official paper', checkpoint: 'Checkpoint', rest: 'Rest' };
export function taskTitle(t) {
  const P = PAPERS.find((x) => x.id === t.paper);
  switch (t.kind) {
    case 'diagnostic': return 'Take the diagnostic';
    case 'review': return `Review ${t.count} due item${t.count === 1 ? '' : 's'}`;
    case 'redo': return `Redo ${t.count} official question${t.count === 1 ? '' : 's'} you missed`;
    case 'lesson': return unitById(t.unit).title;
    case 'drill': return `${unitById(t.unit).title}, ${Math.round(t.mins / 3)} questions`;
    case 'paper': return `${P.label} ${t.part === 'full' ? 'full test' : t.part === 'P1' ? 'Paper 1' : 'Paper 2'}, ${t.mode}${t.half ? `, questions ${t.half === 1 ? '1–10' : '11–20'}` : ''}`;
    case 'checkpoint': return 'Weekly checkpoint';
    case 'rest': return 'Rest and get ready';
    default: return t.kind;
  }
}
export function taskHref(t) {
  switch (t.kind) {
    case 'diagnostic': return '#/diagnostic';
    case 'review': return '#/review';
    case 'redo': return '#/redo';
    case 'lesson': return `#/unit/${t.unit}`;
    case 'drill': return `#/drill/${t.unit}/${Math.round(t.mins / 3)}`;
    case 'paper': return `#/mock/${t.paper}/${t.part}/${t.mode}${t.half ? '/h' + t.half : ''}`;
    case 'checkpoint': return '#/checkpoint';
    default: return '#/strategy';
  }
}
export { EXAM_B };
