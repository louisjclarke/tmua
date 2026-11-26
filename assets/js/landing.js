import { CONVERSIONS } from './data/papers.js';

// The live thing: a raw mark out of 40 converted on a real year's official table.
const raw = document.getElementById('raw');
const out = document.getElementById('scoreOut');
const rawOut = document.getElementById('rawOut');
let year = 2023;
const draw = () => { const r = +raw.value; rawOut.textContent = r; out.textContent = CONVERSIONS[year][r].toFixed(1); };
raw.addEventListener('input', draw);
document.querySelectorAll('.years button').forEach((b) => b.addEventListener('click', () => {
  year = +b.dataset.y;
  document.querySelectorAll('.years button').forEach((x) => x.setAttribute('aria-selected', x === b));
  draw();
}));
draw();

// Switch bands.
document.querySelectorAll('.band').forEach((band) => {
  const sw = band.querySelector('.switch');
  sw.addEventListener('click', () => { const on = !band.classList.contains('on'); band.classList.toggle('on', on); sw.setAttribute('aria-checked', on); });
});

// Index with preview: point at a row, its screen appears in the frame.
const prev = document.getElementById('prev');
const rows = document.querySelectorAll('.rows a');
let current = rows[0];
const show = (a) => {
  if (a === current) return; current = a;
  rows.forEach((r) => { r.classList.toggle('active', r === a); r.parentElement.classList.toggle('active', r === a); });
  prev.classList.add('fade');
  setTimeout(() => { prev.src = a.dataset.img; prev.alt = `Preview: ${a.textContent}`; prev.classList.toggle('contain', a.dataset.fit === 'contain'); prev.classList.remove('fade'); }, 120);
};
rows[0]?.classList.add('active'); rows[0]?.parentElement.classList.add('active');
rows.forEach((a) => { a.addEventListener('mouseenter', () => show(a)); a.addEventListener('focus', () => show(a)); });

// Default test date: about six weeks away.
const td = document.getElementById('testdate');
if (td && !td.value) { const d = new Date(Date.now() + 42 * 864e5); td.value = d.toISOString().slice(0, 10); td.min = new Date().toISOString().slice(0, 10); }

// Section entrances: parts arrive in order, once. Content is visible if this never runs.
const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 }) : null;
document.querySelectorAll('.reveal').forEach((el, i) => {
  const sibs = [...el.parentElement.querySelectorAll(':scope > .reveal')];
  el.style.setProperty('--d', `${Math.max(0, sibs.indexOf(el)) * 0.08}s`);
  if (io) io.observe(el); else el.classList.add('in');
});
document.querySelectorAll('.band, .faq details, .rows li').forEach((el) => { el.classList.add('reveal'); if (io) io.observe(el); else el.classList.add('in'); });
