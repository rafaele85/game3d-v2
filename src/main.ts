import { createGameScene, runGameLoop, destroyScene } from './engine/GameScene.js';

const initializeGame = async () => {
  const canvas = document.getElementById('gameCanvas');

  if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error('Canvas element not found');
  }

  const gameState = await createGameScene(canvas);
  runGameLoop(gameState);

  window.addEventListener('beforeunload', () => {
    destroyScene(gameState);
  });
};

initializeGame().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Failed to initialize game:', error);
});
