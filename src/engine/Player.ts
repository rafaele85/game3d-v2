import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';
import { createCamera } from './Camera.js';
import { Level, findRoomByName } from './Level.js';
import { createInputManager, InputManager } from './InputManager.js';
import { checkCollision } from './CollisionDetection.js';
import { Room } from './Room.js';
import { createPlayerMesh, PlayerMesh } from './PlayerMesh.js';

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
  mesh: PlayerMesh,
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
  
  // Sync player mesh rotation with camera rotation (left/right only)
  player.mesh.root.rotation.y = player.camera.rotation.y;
  
  // Sync player mesh position with camera/player position (X and Z only, keep Y fixed)
  player.mesh.root.position.x = player.position.x;
  player.mesh.root.position.z = player.position.z;
  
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

export const checkRoomTransition = (params: CheckRoomTransitionParams) => {
  const { player, level } = params;
  const { position: pos } = player;
  const { bounds } = player.currentRoom;
  
  // Fast early return: check if player is still inside current room using cached bounds
  if (pos.x >= bounds.minX && pos.x <= bounds.maxX && pos.z >= bounds.minZ && pos.z <= bounds.maxZ) {
    return;
  }
  
  // Player is outside current room, check all rooms for transition
  const newRoom = level.rooms.find((room) => 
    pos.x >= room.bounds.minX && pos.x <= room.bounds.maxX && 
    pos.z >= room.bounds.minZ && pos.z <= room.bounds.maxZ,
  );
  
  if (newRoom) {
    player.currentRoom = newRoom;
  }
};

export const updatePlayerWrapper = (params: { player: Player, deltaTime: number, level: Level }) => {
  const { player, deltaTime, level } = params;
  updatePlayer({ player, deltaTime });
  checkRoomTransition({ player, level });
};

export const cleanupPlayer = (player: Player) => {
  player.inputManager.cleanup();
  player.camera.cleanup();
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
  
  // Create player mesh at center of main-hall (0, 0, 0)
  const meshPosition = new Vector3(0, 0, 0);
  const mesh = createPlayerMesh({ scene, position: meshPosition });
  
  const playerInstance = { config, camera, position, inputManager, currentRoom: startingRoom, mesh };
  return playerInstance;
};
