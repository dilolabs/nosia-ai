// Central motion state shared by every scene module.
// html[data-motion] is first set by the inline script in _includes/head.html.
const KEY = 'nosia-motion';
const root = document.documentElement;
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set();
const state = { reduced: reducedQuery.matches, paused: readPaused() };

function readPaused() {
  try { return sessionStorage.getItem(KEY) === 'paused'; } catch (error) { return false; }
}

function writePaused(paused) {
  try {
    if (paused) sessionStorage.setItem(KEY, 'paused');
    else sessionStorage.removeItem(KEY);
  } catch (error) { /* Blocked storage: the choice lasts for this page only. */ }
}

export function motionState() {
  return { reduced: state.reduced, paused: state.paused, still: state.reduced || state.paused };
}

export function onMotionChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setPaused(paused) {
  state.paused = paused;
  writePaused(paused);
  publish();
}

function publish() {
  root.dataset.motion = state.reduced ? 'reduced' : state.paused ? 'paused' : 'full';
  const snapshot = motionState();
  listeners.forEach(listener => listener(snapshot));
}

export function initMotion() {
  reducedQuery.addEventListener('change', event => {
    state.reduced = event.matches;
    publish();
  });
  document.querySelectorAll('[data-motion-toggle]').forEach(button => {
    button.addEventListener('click', () => setPaused(!state.paused));
    listeners.add(({ reduced, paused }) => {
      button.hidden = reduced;
      button.setAttribute('aria-pressed', String(paused));
    });
  });
  publish();
}
