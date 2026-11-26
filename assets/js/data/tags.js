// Topic of every official question (main skill tested) and the PDF page it starts on.
// Tags were assigned by reading each official paper; they are used to route your mistakes to the right unit.
const t = (s) => s.trim().split(/\s+/).map((x) => { const [u, p] = x.split(':'); return { u, p: +p }; });
export const TAGS = {
  spec: {
    P1: t('alg:3 trig:3 coord:4 alg:4 explog:5 poly:5 gcse:6 explog:7 alg:7 func:8 explog:8 gcse:9 func:9 explog:10 integ:11 alg:11 alg:12 trig:12 seq:13 seq:13'),
    P2: t('coord:3 diff:3 errors:4 logic:5 explog:5 gcse:6 func:7 alg:8 quant:8 explog:9 explog:10 poly:10 reason:11 poly:11 alg:12 seq:12 logic:13 gcse:14 poly:15 reason:16'),
  },
  2016: {
    P1: t('poly:3 poly:3 coord:4 seq:4 integ:5 gcse:5 gcse:6 trig:6 coord:7 trig:7 explog:8 gcse:9 poly:10 seq:10 diff:11 explog:11 trig:12 func:12 seq:13 gcse:14'),
    P2: t('integ:3 diff:3 trig:4 alg:4 gcse:5 poly:6 explog:7 coord:8 logic:9 logic:10 func:11 seq:12 logic:13 poly:14 poly:14 gcse:15 trig:16 func:17 reason:18 reason:19'),
  },
  2017: {
    P1: t('integ:3 diff:4 coord:4 poly:5 alg:5 coord:6 gcse:6 trig:7 coord:7 poly:8 seq:8 integ:9 seq:9 explog:10 func:10 alg:11 seq:11 explog:12 alg:12 gcse:13'),
    P2: t('diff:3 coord:4 seq:5 trig:6 proof:7 integ:8 func:9 explog:10 errors:11 integ:12 integ:13 trig:14 alg:15 func:16 seq:17 diff:18 quant:19 explog:20 func:21 reason:22'),
  },
  2018: {
    P1: t('integ:3 seq:4 coord:5 alg:6 poly:7 func:8 seq:9 seq:10 func:11 alg:12 diff:13 integ:14 diff:15 explog:16 explog:17 diff:18 gcse:19 trig:20 trig:21 trig:22'),
    P2: t('alg:3 seq:4 logic:5 trig:6 logic:7 logic:8 seq:9 reason:10 errors:11 necsuf:12 logic:13 quant:14 errors:15 trig:16 logic:17 logic:18 logic:19 necsuf:20 logic:21 alg:22'),
  },
  2019: {
    P1: t('alg:3 alg:4 seq:5 seq:6 seq:7 coord:8 diff:9 integ:10 integ:11 integ:12 explog:13 integ:14 explog:15 trig:16 explog:17 integ:18 trig:19 diff:20 trig:21 func:22'),
    P2: t('seq:3 poly:4 alg:5 logic:6 necsuf:7 errors:8 logic:9 alg:10 reason:11 necsuf:12 seq:13 gcse:14 integ:15 necsuf:16 explog:17 alg:18 logic:19 func:20 alg:21 func:22'),
  },
  2020: {
    P1: t('diff:3 poly:4 alg:5 seq:6 alg:7 explog:8 explog:9 alg:10 alg:11 func:12 integ:13 func:14 seq:15 integ:16 explog:17 coord:18 coord:19 trig:20 alg:21 poly:22'),
    P2: t('alg:3 trig:4 errors:5 quant:6 func:7 necsuf:8 necsuf:9 proof:10 trig:11 alg:12 reason:13 necsuf:14 integ:15 necsuf:16 necsuf:17 errors:18 reason:19 poly:20 reason:21 logic:22'),
  },
  2021: {
    P1: t('coord:3 integ:4 seq:5 explog:6 func:7 trig:8 integ:9 alg:10 func:11 integ:12 diff:13 alg:14 integ:15 trig:16 func:17 seq:18 func:19 coord:20 trig:21 coord:22'),
    P2: t('integ:3 coord:4 necsuf:5 logic:6 errors:7 necsuf:8 coord:9 necsuf:10 necsuf:11 logic:12 errors:13 logic:14 logic:15 explog:16 necsuf:17 func:18 explog:19 trig:20 trig:21 integ:22'),
  },
  2022: {
    P1: t('trig:3 coord:4 integ:5 gcse:6 seq:7 explog:8 integ:9 seq:10 alg:11 func:12 explog:13 alg:14 alg:15 gcse:16 diff:17 alg:18 trig:19 poly:20 gcse:21 func:22'),
    P2: t('diff:3 seq:4 logic:5 necsuf:6 logic:7 necsuf:8 errors:9 reason:10 quant:11 quant:12 necsuf:13 integ:14 quant:15 alg:16 explog:17 alg:18 errors:19 func:20 gcse:21 trig:22'),
  },
  2023: {
    P1: t('integ:3 alg:4 integ:5 seq:6 gcse:7 seq:8 explog:9 trig:10 trig:11 integ:12 func:13 trig:14 coord:15 poly:16 func:17 coord:18 coord:19 seq:20 integ:21 func:22'),
    P2: t('alg:3 integ:4 quant:5 errors:6 necsuf:7 func:8 necsuf:9 gcse:10 logic:11 errors:12 logic:13 trig:14 necsuf:15 coord:16 seq:17 seq:18 integ:19 alg:20 poly:21 integ:22'),
  },
};

// How often each topic appears across all official papers: the exam weight used by the planner.
export const TOPIC_WEIGHT = (() => {
  const c = {}; let n = 0;
  for (const y of Object.values(TAGS)) for (const part of ['P1', 'P2']) for (const q of y[part]) { c[q.u] = (c[q.u] || 0) + 1; n++; }
  for (const k in c) c[k] /= n;
  return c;
})();

export const tagOf = (paperId, part, q) => TAGS[paperId]?.[part]?.[q];
