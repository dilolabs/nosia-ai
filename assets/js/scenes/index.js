// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';
import { initReveal } from './reveal.js';
import { initSpotlight } from './spotlight.js';
import { initToc } from './toc.js';
import { initDemo } from './demo.js';
import { initStory } from './story.js';
import { initAurora } from './aurora.js';

initMotion();
initReveal();
initSpotlight();
initToc();
initDemo();
initStory();
initAurora();
document.documentElement.dataset.scenes = 'ready';
