import { motionState, onMotionChange } from './motion.js';

// ?demo-speed=8 accelerates the timeline for tests and reviews.
const speed = Number(new URLSearchParams(location.search).get('demo-speed')) || 1;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms / speed));

export function initDemo() {
  const figure = document.querySelector('[data-demo]');
  if (!figure) return;
  const app = figure.querySelector('[data-app]');
  const typed = app.querySelector('[data-app-typed]');
  const answer = app.querySelector('[data-app-answer]');
  const phaseTitle = app.querySelector('[data-app-phase-title]');
  const phaseDetail = app.querySelector('[data-app-phase-detail]');
  const replay = figure.querySelector('[data-demo-replay]');
  const question = typed.textContent;
  const reply = answer.textContent;
  const phases = JSON.parse(figure.dataset.phases || '[]');
  let run = 0;

  function finish() {
    run += 1;
    typed.textContent = question;
    answer.textContent = reply;
    app.dataset.state = 'done';
    delete figure.dataset.docs;
    figure.dataset.demoState = 'done';
    replay.hidden = motionState().still;
  }

  async function play() {
    const id = ++run;
    const current = () => id === run;
    replay.hidden = true;
    figure.dataset.demoState = 'playing';
    typed.textContent = '';
    answer.textContent = '';
    app.dataset.state = 'idle';
    await wait(700);
    if (!current()) return;
    app.dataset.state = 'typing';
    for (const character of question) {
      typed.textContent += character;
      await wait(28 + Math.random() * 40);
      if (!current()) return;
    }
    app.dataset.state = 'typed';
    await wait(450);
    if (!current()) return;
    app.dataset.state = 'sent';
    figure.dataset.docs = 'absorbed';
    await wait(500);
    for (const phase of phases) {
      if (!current()) return;
      phaseTitle.textContent = phase.title;
      phaseDetail.textContent = phase.detail;
      app.dataset.state = 'thinking';
      await wait(900);
    }
    if (!current()) return;
    app.dataset.state = 'answering';
    for (const word of reply.split(' ')) {
      answer.textContent += (answer.textContent ? ' ' : '') + word;
      await wait(45 + Math.random() * 45);
      if (!current()) return;
    }
    finish();
  }

  app.dataset.demoReady = '';
  replay.addEventListener('click', () => {
    if (!motionState().still) play();
  });
  onMotionChange(({ still }) => {
    if (still) finish();
    else if (figure.dataset.demoState === 'done') replay.hidden = false;
  });
  if (motionState().still) {
    finish();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    if (!motionState().still) play();
  }, { threshold: .35 });
  observer.observe(figure);
}
