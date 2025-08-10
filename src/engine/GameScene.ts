import { Engine, Scene } from '@babylonjs/core';
import { createRoom, Room } from './Room.js';
import { createPlayer, Player } from './Player.js';

type GameSceneState = {
  engine: Engine;
  scene: Scene;
  room: Room;
  player: Player;
  resizeHandler: () => void;
};

export const createGameScene = (canvas: HTMLCanvasElement): GameSceneState => {
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);

  const room = createRoom({ 
    scene, 
    config: {
      width: 20,
      depth: 10,
      height: 4,
      position: { x: 0, y: 0, z: 0 },
      lights: [
        { relativePosition: { x: 0, y: 2, z: 0 } },
        { relativePosition: { x: -3, y: 2, z: -3 } },
      ],
    },
  });
  const player = createPlayer({ 
    canvas, 
    scene, 
    config: {
      position: { x: 0, y: 2, z: 0 },
    },
  });

  const resizeHandler = (): void => {
    engine.resize();
  };

  window.addEventListener('resize', resizeHandler);

  return { engine, scene, room, player, resizeHandler };
};

export const runGameLoop = (gameState: GameSceneState): void => {
  gameState.engine.runRenderLoop(() => {
    gameState.scene.render();
  });
};

export const destroyScene = (gameState: GameSceneState): void => {
  window.removeEventListener('resize', gameState.resizeHandler);
  gameState.player.camera.cleanup();
  gameState.scene.dispose();
  gameState.engine.dispose();
};
