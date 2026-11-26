// Question generators: unlimited fresh TMUA-style questions. Every answer is computed, never typed,
// and distractors come from the mistakes students actually make. Seeded, so a question can be rebuilt
// exactly from its id (used when a missed one comes back in review).

function rng(seed) {
  let a = seed >>> 0;
  const next = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = { next, int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick: (arr) => arr[Math.floor(next() * arr.length)] };
  r.nz = (lo, hi) => { let v = 0; while (v === 0) v = r.int(lo, hi); return v; };
  r.shuffle = (arr) => { const a2 = arr.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; };
  return r;
}

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function frac(n, d = 1) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  if (d === 1) return `${n}`;
  return `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}`;
}
const M = (s) => `$${s}$`;
const cf = (v) => (Math.abs(v) === 1 ? '' : Math.abs(v));
const lin = (a, b) => `${a < 0 ? '-' : ''}${cf(a)}x${b < 0 ? '-' : '+'}${cf(b)}y`;
const sgn = (v, first = false) => (v < 0 ? `- ${Math.abs(v)}` : first ? `${v}` : `+ ${v}`);
function poly(coefs, v = 'x') { // coefs from highest power
  const n = coefs.length - 1; let out = '';
  coefs.forEach((c, i) => {
    const p = n - i; if (c === 0) return;
    const abs = Math.abs(c); const coef = abs === 1 && p > 0 ? '' : `${abs}`;
    const term = p === 0 ? `${abs}` : p === 1 ? `${coef}${v}` : `${coef}${v}^{${p}}`;
    out += out ? (c < 0 ? ` - ${term}` : ` + ${term}`) : (c < 0 ? `-${term}` : term);
  });
  return out || '0';
}

// Build options: correct + distractors, deduplicated, padded, shuffled.
function mc(r, correct, distractors, pad, n = 5) {
  const seen = new Set([correct]); const opts = [correct];
  for (const d of distractors) { if (opts.length >= n) break; if (d != null && !seen.has(d)) { seen.add(d); opts.push(d); } }
  let guard = 0;
  while (opts.length < n && pad && guard++ < 50) { const d = pad(); if (!seen.has(d)) { seen.add(d); opts.push(d); } }
  const sh = r.shuffle(opts);
  return { o: sh, a: sh.indexOf(correct) };
}
const num = (r, c, ds, spread = 5) => mc(r, M(c), ds.map((d) => M(d)), () => M(c + r.nz(-spread, spread)));

export const GENERATORS = {
  // ── Algebra ──
  'alg-index': { unit: 'alg', d: 1, make(r) {
    const [p, A, B] = r.pick([[2, 4, 8], [3, 9, 27]]);
    const a = r.int(1, 4); const b = r.pick([1, 2, '1/3', '2/3', '4/3']); const c = r.int(1, 5);
    const bv = typeof b === 'string' ? eval(b) : b; const bt = typeof b === 'string' ? `\\frac{${b.split('/')[0]}}{${b.split('/')[1]}}` : b;
    const e = 2 * a + 3 * bv - c;
    const { o, a: ans } = mc(r, M(`${p}^{${e}}`), [M(`${p}^{${a + bv - c}}`), M(`${p}^{${2 * a + 3 * bv + c}}`), M(`${p}^{${6 * a * bv - c}}`), M(`${p}^{${2 * a + 3 * bv}}`)], () => M(`${p}^{${e + r.nz(-3, 3)}}`));
    return { q: `Write $\\dfrac{${A}^{${a}}\\times ${B}^{${bt}}}{${p}^{${c}}}$ as a single power of ${p}.`, o, a: ans,
      s: `$${A}^{${a}}=${p}^{${2 * a}}$ and $${B}^{${bt}}=${p}^{${3 * bv}}$. Add the powers and subtract ${c}: $${2 * a}+${3 * bv}-${c}=${e}$.`,
      f: `Convert every base to ${p} first, then it's just adding exponents.` };
  } },
  'alg-disc': { unit: 'alg', d: 2, make(r) {
    const m = r.int(2, 6); const c = m * m;
    const { o, a } = mc(r, M(`-${2 * m}<k<${2 * m}`), [M(`k<-${2 * m}\\text{ or }k>${2 * m}`), M(`-${m}<k<${m}`), M(`k<-${m}\\text{ or }k>${m}`), M(`0<k<${2 * m}`), M(`-${4 * m}<k<${4 * m}`)]);
    return { q: `For which real values of $k$ does $x^2+kx+${c}=0$ have no real solutions?`, o, a,
      s: `No real roots means $\\Delta<0$: $k^2-4\\cdot${c}<0$, so $k^2<${4 * c}$, giving $-${2 * m}<k<${2 * m}$.`,
      f: `$k^2<4c$ means $|k|<2\\sqrt c$.` };
  } },
  'alg-min': { unit: 'alg', d: 1, make(r) {
    const A = r.int(1, 3); const h = r.nz(-4, 4); const c = r.int(-6, 9);
    const co = [A, -2 * A * h, A * h * h + c];
    const res = num(r, c, [A * h * h + c, -c, h, c + A, c - A * h]);
    return { q: `What is the minimum value of $${poly(co)}$?`, ...res,
      s: `Complete the square: $${A === 1 ? '' : A}(x${sgn(-h)})^2${sgn(c)}$. The minimum is $${c}$, at $x=${h}$.`,
      f: `Vertex at $x=-\\frac{b}{2a}=${h}$; substitute.` };
  } },
  'alg-ineq': { unit: 'alg', d: 1, make(r) {
    const r1 = r.int(-5, 2); const r2 = r1 + r.int(2, 6); const lt = r.next() < 0.5;
    const co = [1, -(r1 + r2), r1 * r2];
    const inside = M(`${r1}<x<${r2}`); const outside = M(`x<${r1}\\text{ or }x>${r2}`);
    const correct = lt ? inside : outside;
    const { o, a } = mc(r, correct, [lt ? outside : inside, M(`${-r2}<x<${-r1}`), M(`x<${-r2}\\text{ or }x>${-r1}`), M(`x>${r2}`), M(`x<${r1}`)]);
    return { q: `Solve $${poly(co)}${lt ? '<' : '>'}0$.`, o, a,
      s: `Factorise: $(x${sgn(-r1)})(x${sgn(-r2)})${lt ? '<' : '>'}0$. The parabola is ${lt ? 'below' : 'above'} the axis ${lt ? 'between' : 'outside'} the roots ${r1} and ${r2}.`,
      f: `Test $x=${r1 + 1}$ in the original: it ${lt ? 'satisfies' : 'fails'} the inequality.` };
  } },
  // ── Polynomials ──
  'poly-rem': { unit: 'poly', d: 1, make(r) {
    const a = r.int(-3, 3); const c = r.int(-6, 6); const k = r.nz(-6, 6); const root = r.pick([-2, -1, 1, 2, 3]);
    const R = root ** 3 + a * root * root + k * root + c;
    const signErr = (R - ((-root) ** 3 + a * root * root + c)) / -root; // substituting -root by mistake
    const res = num(r, k, [-k, Number.isInteger(signErr) ? signErr : null, k + 1, k - 1].filter((v) => v != null));
    return { q: `When $x^3${a ? sgn(a) + 'x^2' : ''}+kx${sgn(c)}$ is divided by $(x${sgn(-root)})$ the remainder is $${R}$. What is $k$?`, ...res,
      s: `Remainder theorem: substitute $x=${root}$: $${root ** 3}${a ? sgn(a * root * root) : ''}${sgn(root)}k${sgn(c)}=${R}$, so $k=${k}$.`,
      f: `Dividing by $(x${sgn(-root)})$ means substituting $x=${root}$, not $x=${-root}$.` };
  } },
  'poly-roots': { unit: 'poly', d: 2, make(r) {
    const roots = r.shuffle([-3, -2, -1, 1, 2, 3, 4]).slice(0, 3).sort((x, y) => x - y);
    const v0 = roots.reduce((p, x) => p * -x, 1); const kk = r.nz(-3, 3); const p0 = kk * v0;
    const t = r.pick([0, 5, -4, 6].filter((x) => !roots.includes(x)).filter((x) => x !== 0));
    const pt = kk * roots.reduce((p, x) => p * (t - x), 1);
    const res = num(r, pt, [-pt, roots.reduce((p, x) => p * (t - x), 1), pt / kk * -kk, pt + p0], 8);
    return { q: `A cubic $p(x)$ has roots $${roots.join(', ')}$ and $p(0)=${p0}$. What is $p(${t})$?`, ...res,
      s: `$p(x)=k${roots.map((x) => `(x${sgn(-x)})`).join('')}$. $p(0)=${v0}k=${p0}$ gives $k=${kk}$. Then $p(${t})=${pt}$.`,
      f: `$p(${t})/p(0)$ is a ratio of products: no need for $k$ until the end.` };
  } },
  // ── Functions ──
  'func-abs': { unit: 'func', d: 1, make(r) {
    const a = r.int(1, 9); let b = r.int(1, 12); if (b === a && r.next() < 0.6) b++;
    const cnt = 2 + (a - b > 0 ? 2 : a - b === 0 ? 1 : 0);
    const res = mc(r, M(cnt), [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== cnt).map((x) => M(x)), null, 6);
    return { q: `How many real solutions does $|x^2-${a}|=${b}$ have?`, ...res,
      s: `$x^2=${a}+${b}=${a + b}$ gives 2 solutions. $x^2=${a}-${b}=${a - b}$ gives ${a - b > 0 ? 2 : a - b === 0 ? 1 : 0}. Total ${cnt}.`,
      f: `Sketch $y=|x^2-${a}|$: the bump in the middle has height ${a}. The line $y=${b}$ is ${b < a ? 'below it, so 4 crossings' : b === a ? 'touching its top, so 3' : 'above it, so 2'}.` };
  } },
  'func-point': { unit: 'func', d: 1, make(r) {
    const p = r.int(-3, 4); const q = r.int(-4, 6); const A = r.pick([2, 3, -1, -2]); const B = r.nz(-3, 3); const C = r.nz(-5, 5);
    const pt = (x, y) => M(`(${x},${y})`);
    const res = mc(r, pt(p - B, A * q + C), [pt(p + B, A * q + C), pt(p - B, A * (q + C)), pt(p + B, A * (q + C)), pt(p - B, q + C), pt(A * p, q + C)], () => pt(p - B + r.nz(-2, 2), A * q + C));
    return { q: `The point $(${p},${q})$ lies on $y=f(x)$. Which point must lie on $y=${A === -1 ? '-' : A}f(x${sgn(B)})${sgn(C)}$?`, ...res,
      s: `Need $x${sgn(B)}=${p}$, so $x=${p - B}$. Then $y=${A}\\times${q}${sgn(C)}=${A * q + C}$.`,
      f: `$f(x${sgn(B)})$ moves the graph ${B > 0 ? 'left' : 'right'} by ${Math.abs(B)}.` };
  } },
  // ── Sequences ──
  'seq-ap': { unit: 'seq', d: 1, make(r) {
    const a = r.int(-5, 8); const d = r.nz(-3, 5); const m = r.int(2, 4); const n = m + r.int(3, 6); const N = r.pick([10, 12, 15, 20, 25]);
    const S = (N * (2 * a + (N - 1) * d)) / 2;
    const res = num(r, S, [N * (2 * a + N * d) / 2, N * (a + (N - 1) * d), (N * (2 * a + (N - 1) * d)), S + d * N], 30);
    return { q: `An arithmetic sequence has term ${m} equal to $${a + (m - 1) * d}$ and term ${n} equal to $${a + (n - 1) * d}$. What is the sum of its first ${N} terms?`, ...res,
      s: `$${n - m}d=${(n - m) * d}$ so $d=${d}$ and the first term is $${a}$. $S_{${N}}=\\frac{${N}}{2}\\big(2(${a})+${N - 1}(${d})\\big)=${S}$.`,
      f: `Sum = number of terms × average of first and last: $${N}\\times\\frac{${a}+${a + (N - 1) * d}}{2}$.` };
  } },
  'seq-gp': { unit: 'seq', d: 1, make(r) {
    const [rn, rd] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [-1, 2], [1, 4], [-1, 3]]);
    const a = rd * r.int(1, 4) * (rd - rn); const Sn = a * rd; const Sd = rd - rn; // S = a/(1-r)
    const res = mc(r, M(frac(rn, rd)), [M(frac(rd - rn, rd)), M(frac(-rn, rd)), M(frac(rn, rd + 1)), M(frac(Sd, Sn / a * rd)), M(frac(rd, rd + rn))], () => M(frac(r.int(1, 5), r.int(2, 6))));
    return { q: `A geometric series has first term $${a}$ and sum to infinity $${frac(Sn, Sd)}$. What is the common ratio?`, ...res,
      s: `$\\frac{${a}}{1-r}=${frac(Sn, Sd)}$ gives $1-r=${frac(rd - rn, rd)}$, so $r=${frac(rn, rd)}$.`,
      f: `$1-r=\\text{first term}\\div\\text{sum}$.` };
  } },
  'seq-binom': { unit: 'seq', d: 2, make(r) {
    const n = r.int(4, 7); const a = r.int(1, 3); const b = r.pick([-3, -2, -1, 1, 2, 3]); const k = r.int(2, n - 1);
    const C = (nn, kk) => { let v = 1; for (let i = 1; i <= kk; i++) v = (v * (nn - i + 1)) / i; return v; };
    const val = C(n, k) * a ** (n - k) * b ** k;
    const res = num(r, val, [-val, a ** (n - k) * b ** k, C(n, k) * a ** k * b ** (n - k), C(n, k) * Math.abs(b) ** k * a ** (n - k) * (val < 0 ? 1 : -1)], 20);
    return { q: `What is the coefficient of $x^{${k}}$ in the expansion of $(${a}${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : Math.abs(b)}x)^{${n}}$?`, ...res,
      s: `$\\binom{${n}}{${k}}(${a})^{${n - k}}(${b})^{${k}}=${C(n, k)}\\times${a ** (n - k)}\\times${b ** k}=${val}$.`,
      f: `Decide the sign first: $(${b})^{${k}}$ is ${b ** k < 0 ? 'negative' : 'positive'}.` };
  } },
  'seq-cycle': { unit: 'seq', d: 2, make(r) {
    const u1 = r.pick([2, 3, -1, 4, '1/2']); const v = typeof u1 === 'string' ? 0.5 : u1;
    const f = (x) => 1 / (1 - x); const t = [v, f(v), f(f(v))];
    const N = r.int(30, 99); const sum = Math.floor(N / 3) * (t[0] + t[1] + t[2]) + [0, t[0], t[0] + t[1]][N % 3];
    const toFrac = (x) => { for (let d = 1; d <= 12; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return frac(Math.round(x * d), d); return x.toFixed(3); };
    const res = mc(r, M(toFrac(sum)), [M(toFrac(sum + t[0])), M(toFrac(sum - t[N % 3 === 0 ? 2 : (N % 3) - 1])), M(toFrac(Math.floor(N / 3) * (t[0] + t[1] + t[2]))), M(toFrac(N * t[0])), M(toFrac(sum + 1))], () => M(toFrac(sum + r.nz(-4, 4))));
    return { q: `A sequence has $u_1=${typeof u1 === 'string' ? '\\tfrac12' : u1}$ and $u_{n+1}=\\dfrac{1}{1-u_n}$. What is $u_1+u_2+\\dots+u_{${N}}$?`, ...res,
      s: `The terms repeat with period 3: $${t.map(toFrac).join(', ')}$, cycle sum $${toFrac(t[0] + t[1] + t[2])}$. ${N} terms is ${Math.floor(N / 3)} full cycles${N % 3 ? ` plus ${N % 3} more` : ''}: total $${toFrac(sum)}$.`,
      f: `Write out four terms, spot the period, then use the remainder of ${N} divided by 3.` };
  } },
  // ── Coordinate geometry ──
  'coord-circle': { unit: 'coord', d: 1, make(r) {
    const a = r.nz(-5, 5); const b = r.nz(-5, 5); const rad = r.int(2, 7); const c = a * a + b * b - rad * rad;
    const eq = `x^2+y^2${sgn(-2 * a)}x${sgn(-2 * b)}y${c ? sgn(c) : ''}=0`;
    const opt = (x, y, rr) => M(`(${x},${y}),\\ r=${rr}`);
    const res = mc(r, opt(a, b, rad), [opt(-a, -b, rad), opt(a, b, rad * rad), opt(2 * a, 2 * b, rad), opt(a, b, `\\sqrt{${Math.abs(c) || 1}}`), opt(-a, -b, rad * rad)]);
    return { q: `What are the centre and radius of the circle $${eq}$?`, ...res,
      s: `Complete the square: $(x${sgn(-a)})^2+(y${sgn(-b)})^2=${rad * rad}$. Centre $(${a},${b})$, radius ${rad}.`,
      f: `Centre $(-g,-f)$ with $2g=${-2 * a}$, $2f=${-2 * b}$; $r^2=g^2+f^2-c$.` };
  } },
  'coord-perp': { unit: 'coord', d: 1, make(r) {
    const A = r.nz(-4, 5); const B = r.nz(-4, 5); const p = r.int(-3, 4); const q = r.int(-3, 4);
    const line = (a, b, c) => M(`${lin(a, b)}=${c}`);
    const res = mc(r, line(B, -A, B * p - A * q), [line(A, B, A * p + B * q), line(B, A, B * p + A * q), line(B, -A, B * q - A * p), line(-A, B, -A * p + B * q)], () => line(B, -A, B * p - A * q + r.nz(-4, 4)));
    return { q: `Which is the line through $(${p},${q})$ perpendicular to $${lin(A, B)}=7$?`, ...res,
      s: `Perpendicular lines to $ax+by=c$ have the form $bx-ay=d$. Here that's $${B}x${sgn(-A)}y=d$; substitute $(${p},${q})$ to get $d=${B * p - A * q}$.`,
      f: `Swap the coefficients, change one sign, then plug in the point.` };
  } },
  // ── Trigonometry ──
  'trig-count': { unit: 'trig', d: 2, make(r) {
    const k = r.int(1, 4); const fn = r.pick(['sin', 'cos']); const [cv, ct] = r.pick([[0.5, '\\tfrac12'], [-0.5, '-\\tfrac12'], [0.8, '\\tfrac{\\sqrt3}{2}'], [1, '1'], [0, '0']]);
    const cnt = Math.abs(cv) === 1 ? k : 2 * k;
    const res = mc(r, M(cnt), [k, 2 * k, 2 * k + 1, k + 1, 4 * k, cnt - 1].filter((x) => x !== cnt).map((x) => M(x)), () => M(cnt + r.nz(-3, 3)));
    return { q: `How many solutions does $\\${fn} ${k === 1 ? '' : k}x=${ct}$ have for $0\\le x<2\\pi$?`, ...res,
      s: `$${k === 1 ? '' : k}x$ runs over $[0,${2 * k}\\pi)$: ${k} full period${k > 1 ? 's' : ''}. Each period has ${cv === 1 || cv === -1 ? 'one solution' : 'two solutions'}, so ${cnt}.`,
      f: `Periods × solutions per period.` };
  } },
  'trig-cosrule': { unit: 'trig', d: 2, make(r) {
    const [a, b, c, ang] = r.pick([[3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120], [3, 8, 7, 60], [5, 8, 7, 60], [7, 15, 13, 60], [5, 21, 19, 60]]);
    const res = mc(r, M(`${ang}^\\circ`), [30, 45, 60, 90, 120, 135, 150].filter((x) => x !== ang).map((x) => M(`${x}^\\circ`)));
    return { q: `A triangle has sides $${a}$, $${b}$ and $${c}$. What is the angle opposite the side of length $${c}$?`, ...res,
      s: `$\\cos C=\\frac{${a}^2+${b}^2-${c}^2}{2\\cdot${a}\\cdot${b}}=\\frac{${a * a + b * b - c * c}}{${2 * a * b}}=${ang === 120 ? '-\\tfrac12' : '\\tfrac12'}$, so $C=${ang}^\\circ$.`,
      f: `Check $${a}^2+${b}^2$ against $${c}^2$ first: ${a * a + b * b < c * c ? 'smaller, so obtuse' : 'bigger, so acute'}.` };
  } },
  'trig-sector': { unit: 'trig', d: 1, make(r) {
    const rad = r.int(2, 9); const s = r.int(2, 3 * rad); const P = 2 * rad + s; const area = (rad * s) / 2;
    const res = mc(r, M(frac(rad * s, 2)), [M(rad * s), M(frac(s * s, 2)), M(frac(rad * rad * s, 2)), M(frac(rad * P, 2))], () => M(frac(rad * s + r.nz(-6, 6), 2)));
    return { q: `A sector of a circle of radius $${rad}$ has perimeter $${P}$. What is its area?`, ...res,
      s: `Arc length $=${P}-2\\times${rad}=${s}$. Area $=\\tfrac12 r\\times\\text{arc}=\\tfrac12\\times${rad}\\times${s}=${frac(rad * s, 2)}$.`,
      f: `Area $=\\tfrac12 r s$: no need to find the angle.` };
  } },
  // ── Exponentials and logs ──
  'log-comb': { unit: 'explog', d: 1, make(r) {
    const b = r.pick([2, 3, 5]); const e = r.int(2, 6); const z = r.pick([3, 5, 6, 7].filter((x) => x % b)); const i = r.int(1, e - 1);
    const x = z * b ** i; const y = b ** (e - i);
    const res = num(r, e, [e + 1, e - 1, i, e + i], 2);
    return { q: `Evaluate $\\log_{${b}}${x}+\\log_{${b}}${y}-\\log_{${b}}${z}$.`, ...res,
      s: `Combine: $\\log_{${b}}\\frac{${x}\\times${y}}{${z}}=\\log_{${b}}${b ** e}=${e}$.`, f: `Adding logs multiplies, subtracting divides.` };
  } },
  'log-quad': { unit: 'explog', d: 2, make(r) {
    const b = r.pick([2, 3]); const i = r.int(0, 3); let j = r.int(0, 3); if (j === i) j = i + 1;
    const m = b ** i; const n = b ** j;
    const res = num(r, i + j, [m + n, m * n, i * j, i + j + 1], 3);
    return { q: `What is the sum of the real solutions of $${b * b === 4 ? 4 : 9}^{x}-${m + n}\\cdot${b}^{x}+${m * n}=0$?`, ...res,
      s: `Let $u=${b}^x$: $u^2-${m + n}u+${m * n}=0$, so $u=${m}$ or $${n}$, giving $x=${i}$ or $${j}$. Sum ${i + j}.`,
      f: `The product of the $u$-roots is $${m * n}=${b}^{x_1+x_2}$.` };
  } },
  // ── Differentiation ──
  'diff-grad': { unit: 'diff', d: 1, make(r) {
    const a = r.nz(-3, 3); const b = r.int(-4, 4); const c = r.int(-5, 5); const d = r.nz(-4, 4); const t = r.pick([1, 2, -1]);
    const g = 3 * a * t * t + 2 * b * t + c - d / (t * t);
    const res = mc(r, M(frac(g * 4, 4)), [M(frac((3 * a * t * t + 2 * b * t + c + d / (t * t)) * 4, 4)), M(frac((a * t * t + b * t + c - d / (t * t)) * 4, 4)), M(frac((3 * a * t * t + 2 * b * t + c) * 4, 4))], () => M(frac(Math.round(g * 4) + r.nz(-8, 8), 4)));
    return { q: `What is the gradient of $y=${poly([a, b, c, 0])}${d < 0 ? '-' : '+'}\\dfrac{${Math.abs(d)}}{x}$ at $x=${t}$?`, ...res,
      s: `$\\frac{dy}{dx}=${3 * a}x^2${sgn(2 * b)}x${sgn(c)}${sgn(d)}x^{-2}\\cdot(-1)$. At $x=${t}$: $${frac(Math.round(g * 4), 4)}$.`,
      f: `Rewrite $\\frac{${d}}{x}$ as $${d}x^{-1}$; its derivative is $${-d}x^{-2}$.` };
  } },
  'diff-stat': { unit: 'diff', d: 2, make(r) {
    let p = r.int(-3, 2); let q = p + 2 * r.int(1, 2); const c = r.int(-3, 6);
    const co = [1, -1.5 * (p + q), 3 * p * q, c]; const y = (x) => x ** 3 + co[1] * x * x + co[2] * x + c;
    const res = num(r, y(p), [y(q), p, c, y(p) + y(q)], 6);
    return { q: `What is the $y$-coordinate of the local maximum of $y=${poly(co)}$?`, ...res,
      s: `$\\frac{dy}{dx}=3(x${sgn(-p)})(x${sgn(-q)})$. For a positive cubic the left stationary point is the maximum: $x=${p}$, $y=${y(p)}$.`,
      f: `Positive cubic: the maximum is the left-hand stationary point.` };
  } },
  'diff-dec': { unit: 'diff', d: 1, make(r) {
    const p = r.int(-4, 1); const q = p + r.int(2, 5); const A = r.pick([1, 2]);
    // f' = 3A (x-p)(x-q)  =>  f = A x^3 - 3A(p+q)/2 x^2 + 3A pq x
    const co = [A, -1.5 * A * (p + q), 3 * A * p * q, 0];
    if (!Number.isInteger(co[1])) { co[0] = 2 * A; co[1] = -3 * A * (p + q); co[2] = 6 * A * p * q; }
    const res = mc(r, M(`${p}<x<${q}`), [M(`x<${p}\\text{ or }x>${q}`), M(`${-q}<x<${-p}`), M(`x<${p}`), M(`x>${q}`), M(`0<x<${q}`)]);
    return { q: `For which $x$ is $f(x)=${poly(co)}$ decreasing?`, ...res,
      s: `$f'(x)=${3 * co[0]}(x${sgn(-p)})(x${sgn(-q)})$, which is negative between its roots.`, f: `Upward quadratic derivative: negative between the roots.` };
  } },
  // ── Integration ──
  'integ-def': { unit: 'integ', d: 1, make(r) {
    const a = r.int(-2, 2); const b = r.int(-3, 3); const c = r.int(-4, 5); const lo = r.int(-2, 1); const hi = lo + r.int(1, 3);
    const F = (x) => a * x ** 3 + b * x * x + c * x; const val = F(hi) - F(lo);
    const res = num(r, val, [F(hi) + F(lo), F(hi), -val, val + c], 6);
    return { q: `Evaluate $\\displaystyle\\int_{${lo}}^{${hi}}\\left(${poly([3 * a, 2 * b, c])}\\right)dx$.`, ...res,
      s: `Antiderivative $${poly([a, b, c, 0])}$. Evaluate: $${F(hi)}-(${F(lo)})=${val}$.`, f: `Watch the sign of the lower limit.` };
  } },
  'integ-area': { unit: 'integ', d: 2, make(r) {
    const k = r.int(1, 6);
    const res = mc(r, M(frac(k ** 3, 6)), [M(frac(k ** 3, 3)), M(frac(k * k, 2)), M(frac(k ** 3, 2)), M(frac(k ** 3, 12)), M(frac(2 * k ** 3, 3))]);
    return { q: `What is the area enclosed between $y=x^2$ and $y=${k === 1 ? '' : k}x$?`, ...res,
      s: `They meet at $x=0$ and $x=${k}$. $\\int_0^{${k}}(${k === 1 ? '' : k}x-x^2)dx=\\frac{${k ** 3}}{2}-\\frac{${k ** 3}}{3}=${frac(k ** 3, 6)}$.`,
      f: `Area between a parabola and a chord: $\\frac{|a|}{6}(\\beta-\\alpha)^3$.` };
  } },
  // ── GCSE ──
  'gcse-pct': { unit: 'gcse', d: 1, make(r) {
    const p = r.pick([10, 20, 25, 30, 40, 50]); const q = r.pick([10, 20, 25, 30, 40, 50]);
    const net = Math.round(((1 + p / 100) * (1 - q / 100) - 1) * 1000) / 10;
    const lab = (v) => (v === 0 ? 'no change' : `${Math.abs(v)}\\%\\ ${v > 0 ? '\\text{increase}' : '\\text{decrease}'}`);
    const res = mc(r, M(lab(net)), [M(lab(p - q)), M(lab(-net)), M(lab(q - p)), M(lab(Math.round((net / 2) * 10) / 10))], () => M(lab(net + r.nz(-6, 6))));
    return { q: `A price rises by $${p}\\%$ and the new price then falls by $${q}\\%$. What is the overall change?`, ...res,
      s: `Multipliers: $${1 + p / 100}\\times${1 - q / 100}=${Math.round((1 + p / 100) * (1 - q / 100) * 1000) / 1000}$, so ${net === 0 ? 'no change' : `a ${Math.abs(net)}\\% ${net > 0 ? 'increase' : 'decrease'}`}.`,
      f: `Never add percentages. Multiply the multipliers.` };
  } },
  'gcse-similar': { unit: 'gcse', d: 1, make(r) {
    const a = r.int(1, 4); let b = r.int(2, 5); if (b === a) b++; const V = a ** 3 * r.int(1, 4); const W = (V * b ** 3) / a ** 3;
    const res = num(r, W, [(V * b * b) / (a * a), (V * b) / a, V * b ** 3, (V * b ** 3) / a ** 2], 10);
    return { q: `Two similar solids have surface areas in the ratio $${a * a}:${b * b}$. The smaller has volume $${V}\\,\\text{cm}^3$. What is the volume of the larger?`, ...res,
      s: `Length ratio $${a}:${b}$, so volume ratio $${a ** 3}:${b ** 3}$. $${V}\\times\\frac{${b ** 3}}{${a ** 3}}=${W}$.`, f: `Square root the area ratio, then cube.` };
  } },
  'gcse-atleast': { unit: 'gcse', d: 2, make(r) {
    const k = r.pick([2, 3, 4, 6]); const n = r.int(2, 4); const den = k ** n; const none = (k - 1) ** n;
    const res = mc(r, M(frac(den - none, den)), [M(frac(none, den)), M(frac(n, k)), M(frac(1, den)), M(frac(den - 1, den)), M(frac(n * (k - 1) ** (n - 1), den))]);
    return { q: `An event has probability $${frac(1, k)}$ on each of $${n}$ independent trials. What is the probability it happens at least once?`, ...res,
      s: `$1-P(\\text{never})=1-\\left(${frac(k - 1, k)}\\right)^{${n}}=${frac(den - none, den)}$.`, f: `At least once: one minus never.` };
  } },
  // ── Logic ──
  'logic-forms': { unit: 'logic', d: 1, make(r) {
    const F = r.pick([
      ['$n$ is a multiple of $4$', '$n$ is even', '$n$ is not a multiple of $4$', '$n$ is odd'],
      ['$x>3$', '$x^2>9$', '$x\\le3$', '$x^2\\le9$'],
      ['a quadrilateral is a square', 'it is a rectangle', 'a quadrilateral is not a square', 'it is not a rectangle'],
      ['a triangle is equilateral', 'it is isosceles', 'a triangle is not equilateral', 'it is not isosceles'],
      ['$n$ is divisible by $6$', '$n$ is divisible by $3$', '$n$ is not divisible by $6$', '$n$ is not divisible by $3$'],
    ]);
    const [A, B, nA, nB] = F; const kind = r.pick(['contrapositive', 'converse', 'negation']);
    const forms = { contrapositive: `If ${nB}, then ${nA}.`, converse: `If ${B}, then ${A}.`, negation: `${A[0].toUpperCase() + A.slice(1)} and ${nB}.`, inverse: `If ${nA}, then ${nB}.`, wrong1: `If ${A}, then ${nB}.`, wrong2: `${B[0].toUpperCase() + B.slice(1)} and ${nA}.` };
    const res = mc(r, forms[kind], Object.entries(forms).filter(([k]) => k !== kind).map(([, v]) => v), null, 5);
    return { q: `Which is the ${kind} of "if ${A}, then ${B}"?`, ...res,
      s: kind === 'contrapositive' ? 'Swap the two parts and negate both: if not B, then not A.' : kind === 'converse' ? 'Swap the two parts: if B, then A.' : 'An if–then statement is false exactly when A holds and B fails: "A and not B".',
      f: kind === 'negation' ? 'The negation of an implication is an "and", never an "if".' : 'Contrapositive = swap and negate. Converse = swap only.' };
  } },
  'logic-truth': { unit: 'logic', d: 2, make(r) {
    const F = r.pick([
      ['$x>3$', '$x^2>9$', 1, 0], ['$x^2=x$', '$x=1$', 0, 1], ['$x>0$', '$x^3>0$', 1, 1], ['$x^2>4$', '$x>2$', 0, 1],
      ['$|x|<1$', '$x^2<1$', 1, 1], ['$x<1$', '$x^2<1$', 0, 1], ['$x^2<x$', '$x<1$', 1, 0], ['$x=-2$', '$x^2=4$', 1, 0],
    ]);
    const [A, B, st, conv] = F; const T = [st, conv, st];
    const labels = ['none', 'I only', 'II only', 'III only', 'I and II only', 'I and III only', 'II and III only', 'I, II and III'];
    const idx = T[0] && T[1] ? 7 : T[0] ? 5 : T[1] ? 2 : 0;
    return { q: `For real numbers $x$, consider (I) "if ${A} then ${B}", (II) its converse, (III) its contrapositive. Which are true?`, o: labels, a: idx,
      s: `I is ${st ? 'true' : 'false'}. II, "if ${B} then ${A}", is ${conv ? 'true' : 'false'}. III always matches I, so it is ${st ? 'true' : 'false'}.`,
      f: 'A statement and its contrapositive are always both true or both false: only option letters that treat I and III alike can be right.' };
  } },
  'necsuf-int': { unit: 'necsuf', d: 2, make(r) {
    const iv = () => { const a = r.int(-4, 3); return [a, a + r.int(1, 5)]; };
    let I1 = iv(); let I2 = iv(); const mode = r.int(0, 3);
    if (mode === 0) I2 = [I1[0] - r.int(0, 2), I1[1] + r.int(1, 2)]; // I1 ⊂ I2 → sufficient
    if (mode === 1) I1 = [I2[0] - r.int(0, 2), I2[1] + r.int(1, 2)]; // I2 ⊂ I1 → necessary
    if (mode === 2) I2 = [...I1];
    const sub = (X, Y) => X[0] >= Y[0] && X[1] <= Y[1];
    const s1 = sub(I1, I2); const n1 = sub(I2, I1);
    const labels = ['necessary but not sufficient', 'sufficient but not necessary', 'necessary and sufficient', 'neither necessary nor sufficient'];
    const idx = s1 && n1 ? 2 : s1 ? 1 : n1 ? 0 : 3;
    const show = (I) => (I[0] === -I[1] ? `$x^2<${I[1] * I[1]}$` : `$${I[0]}<x<${I[1]}$`);
    return { q: `For real $x$, the condition ${show(I1)} is ___ for ${show(I2)}.`, o: labels, a: idx,
      s: `As intervals: $(${I1[0]},${I1[1]})$ and $(${I2[0]},${I2[1]})$. Sufficient means the first sits inside the second (${s1 ? 'yes' : 'no'}). Necessary means the second sits inside the first (${n1 ? 'yes' : 'no'}).`,
      f: 'Draw both intervals on one number line.' };
  } },
  'quant-neg': { unit: 'quant', d: 1, make(r) {
    const F = r.pick([
      ['For every real $x$, $x^2\\ge x$.', 'There is a real $x$ with $x^2<x$.', 'For every real $x$, $x^2<x$.', 'There is a real $x$ with $x^2\\le x$.', 'There is no real $x$ with $x^2\\ge x$.'],
      ['There is an integer $n$ with $n^2=n+6$.', 'For every integer $n$, $n^2\\ne n+6$.', 'There is an integer $n$ with $n^2\\ne n+6$.', 'For every integer $n$, $n^2=n+6$.', 'No integer $n$ has $n^2\\ne n+6$.'],
      ['Every student passed at least one test.', 'Some student failed every test.', 'Every student failed at least one test.', 'No student passed every test.', 'Some student passed no more than one test.'],
      ['For every $x>0$ there is a $y$ with $y^2=x$.', 'There is an $x>0$ such that no $y$ has $y^2=x$.', 'For every $x>0$, no $y$ has $y^2=x$.', 'There is a $y$ such that $y^2\\ne x$ for every $x>0$.', 'There is an $x\\le0$ with $y^2=x$ for some $y$.'],
    ]);
    const [stmt, neg, ...wrong] = F; const res = mc(r, neg, wrong, null, 4);
    return { q: `Which is the negation of: "${stmt}"`, ...res, s: 'Swap each "for every" with "there exists" (and the reverse), then negate the final condition.', f: 'Push the "not" in one quantifier at a time.' };
  } },
  'errors-ineq': { unit: 'errors', d: 2, make(r) {
    const C = r.pick([
      { claim: 'if $a<b$ then $a^2<b^2$', bad: (a, b) => !(a * a < b * b) },
      { claim: 'if $a<b$ then $\\frac1a>\\frac1b$', bad: (a, b) => a === 0 || b === 0 || !(1 / a > 1 / b) },
      { claim: 'if $a<b$ then $ac<bc$ for every $c\\ne0$', bad: (a, b) => true },
    ]);
    const pairs = [[1, 2], [2, 5], [-3, 1], [-1, 2], [3, 4], [-4, -2], [1, 3], [-2, 3], [-5, -1]];
    if (C.claim.includes('ac')) {
      const res = mc(r, M('a=1,\\ b=2,\\ c=-1'), [M('a=1,\\ b=2,\\ c=3'), M('a=-2,\\ b=-1,\\ c=2'), M('a=0,\\ b=1,\\ c=5'), M('a=2,\\ b=7,\\ c=1')], null, 5);
      return { q: `Which choice of values is a counterexample to the claim: "for real numbers, ${C.claim}"?`, ...res, s: 'Multiplying an inequality by a negative number reverses it: $1<2$ but $-1>-2$.', f: 'Try a negative multiplier.' };
    }
    const badP = r.shuffle(pairs.filter(([a, b]) => C.bad(a, b)))[0]; const good = r.shuffle(pairs.filter(([a, b]) => !C.bad(a, b))).slice(0, 4);
    const fmt = ([a, b]) => M(`a=${a},\\ b=${b}`);
    const res = mc(r, fmt(badP), good.map(fmt), null, 5);
    return { q: `Which pair is a counterexample to the claim: "for real numbers, ${C.claim}"?`, ...res,
      s: `With $a=${badP[0]}$, $b=${badP[1]}$: $a<b$ holds but the conclusion fails. ${C.claim.includes('^2') ? 'Squaring reverses order when negatives are involved.' : 'Reciprocals reverse order only when $a$ and $b$ have the same sign.'}`,
      f: 'Counterexamples to inequality rules almost always involve negative numbers.' };
  } },
  'reason-digit': { unit: 'reason', d: 1, make(r) {
    const b = r.int(2, 9); const n = r.int(2000, 2099);
    let d = 1; for (let i = 0; i < n; i++) d = (d * b) % 10;
    const cyc = []; let x = b % 10; while (!cyc.includes(x)) { cyc.push(x); x = (x * b) % 10; }
    const res = mc(r, M(d), [...new Set([...cyc, 1, 3, 7, 9, 5, 0])].filter((v) => v !== d).map((v) => M(v)), null, 5);
    return { q: `What is the last digit of $${b}^{${n}}$?`, ...res,
      s: `Last digits of powers of ${b} cycle: $${cyc.join(', ')}$ (period ${cyc.length}). ${n} leaves remainder ${n % cyc.length || cyc.length} in that cycle, giving ${d}.`,
      f: 'Find the cycle, then divide the exponent by its length.' };
  } },
  'reason-ie': { unit: 'reason', d: 2, make(r) {
    const [p, q] = r.pick([[2, 3], [2, 5], [3, 5], [3, 4], [4, 6], [2, 7]]); const s = r.pick([5, 7, 11, 10].filter((x) => x !== p && x !== q)); const N = r.pick([60, 100, 120, 150, 200]);
    let cnt = 0; let pq = 0; for (let n = 1; n <= N; n++) { if (n % p === 0 || n % q === 0) { pq++; if (n % s) cnt++; } }
    const res = num(r, cnt, [pq, Math.floor(N / p) + Math.floor(N / q), pq - Math.floor(N / s), N - cnt], 6);
    return { q: `How many integers $n$ with $1\\le n\\le${N}$ are divisible by $${p}$ or $${q}$ but not by $${s}$?`, ...res,
      s: `Divisible by ${p} or ${q}: ${pq} (inclusion–exclusion). Remove those also divisible by ${s}: ${pq - cnt} of them. Answer ${cnt}.`,
      f: 'Inclusion–exclusion twice: once for "or", once for the exclusion.' };
  } },
  // ── Proof ──
  'proof-mod': { unit: 'proof', d: 2, make(r) {
    const m = r.pick([5, 7, 8, 9, 11]);
    const res = [...new Set(Array.from({ length: m }, (_, k) => (k * k) % m))].sort((a, b) => a - b);
    const non = Array.from({ length: m }, (_, k) => k).filter((k) => !res.includes(k));
    const bad = r.pick(non);
    const o = mc(r, M(bad), res.map((v) => M(v)), null, Math.min(5, res.length + 1));
    return { q: `When the square of an integer is divided by $${m}$, which of these remainders is impossible?`, ...o,
      s: `Check $n=0,1,\\dots,${m - 1}$: the squares leave remainders $${res.join(', ')}$ only, since every integer is one of these cases mod ${m}. So $${bad}$ never occurs.`,
      f: `Proof by cases: you only need the ${m} remainders of $n$, not every integer.` };
  } },
  'proof-always': { unit: 'proof', d: 2, make(r) {
    const E = [
      ['n^3-n', (n) => n ** 3 - n], ['n^2+n', (n) => n * n + n], ['n(n+1)(n+2)', (n) => n * (n + 1) * (n + 2)], ['n^5-n', (n) => n ** 5 - n],
      ['n^2+1', (n) => n * n + 1], ['n^2+n+1', (n) => n * n + n + 1], ['n^3+n', (n) => n ** 3 + n], ['2n+1', (n) => 2 * n + 1], ['n^2-1', (n) => n * n - 1], ['n^4-n^2', (n) => n ** 4 - n * n],
    ];
    const k = r.pick([2, 3, 4, 5, 6]);
    const always = (f) => { for (let n = -12; n <= 12; n++) if (f(n) % k !== 0) return false; return true; };
    const yes = E.filter(([, f]) => always(f)); const no = E.filter(([, f]) => !always(f));
    const right = r.pick(yes);
    const o = mc(r, M(right[0]), r.shuffle(no).slice(0, 4).map(([e]) => M(e)), null, 5);
    const ce = (f) => { for (let n = 0; n <= 12; n++) if (f(n) % k !== 0) return n; return null; };
    return { q: `For every integer $n$, which of these is always divisible by $${k}$?`, ...o,
      s: `$${right[0]}$ is divisible by ${k} for every $n$ (factorise it, or check each remainder of $n$ mod ${k}). Each other option fails for some $n$, e.g. ${no.slice(0, 2).map(([e, f]) => `$${e}$ at $n=${ce(f)}$`).join(' and ')}.`,
      f: 'Kill options with small counterexamples first: try $n=0,1,2$. Products of consecutive integers are the usual survivors.' };
  } },
};

export const GEN_BY_UNIT = Object.entries(GENERATORS).reduce((m, [k, g]) => { (m[g.unit] ||= []).push(k); return m; }, {});

export function generate(key, seed) {
  const g = GENERATORS[key]; if (!g) return null;
  const q = g.make(rng(seed));
  return { id: `g:${key}:${seed}`, unit: g.unit, d: g.d, gen: true, ...q };
}
export function fromId(id) { const [, key, seed] = id.split(':'); return generate(key, +seed); }
export function freshFor(unit, n, seedBase = Date.now()) {
  const keys = GEN_BY_UNIT[unit] || []; if (!keys.length) return [];
  return Array.from({ length: n }, (_, i) => generate(keys[i % keys.length], (seedBase + i * 7919) >>> 0));
}
