import { motionState } from './motion.js';

// Chapter → state of the recreated app (see the state machine in scenes.css).
const STATES = { 1: 'typed', 2: 'thinking', 3: 'done', 4: 'done' };

export function initStory() {
  const story = document.querySelector('[data-story]');
  if (!story || motionState().reduced) return;
  const app = story.querySelector('[data-app]');
  const show = chapter => {
    story.dataset.chapter = chapter;
    if (app) app.dataset.state = STATES[chapter] || 'done';
  };
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => show(entry.target.dataset.chapterStep));
  }, { rootMargin: '-45% 0px -45% 0px' });
  story.querySelectorAll('[data-chapter-step]').forEach(step => observer.observe(step));
  show('1');
  story.dataset.storyReady = '';
}
