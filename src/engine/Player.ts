import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';
import { createCamera } from './Camera.js';
import { Level, findRoomByName } from './Level.js';

type CameraWithCleanup = UniversalCamera & {
  cleanup: () => void;
};

export type PlayerConfig = {
  startingPlayerRoom: string;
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
  level: Level;
};

const PLAYER_HEIGHT_ABOVE_FLOOR = 2;

export const createPlayer = ({ canvas, scene, config, level }: CreatePlayerParams) => {
  const startingRoom = findRoomByName(level, config.startingPlayerRoom);
  if (!startingRoom) {
    throw new Error(`Starting room '${config.startingPlayerRoom}' not found in level`);
  }
  
  // Position player at center of room, 2m above floor
  const position = new Vector3(
    startingRoom.config.position.x,
    startingRoom.config.position.y + PLAYER_HEIGHT_ABOVE_FLOOR,
    startingRoom.config.position.z,
  );
  
  const camera = createCamera({ canvas, scene, position });
  
  return { config, camera, position };
};
