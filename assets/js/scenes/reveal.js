import { motionState } from './motion.js';

// Elements marked [data-reveal] appear once, the first time they enter the viewport.
export function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (motionState().still) {
    items.forEach(item => item.classList.add('is-revealed'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: .2 });
  items.forEach(item => observer.observe(item));
}
