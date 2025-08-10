import { Vector3 } from '@babylonjs/core';
import { WALL_THICKNESS, WALL_SPACING, DOORWAY_WIDTH } from './Room.js';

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
  roomDoorways: ('front' | 'back' | 'left' | 'right')[],
};

const isAlignedWithDoorway = ({ position, roomPosition, direction }: { position: Vector3, roomPosition: { x: number, y: number, z: number }, direction: 'front' | 'back' | 'left' | 'right' }): boolean => {
  const doorwayHalfWidth = DOORWAY_WIDTH / 2;
  
  if (direction === 'front' || direction === 'back') {
    // Check if within doorway width along X-axis
    const doorwayCenterX = roomPosition.x;
    return position.x >= doorwayCenterX - doorwayHalfWidth && position.x <= doorwayCenterX + doorwayHalfWidth;
  } else {
    // Check if within doorway width along Z-axis  
    const doorwayCenterZ = roomPosition.z;
    return position.z >= doorwayCenterZ - doorwayHalfWidth && position.z <= doorwayCenterZ + doorwayHalfWidth;
  }
};

export const checkCollision = ({ newPosition, roomPosition, roomWidth, roomDepth, roomDoorways }: CheckCollisionParams): CollisionResult => {
  const effectiveWallThickness = WALL_THICKNESS + WALL_SPACING / 2;
  const wallInnerMinX = roomPosition.x - roomWidth / 2 + effectiveWallThickness;
  const wallInnerMaxX = roomPosition.x + roomWidth / 2 - effectiveWallThickness;
  const wallInnerMinZ = roomPosition.z - roomDepth / 2 + effectiveWallThickness;
  const wallInnerMaxZ = roomPosition.z + roomDepth / 2 - effectiveWallThickness;
  
  const correctedPosition = newPosition.clone();
  let hasCollision = false;
  
  // Check X boundaries (left/right walls) - allow passage through doorways
  if (newPosition.x - PLAYER_RADIUS < wallInnerMinX) {
    const canPassThroughLeft = roomDoorways.includes('left') && isAlignedWithDoorway({ position: newPosition, roomPosition, direction: 'left' });
    if (!canPassThroughLeft) {
      correctedPosition.x = wallInnerMinX + PLAYER_RADIUS;
      hasCollision = true;
    }
  } else if (newPosition.x + PLAYER_RADIUS > wallInnerMaxX) {
    const canPassThroughRight = roomDoorways.includes('right') && isAlignedWithDoorway({ position: newPosition, roomPosition, direction: 'right' });
    if (!canPassThroughRight) {
      correctedPosition.x = wallInnerMaxX - PLAYER_RADIUS;
      hasCollision = true;
    }
  }
  
  // Check Z boundaries (front/back walls) - allow passage through doorways
  if (newPosition.z - PLAYER_RADIUS < wallInnerMinZ) {
    const canPassThroughBack = roomDoorways.includes('back') && isAlignedWithDoorway({ position: newPosition, roomPosition, direction: 'back' });
    if (!canPassThroughBack) {
      correctedPosition.z = wallInnerMinZ + PLAYER_RADIUS;
      hasCollision = true;
    }
  } else if (newPosition.z + PLAYER_RADIUS > wallInnerMaxZ) {
    const canPassThroughFront = roomDoorways.includes('front') && isAlignedWithDoorway({ position: newPosition, roomPosition, direction: 'front' });
    if (!canPassThroughFront) {
      correctedPosition.z = wallInnerMaxZ - PLAYER_RADIUS;
      hasCollision = true;
    }
  }
  
  const canMove = !hasCollision;
  
  return { canMove, correctedPosition };
};
