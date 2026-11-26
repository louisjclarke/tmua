// Small UI helpers shared by every view.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const LETTERS = 'ABCDEFGH'.split('');

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Escape < and > inside $...$ so they can't be parsed as HTML tags, e.g. $-1<x<1$.
export function T(s) {
  return String(s ?? '').replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g, (m) => m.replace(/</g, '\\lt ').replace(/>/g, '\\gt '));
}

export function math(el) {
  if (!el || !window.renderMathInElement) return;
  window.renderMathInElement(el, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
    ],
    throwOnError: false,
  });
}

export function fmtClock(totalSecs) {
  const s = Math.max(0, Math.floor(totalSecs));
  const m = Math.floor(s / 60); const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function fmtDate(iso, opts = { day: 'numeric', month: 'short' }) {
  return new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('en-GB', opts);
}

export function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

export function ring(pct, level) {
  const r = 15; const c = 2 * Math.PI * r; const p = pct == null ? 0 : pct / 100;
  return `<svg class="ring lvl${level}" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="${r}" class="ring-bg"/><circle cx="18" cy="18" r="${r}" class="ring-fg" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 18 18)"/></svg>`;
}

// In-page confirmation dialog (no blocking browser dialogs).
export function ask(message, { yes = 'Continue', no = 'Cancel', danger = false } = {}) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'ask';
    d.innerHTML = `<p>${esc(message)}</p><div class="row gap"><button class="btn ${danger ? 'no' : 'primary'}" value="y">${esc(yes)}</button><button class="btn quiet" value="n">${esc(no)}</button></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { d.close(); resolve(b.value === 'y'); } });
    d.addEventListener('cancel', () => resolve(false));
    d.addEventListener('close', () => d.remove());
    d.showModal(); d.querySelector('button').focus();
  });
}

// Lozenge: the pencil-filled answer mark used for every choice.
export function lozenge(letter, { selected = false, state = '' } = {}) {
  return `<span class="loz ${selected ? 'on' : ''} ${state}" aria-hidden="true"><span>${letter}</span></span>`;
}
