import {makeProject} from '@motion-canvas/core';
import workerScene from './scenes/worker-scene?scene';
import './fonts.css';

export default makeProject({
  scenes: [workerScene],
});
