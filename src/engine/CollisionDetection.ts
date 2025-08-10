import { Vector3 } from '@babylonjs/core';
import { WALL_THICKNESS } from './Room.js';

const PLAYER_RADIUS = 0.25;

export type CollisionResult = {
  canMove: boolean,
  correctedPosition: Vector3,
};

type CheckCollisionParams = {
  newPosition: Vector3,
  roomPosition: { x: number, y: number, z: number },
  roomWidth: number,
  roomDepth: number,
};

export const checkCollision = ({ newPosition, roomPosition, roomWidth, roomDepth }: CheckCollisionParams): CollisionResult => {
  const wallInnerMinX = roomPosition.x - roomWidth / 2 + WALL_THICKNESS;
  const wallInnerMaxX = roomPosition.x + roomWidth / 2 - WALL_THICKNESS;
  const wallInnerMinZ = roomPosition.z - roomDepth / 2 + WALL_THICKNESS;
  const wallInnerMaxZ = roomPosition.z + roomDepth / 2 - WALL_THICKNESS;
  
  const correctedPosition = newPosition.clone();
  let hasCollision = false;
  
  // Check X boundaries (left/right walls)
  if (newPosition.x - PLAYER_RADIUS < wallInnerMinX) {
    correctedPosition.x = wallInnerMinX + PLAYER_RADIUS;
    hasCollision = true;
  } else if (newPosition.x + PLAYER_RADIUS > wallInnerMaxX) {
    correctedPosition.x = wallInnerMaxX - PLAYER_RADIUS;
    hasCollision = true;
  }
  
  // Check Z boundaries (front/back walls)
  if (newPosition.z - PLAYER_RADIUS < wallInnerMinZ) {
    correctedPosition.z = wallInnerMinZ + PLAYER_RADIUS;
    hasCollision = true;
  } else if (newPosition.z + PLAYER_RADIUS > wallInnerMaxZ) {
    correctedPosition.z = wallInnerMaxZ - PLAYER_RADIUS;
    hasCollision = true;
  }
  
  const canMove = !hasCollision;
  
  return { canMove, correctedPosition };
};
