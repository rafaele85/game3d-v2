import { Engine, Scene, MeshBuilder } from '@babylonjs/core';
import { createCamera } from './Camera.js';
import { createHemisphericLight } from './Light.js';

const BOX_SIZE = 2;
const BOX_Y_POSITION = 1;
const GROUND_WIDTH = 6;
const GROUND_HEIGHT = 6;

interface GameSceneState {
  engine: Engine;
  scene: Scene;
  resizeHandler: () => void;
}

export const createGameScene = (canvas: HTMLCanvasElement): GameSceneState => {
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);

  createCamera(canvas, scene);
  createHemisphericLight(scene);

  const box = MeshBuilder.CreateBox('box', { size: BOX_SIZE }, scene);
  box.position.y = BOX_Y_POSITION;

  MeshBuilder.CreateGround('ground', { width: GROUND_WIDTH, height: GROUND_HEIGHT }, scene);

  const resizeHandler = (): void => {
    engine.resize();
  };

  window.addEventListener('resize', resizeHandler);

  return { engine, scene, resizeHandler };
};

export const runGameLoop = (gameState: GameSceneState): void => {
  gameState.engine.runRenderLoop(() => {
    gameState.scene.render();
  });
};

export const destroyScene = (gameState: GameSceneState): void => {
  window.removeEventListener('resize', gameState.resizeHandler);
  gameState.scene.dispose();
  gameState.engine.dispose();
};
