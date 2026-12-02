// The seal stage's entry: js/stage/seal.js after scripts/bundle.mjs. main.js imports it only when motion is allowed
// and WebGL 2 exists; three.js and the GLBs are fetched from inside mountStage, when the stage is near.
import { mountStage } from '../fathom/stage.js';
import * as seal from './scene.js';

const root = document.querySelector('[data-stage="seal"]');
if (root) window.__sealStage = mountStage(root, seal);
