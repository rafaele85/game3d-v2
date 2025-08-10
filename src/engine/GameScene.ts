import { Engine, Scene } from '@babylonjs/core';
import { createLevel, Level, LevelConfig } from './Level.js';
import { createPlayer, Player } from './Player.js';

const LEVEL_CONFIG: LevelConfig = {
  rooms: [
    {
      name: 'main-hall',
      width: 20,
      depth: 10,
      height: 4,
      position: { x: 0, y: 0, z: 0 },
      lights: [
        { relativeDirection: { x: 0, y: 2, z: 0 } },
        { relativeDirection: { x: -3, y: 2, z: -3 } },
      ],
      wallColor: { r: 0, g: 0, b: 1 },
    },
    {
      name: 'side-room',
      width: 8,
      depth: 8,
      height: 3,
      position: { x: 25, y: 0, z: 0 },
      lights: [
        { relativeDirection: { x: 0, y: 1, z: 0 } },
        { relativeDirection: { x: 2, y: 1, z: 2 } },
        { relativeDirection: { x: -2, y: 1, z: -2 } },
      ],
      wallColor: { r: 1, g: 0, b: 0 },
    },
  ],
  playerStartingRoom: 'main-hall',
};

type GameSceneState = {
  engine: Engine;
  scene: Scene;
  level: Level;
  player: Player;
  resizeHandler: () => void;
  lastFrameTime: number;
};

export const createGameScene = (canvas: HTMLCanvasElement): GameSceneState => {
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);

  const level = createLevel({
    scene,
    config: LEVEL_CONFIG,
  });
  const player = createPlayer({ 
    canvas, 
    scene, 
    config: {
      startingPlayerRoom: level.config.playerStartingRoom,
    },
    level,
  });

  const resizeHandler = (): void => {
    engine.resize();
  };

  window.addEventListener('resize', resizeHandler);

  const lastFrameTime = performance.now();
  const gameState = { engine, scene, level, player, resizeHandler, lastFrameTime };
  return gameState;
};

export const runGameLoop = (gameState: GameSceneState): void => {
  gameState.engine.runRenderLoop(() => {
    const currentTime = performance.now();
    const deltaTimeMs = currentTime - gameState.lastFrameTime;
    const MILLISECONDS_TO_SECONDS = 1000;
    const deltaTime = deltaTimeMs / MILLISECONDS_TO_SECONDS;
    gameState.lastFrameTime = currentTime;
    
    gameState.player.update(deltaTime);
    gameState.scene.render();
  });
};

export const destroyScene = (gameState: GameSceneState): void => {
  window.removeEventListener('resize', gameState.resizeHandler);
  gameState.player.cleanup();
  gameState.scene.dispose();
  gameState.engine.dispose();
};
