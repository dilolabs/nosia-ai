import { motionState } from './motion.js';

// Elements marked [data-reveal] appear once; [data-words] light up word by word while scrolling.
export function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  const blocks = [...document.querySelectorAll('[data-words]')];
  if (motionState().still) {
    items.forEach(item => item.classList.add('is-revealed'));
    blocks.forEach(block => block.classList.add('is-complete'));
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
  blocks.forEach(trackWords);
}

function trackWords(block) {
  const words = [...block.querySelectorAll('.word')];
  let lit = 0;
  let scheduled = false;
  const update = () => {
    scheduled = false;
    const box = block.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight * .85 - box.top) / (box.height + innerHeight * .35)));
    lit = Math.max(lit, Math.ceil(progress * words.length));
    words.forEach((word, index) => word.classList.toggle('is-lit', index < lit));
    if (lit >= words.length) {
      block.classList.add('is-complete');
      removeEventListener('scroll', schedule);
    }
  };
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, { passive: true });
  update();
}
