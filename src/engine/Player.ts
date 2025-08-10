import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';
import { createCamera } from './Camera.js';
import { Level, findRoomByName } from './Level.js';
import { createInputManager, InputManager } from './InputManager.js';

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
  inputManager: InputManager;
  update: (deltaTime: number) => void;
  cleanup: () => void;
};

type CreatePlayerParams = {
  canvas: HTMLCanvasElement;
  scene: Scene;
  config: PlayerConfig;
  level: Level;
};

const PLAYER_HEIGHT_ABOVE_FLOOR = 2;
const MOVEMENT_SPEED = 5;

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
  const inputManager = createInputManager();
  
  const update = (deltaTime: number): void => {
    const moveDistance = MOVEMENT_SPEED * deltaTime;
    
    if (inputManager.state.forward) {
      const forward = camera.getForwardRay().direction;
      const horizontalForward = new Vector3(forward.x, 0, forward.z);
      horizontalForward.normalize();
      const movement = horizontalForward.scale(moveDistance);
      position.addInPlace(movement);
      camera.position.copyFrom(position);
    }
    
    if (inputManager.state.backward) {
      const forward = camera.getForwardRay().direction;
      const horizontalForward = new Vector3(forward.x, 0, forward.z);
      horizontalForward.normalize();
      const movement = horizontalForward.scale(moveDistance);
      position.subtractInPlace(movement);
      camera.position.copyFrom(position);
    }
    
    if (inputManager.state.left) {
      const right = Vector3.Cross(camera.getForwardRay().direction, Vector3.Up());
      const horizontalRight = new Vector3(right.x, 0, right.z);
      horizontalRight.normalize();
      const movement = horizontalRight.scale(moveDistance);
      position.addInPlace(movement);
      camera.position.copyFrom(position);
    }
    
    if (inputManager.state.right) {
      const right = Vector3.Cross(camera.getForwardRay().direction, Vector3.Up());
      const horizontalRight = new Vector3(right.x, 0, right.z);
      horizontalRight.normalize();
      const movement = horizontalRight.scale(moveDistance);
      position.subtractInPlace(movement);
      camera.position.copyFrom(position);
    }
  };
  
  const cleanup = (): void => {
    inputManager.cleanup();
    camera.cleanup();
  };
  
  return { config, camera, position, inputManager, update, cleanup };
};
