// Learner model: one ability estimate per topic, updated by every answer (practice, generated,
// diagnostic and each question of an official paper). Ability is on a logistic scale: the chance of
// answering a question of difficulty b is 1 / (1 + e^-(theta - b)). Exam-level difficulty is about 0.7.
import { store, today, daysBetween } from './store.js';
import { UNITS } from './data/units.js';
import { TOPIC_WEIGHT, tagOf } from './data/tags.js';
import { convert, paperById } from './data/papers.js';

export const EXAM_B = 0.7;
const PRIOR = -0.6;
export const p = (th, b = EXAM_B) => 1 / (1 + Math.exp(-(th - b)));
export const bOf = (d) => [-0.9, -0.9, 0, 0.9][d] ?? 0;
export function officialB(part, q) { const base = q < 7 ? 0.2 : q < 14 ? 0.75 : 1.15; return base + (part === 'P2' ? 0.15 : 0); }

export function ab(s, u) { return s.ability?.[u] || { th: PRIOR, n: 0, last: null }; }

// Forgetting: an unpractised topic drifts down slowly, so the plan brings it back.
export function thEff(a, onDate = today()) {
  if (!a.last) return a.th;
  const gap = Math.max(0, daysBetween(a.last, onDate));
  return a.th - Math.min(0.6, 0.012 * gap);
}

export function updateAbility(s, unit, correct, b, weight = 1) {
  s.ability ||= {};
  const a = { ...ab(s, unit) };
  const K = Math.max(0.14, 0.75 / Math.sqrt(1 + a.n / 3)) * weight;
  a.th = Math.max(-3.5, Math.min(4, a.th + K * ((correct ? 1 : 0) - p(a.th, b))));
  a.n += 1; a.last = today();
  s.ability[unit] = a;
}

export function topicStatus(u, s = store.get()) {
  const a = ab(s, u); const pe = p(thEff(a));
  const label = a.n === 0 ? 'Not assessed' : pe < 0.35 ? 'Weak' : pe < 0.6 ? 'Developing' : pe < 0.8 ? 'Solid' : 'Exam-ready';
  const level = a.n === 0 ? 0 : pe < 0.35 ? 1 : pe < 0.6 ? 2 : pe < 0.8 ? 3 : 4;
  return { p: pe, pct: Math.round(pe * 100), label, level, n: a.n, weight: TOPIC_WEIGHT[u] || 0 };
}

// Expected raw mark out of 40 from topic abilities alone, then the official 2023 conversion.
export function modelRaw(s = store.get(), onDate = today(), override) {
  let raw = 0;
  for (const u of UNITS) { const a = override?.[u.id] || ab(s, u.id); raw += (TOPIC_WEIGHT[u.id] || 0) * 40 * p(thEff(a, onDate)); }
  return raw;
}
export const modelScore = (s, d, o) => convert(2023, modelRaw(s, d, o));

export function mockHistory(s = store.get()) {
  return s.attempts.filter((a) => a.finished).map((a) => {
    const pp = paperById(a.paperId); if (!pp) return null;
    const full = a.part === 'full'; const raw = full ? a.raw.P1 + a.raw.P2 : a.raw[a.part] * 2;
    return { ts: a.finishedTs || a.ts, score: convert(pp.table, raw), exact: full, a };
  }).filter(Boolean);
}

// Blended estimate: real papers carry most weight when recent; the topic model fills the gaps.
export function estimate(s = store.get()) {
  const m = modelScore(s); const known = UNITS.filter((u) => ab(s, u.id).n > 0).length;
  const hist = mockHistory(s).filter((h) => Date.now() - h.ts < 21 * 86400000).slice(-3);
  if (!hist.length) return { value: m, source: 'model', confidence: known < 8 ? 'low' : 'medium', model: m };
  let w = 0; let sum = 0; for (const h of hist) { const wt = h.exact ? 2 : 1; w += wt; sum += h.score * wt; }
  const mock = sum / w;
  return { value: Math.round((0.65 * mock + 0.35 * m) * 10) / 10, source: 'blend', confidence: hist.length >= 2 ? 'high' : 'medium', model: m, mock };
}

export function recordOfficial(s, paperId, part, answers, key) {
  answers.forEach((ans, q) => {
    const t = tagOf(paperId, part, q); if (!t) return;
    updateAbility(s, t.u, ans === key[q], officialB(part, q), 0.6);
  });
}
