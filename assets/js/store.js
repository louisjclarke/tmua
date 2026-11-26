import { updateAbility, bOf } from './model.js';
// Progress lives in this browser's localStorage. Users can export/import it as a file.
const KEY = 'tmua-trainer.v1';

const blank = () => ({
  version: 1,
  profile: null, // { name, testDate, hoursPerWeek, target, created }
  settings: { theme: 'dark' },
  units: {}, // unitId: { lessonDone, attempts: [{ qid, correct, secs, ts }] }
  srs: {}, // itemKey ('q:alg-1' | 'f:f3'): { box, due }
  attempts: [], // official paper attempts
  log: [], // mistake log entries
  tricks: [], // things learned
  activity: {}, // 'YYYY-MM-DD': minutes
  diagnostic: null, // { ts, results: { unitId: correct } }
  done: {}, // 'YYYY-MM-DD': [taskIds]
  ability: {}, // unitId: { th, n, last }
  availability: null, // minutes per weekday, Monday first
  todayMins: {}, // 'YYYY-MM-DD': minutes the user says they have today
  plans: {}, // 'YYYY-MM-DD': frozen plan for that day
  checkpointTs: null,
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return { ...blank(), ...JSON.parse(raw) };
  } catch {
    return blank();
  }
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  listeners.forEach((fn) => fn(state));
}

export const store = {
  get: () => state,
  update(fn) { fn(state); persist(); },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  export() { return JSON.stringify(state, null, 2); },
  import(text) {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || data.version !== 1) throw new Error('That file is not a TMUA Trainer progress file.');
    state = { ...blank(), ...data }; persist();
  },
  reset() { state = blank(); persist(); },
};

// ── Dates ──
export const today = () => isoDate(new Date());
export function isoDate(d) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}
export function addDays(iso, n) { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDate(d); }
export function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }

export function logMinutes(mins) {
  if (!mins || mins < 0.2) return;
  store.update((s) => { const t = today(); s.activity[t] = Math.round(((s.activity[t] || 0) + mins) * 10) / 10; });
}

export function streak() {
  const a = state.activity; let n = 0; let d = today();
  if (!a[d]) d = addDays(d, -1);
  while (a[d] && a[d] >= 1) { n++; d = addDays(d, -1); }
  return n;
}

// ── Spaced repetition (Leitner boxes) ──
const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
export function srsSchedule(key, success) {
  store.update((s) => {
    const cur = s.srs[key] || { box: 0 };
    const box = success ? Math.min(cur.box + 1, INTERVALS.length - 1) : 1;
    s.srs[key] = { box, due: addDays(today(), INTERVALS[box]) };
  });
}
export function srsDue() {
  const t = today();
  return Object.entries(state.srs).filter(([, v]) => v.due <= t).map(([k]) => k);
}
export function srsEnsure(key) {
  if (!state.srs[key]) store.update((s) => { s.srs[key] = { box: 0, due: today() }; });
}

// ── Practice records ──
export function recordAttempt(unitId, qid, correct, secs, d = 2) {
  store.update((s) => {
    const u = (s.units[unitId] ||= { lessonDone: false, attempts: [] });
    u.attempts.push({ qid, correct, secs: Math.round(secs), ts: Date.now() });
    updateAbility(s, unitId, correct, bOf(d));
  });
  const key = (qid.startsWith('g:') ? '' : 'q:') + qid;
  if (!correct || state.srs[key]) srsSchedule(key, correct); // only missed items enter review
}
