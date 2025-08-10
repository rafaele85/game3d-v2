import { createGameScene, runGameLoop, destroyScene } from './engine/GameScene.js';

const canvas = document.getElementById('gameCanvas');

if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Canvas element not found');
}

const gameState = createGameScene(canvas);
runGameLoop(gameState);

window.addEventListener('beforeunload', () => {
  destroyScene(gameState);
});
