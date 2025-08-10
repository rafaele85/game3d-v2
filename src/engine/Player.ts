import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';
import { createCamera } from './Camera.js';
import { Level, findRoomByName } from './Level.js';
import { createInputManager, InputManager } from './InputManager.js';
import { checkCollision } from './CollisionDetection.js';
import { Room, WALL_THICKNESS, WALL_SPACING } from './Room.js';

type CameraWithCleanup = UniversalCamera & {
  cleanup: () => void,
};

export type PlayerConfig = {
  startingPlayerRoom: string,
};

export type Player = {
  config: PlayerConfig,
  camera: CameraWithCleanup,
  position: Vector3,
  inputManager: InputManager,
  currentRoom: Room,
  update: (deltaTime: number) => void,
  cleanup: () => void,
};

type CreatePlayerParams = {
  canvas: HTMLCanvasElement,
  scene: Scene,
  config: PlayerConfig,
  level: Level,
};

const PLAYER_HEIGHT_ABOVE_FLOOR = 2;
const MOVEMENT_SPEED = 5;

type UpdatePlayerParams = {
  player: Player,
  deltaTime: number,
};

export const updatePlayer = ({ player, deltaTime }: UpdatePlayerParams) => {
  const moveDistance = MOVEMENT_SPEED * deltaTime;
  
  if (player.inputManager.state.forward) {
    const forward = player.camera.getForwardRay().direction;
    const horizontalForward = new Vector3(forward.x, 0, forward.z);
    horizontalForward.normalize();
    const movement = horizontalForward.scale(moveDistance);
    const newPosition = player.position.add(movement);
    
    const collision = checkCollision({
      newPosition: newPosition,
      roomPosition: player.currentRoom.position,
      roomWidth: player.currentRoom.config.width,
      roomDepth: player.currentRoom.config.depth,
      roomDoorways: player.currentRoom.config.doorways,
    });
    
    player.position.copyFrom(collision.correctedPosition);
    player.camera.position.copyFrom(player.position);
  }
  
  if (player.inputManager.state.backward) {
    const forward = player.camera.getForwardRay().direction;
    const horizontalForward = new Vector3(forward.x, 0, forward.z);
    horizontalForward.normalize();
    const movement = horizontalForward.scale(moveDistance);
    const newPosition = player.position.subtract(movement);
    
    const collision = checkCollision({
      newPosition: newPosition,
      roomPosition: player.currentRoom.position,
      roomWidth: player.currentRoom.config.width,
      roomDepth: player.currentRoom.config.depth,
      roomDoorways: player.currentRoom.config.doorways,
    });
    
    player.position.copyFrom(collision.correctedPosition);
    player.camera.position.copyFrom(player.position);
  }
  
  if (player.inputManager.state.left) {
    const right = Vector3.Cross(player.camera.getForwardRay().direction, Vector3.Up());
    const horizontalRight = new Vector3(right.x, 0, right.z);
    horizontalRight.normalize();
    const movement = horizontalRight.scale(moveDistance);
    const newPosition = player.position.add(movement);
    
    const collision = checkCollision({
      newPosition: newPosition,
      roomPosition: player.currentRoom.position,
      roomWidth: player.currentRoom.config.width,
      roomDepth: player.currentRoom.config.depth,
      roomDoorways: player.currentRoom.config.doorways,
    });
    
    player.position.copyFrom(collision.correctedPosition);
    player.camera.position.copyFrom(player.position);
  }
  
  if (player.inputManager.state.right) {
    const right = Vector3.Cross(player.camera.getForwardRay().direction, Vector3.Up());
    const horizontalRight = new Vector3(right.x, 0, right.z);
    horizontalRight.normalize();
    const movement = horizontalRight.scale(moveDistance);
    const newPosition = player.position.subtract(movement);
    
    const collision = checkCollision({
      newPosition: newPosition,
      roomPosition: player.currentRoom.position,
      roomWidth: player.currentRoom.config.width,
      roomDepth: player.currentRoom.config.depth,
      roomDoorways: player.currentRoom.config.doorways,
    });
    
    player.position.copyFrom(collision.correctedPosition);
    player.camera.position.copyFrom(player.position);
  }
};

type CheckRoomTransitionParams = {
  player: Player,
  level: Level,
};

export const checkRoomTransition = ({ player, level }: CheckRoomTransitionParams) => {
  const effectiveWallThickness = WALL_THICKNESS + WALL_SPACING / 2;
  const pos = player.position;
  
  const isInsideRoom = (room: Room) => {
    const minX = room.position.x - room.config.width / 2 + effectiveWallThickness;
    const maxX = room.position.x + room.config.width / 2 - effectiveWallThickness;
    const minZ = room.position.z - room.config.depth / 2 + effectiveWallThickness;
    const maxZ = room.position.z + room.config.depth / 2 - effectiveWallThickness;
    
    const insideX = pos.x >= minX && pos.x <= maxX;
    const insideZ = pos.z >= minZ && pos.z <= maxZ;
    
    const inside = insideX && insideZ;
    return inside;
  };
  
  if (isInsideRoom(player.currentRoom)) {
    return;
  }
  
  const newRoom = level.rooms.find((room) => isInsideRoom(room));
  if (newRoom) {
    player.currentRoom = newRoom;
  }
};

export const createPlayer = ({ canvas, scene, config, level }: CreatePlayerParams) => {
  const startingRoom = findRoomByName(level, config.startingPlayerRoom);
  if (!startingRoom) {
    throw new Error(`Starting room '${config.startingPlayerRoom}' not found in level`);
  }
  
  // Position player at center of room, 2m above floor
  const position = new Vector3(
    startingRoom.position.x,
    startingRoom.position.y + PLAYER_HEIGHT_ABOVE_FLOOR,
    startingRoom.position.z,
  );
  
  const camera = createCamera({ canvas, scene, position });
  const inputManager = createInputManager();
  
  const player = { config, camera, position, inputManager, currentRoom: startingRoom, update: () => {}, cleanup: () => {} };
  
  const update = (deltaTime: number) => {
    updatePlayer({ player, deltaTime });
    checkRoomTransition({ player, level });
  };
  
  const cleanup = () => {
    inputManager.cleanup();
    camera.cleanup();
  };
  
  const playerInstance = { config, camera, position, inputManager, currentRoom: startingRoom, update, cleanup };
  return playerInstance;
};
