// Progressive scenes of the Nosia public site. Each module returns early when its markup is absent.
import { initMotion } from './motion.js';

initMotion();
document.documentElement.dataset.scenes = 'ready';
