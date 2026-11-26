// Question runner used by unit practice, review and the diagnostic.
import { esc, math, LETTERS, lozenge, fmtClock, T } from './ui.js';
import { logMinutes } from './store.js';

const PACE = 225; // 3 min 45 s per question in the real test

export function runQuiz(root, questions, { mode = 'practice', title = '', onAnswer, onFinish } = {}) {
  let i = 0; let chosen = null; let checked = false; let t0 = Date.now(); let tick;
  const results = [];
  const instant = mode !== 'diagnostic';

  function render() {
    clearInterval(tick);
    const q = questions[i];
    chosen = null; checked = false; t0 = Date.now();
    root.innerHTML = `
      <div class="quiz">
        <div class="quiz-head">
          <span class="quiz-title">${esc(title)}</span>
          <span class="quiz-count">Question ${i + 1} of ${questions.length}</span>
          <span class="quiz-clock" aria-live="off"><span id="qclock">0:00</span><span class="pace" id="qpace">target 3:45</span></span>
        </div>
        <div class="progress-rule"><span style="width:${(100 * i) / questions.length}%"></span></div>
        <article class="sheet qcard">
          <div class="qtext">${T(q.q)}</div>
          <div class="opts" role="radiogroup" aria-label="Answer options">
            ${q.o.map((o, k) => `<button class="opt" role="radio" aria-checked="false" data-k="${k}">${lozenge(LETTERS[k])}<span class="opt-text">${T(o)}</span><span class="mark" aria-hidden="true"></span></button>`).join('')}
          </div>
          <div class="qactions">
            <button class="btn primary" id="check" disabled>${instant ? 'Check answer' : 'Lock in answer'}</button>
            ${instant ? '' : '<button class="btn quiet" id="skip">I don\'t know</button>'}
          </div>
          <div class="feedback" id="fb" aria-live="polite"></div>
        </article>
        <p class="kbd-hint">Keys: <kbd>A</kbd>–<kbd>${LETTERS[q.o.length - 1]}</kbd> to choose, <kbd>Enter</kbd> to ${instant ? 'check and continue' : 'lock in'}.</p>
      </div>`;
    math(root);
    tick = setInterval(() => {
      const s = (Date.now() - t0) / 1000;
      const c = root.querySelector('#qclock'); if (!c) return clearInterval(tick);
      c.textContent = fmtClock(s);
      root.querySelector('#qpace').classList.toggle('over', s > PACE);
    }, 500);
    root.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => choose(+b.dataset.k)));
    root.querySelector('#check').addEventListener('click', () => (checked ? next() : check()));
    root.querySelector('#skip')?.addEventListener('click', () => { chosen = -1; check(); });
  }

  function choose(k) {
    if (checked) return;
    chosen = k;
    root.querySelectorAll('.opt').forEach((b) => {
      const on = +b.dataset.k === k; b.setAttribute('aria-checked', on); b.querySelector('.loz').classList.toggle('on', on);
    });
    root.querySelector('#check').disabled = false;
  }

  function check() {
    if (chosen === null) return;
    clearInterval(tick);
    const q = questions[i]; const secs = (Date.now() - t0) / 1000; const correct = chosen === q.a;
    checked = true; results.push({ qid: q.id, unit: q.unit, correct, secs, chosen });
    logMinutes(secs / 60);
    onAnswer?.(q, correct, secs);
    if (!instant) return next();
    root.querySelectorAll('.opt').forEach((b) => {
      const k = +b.dataset.k; b.disabled = true;
      if (k === q.a) b.classList.add('right');
      if (k === chosen && !correct) b.classList.add('wrong');
    });
    const fb = root.querySelector('#fb');
    fb.innerHTML = `
      <p class="verdict ${correct ? 'ok' : 'no'}">${correct ? 'Correct.' : `Not this time. The answer is ${LETTERS[q.a]}.`} <span class="muted">${fmtClock(secs)}${secs > PACE ? ', slower than exam pace' : ''}</span></p>
      <div class="sol"><h4>Worked solution</h4><p>${T(q.s)}</p></div>
      ${q.f ? `<div class="sol fast"><h4>Fast route</h4><p>${T(q.f)}</p></div>` : ''}
      ${correct ? '' : '<p class="muted small">This question is now in your review queue. It will come back tomorrow.</p>'}`;
    math(fb);
    const btn = root.querySelector('#check'); btn.textContent = i + 1 < questions.length ? 'Next question' : 'See results'; btn.focus();
  }

  function next() {
    i++;
    if (i < questions.length) render();
    else { clearInterval(tick); document.removeEventListener('keydown', onKey); onFinish?.(results); }
  }

  function onKey(e) {
    if (!root.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.target.closest('input,textarea,select')) return;
    const q = questions[i]; if (!q) return;
    const k = LETTERS.indexOf(e.key.toUpperCase());
    if (k >= 0 && k < q.o.length && !e.metaKey && !e.ctrlKey) { choose(k); e.preventDefault(); }
    else if (e.key === 'Enter') { const b = root.querySelector('#check'); if (b && !b.disabled) { b.click(); e.preventDefault(); } }
  }
  document.addEventListener('keydown', onKey);
  render();
}
