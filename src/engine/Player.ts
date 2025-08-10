import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';
import { createCamera } from './Camera.js';

type CameraWithCleanup = UniversalCamera & {
  cleanup: () => void;
};

export type PlayerConfig = {
  position: {
    x: number;
    y: number;
    z: number;
  };
};

export type Player = {
  config: PlayerConfig;
  camera: CameraWithCleanup;
  position: Vector3;
};

type CreatePlayerParams = {
  canvas: HTMLCanvasElement;
  scene: Scene;
  config: PlayerConfig;
};

export const createPlayer = ({ canvas, scene, config }: CreatePlayerParams) => {
  const position = new Vector3(config.position.x, config.position.y, config.position.z);
  const camera = createCamera({ canvas, scene, position });
  
  return { config, camera, position };
};
