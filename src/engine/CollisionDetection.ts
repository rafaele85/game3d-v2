import { Vector3 } from '@babylonjs/core';
import { WALL_THICKNESS, WALL_SPACING } from './Room.js';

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
  const effectiveWallThickness = WALL_THICKNESS + WALL_SPACING / 2;
  const wallInnerMinX = roomPosition.x - roomWidth / 2 + effectiveWallThickness;
  const wallInnerMaxX = roomPosition.x + roomWidth / 2 - effectiveWallThickness;
  const wallInnerMinZ = roomPosition.z - roomDepth / 2 + effectiveWallThickness;
  const wallInnerMaxZ = roomPosition.z + roomDepth / 2 - effectiveWallThickness;
  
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
