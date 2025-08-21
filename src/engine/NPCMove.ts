import { TransformNode, Vector3 } from '@babylonjs/core';

const MOVEMENT_SPEED = 2.0; // meters per second
const COLLISION_WAIT_TIME = 0.5; // seconds
const MILLISECONDS_PER_SECOND = 1000;
const ROTATION_180_DEGREES = Math.PI;
const ROTATION_90_DEGREES = Math.PI / 2;
const ROTATION_NEGATIVE_90_DEGREES = -Math.PI / 2;

type Direction = 'front' | 'back' | 'left' | 'right';

type NPCMovementState = {
  currentDirection: Direction,
  isMoving: boolean,
  waitUntil: number, // timestamp when waiting ends
  targetRotation: number,
  isRotating: boolean,
};

export type MovingNPC = {
  root: TransformNode,
  collider: TransformNode,
  movementState: NPCMovementState,
  moveStrategy: 'random',
  collisionRadius: number,
};

const getDirectionRotation = (direction: Direction): number => {
  const rotations = {
    front: 0,                              // No rotation (facing front wall/positive Z)
    back: ROTATION_180_DEGREES,            // 180 degrees (facing back wall/negative Z)
    left: ROTATION_90_DEGREES,             // +90 degrees (facing left wall/negative X)
    right: ROTATION_NEGATIVE_90_DEGREES,   // -90 degrees (facing right wall/positive X)
  };
  return rotations[direction];
};

const pickRandomDirection = (): Direction => {
  const directions: Direction[] = ['front', 'back', 'left', 'right'];
  const randomIndex = Math.floor(Math.random() * directions.length);
  return directions[randomIndex] as Direction;
};

type RoomBounds = {
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
};

type CheckCollisionParams = {
  newPosition: Vector3,
  allRoomBounds: RoomBounds[],
  npcRadius: number,
};

const checkNPCCollision = (params: CheckCollisionParams): boolean => {
  const { newPosition, allRoomBounds, npcRadius } = params;
  
  // Simple collision check: stay within all room bounds
  for (const bounds of allRoomBounds) {
    // Check if NPC is inside this room with some margin
    if (newPosition.x >= bounds.minX - npcRadius &&
        newPosition.x <= bounds.maxX + npcRadius &&
        newPosition.z >= bounds.minZ - npcRadius &&
        newPosition.z <= bounds.maxZ + npcRadius) {
      // Check if NPC would collide with room walls
      if (newPosition.x - npcRadius < bounds.minX ||
          newPosition.x + npcRadius > bounds.maxX ||
          newPosition.z - npcRadius < bounds.minZ ||
          newPosition.z + npcRadius > bounds.maxZ) {
        return true; // Collision detected
      }
    }
  }
  
  return false; // No collision
};

const initializeMovementState = (initialDirection: Direction): NPCMovementState => ({
  currentDirection: initialDirection,
  isMoving: false,
  waitUntil: 0,
  targetRotation: getDirectionRotation(initialDirection),
  isRotating: false,
});

type CreateMovingNPCParams = {
  root: TransformNode,
  collider: TransformNode,
  moveStrategy: 'random',
  initialDirection: Direction,
  collisionRadius: number,
};

export const createMovingNPC = (params: CreateMovingNPCParams): MovingNPC => ({
  root: params.root,
  collider: params.collider,
  movementState: initializeMovementState(params.initialDirection),
  moveStrategy: params.moveStrategy,
  collisionRadius: params.collisionRadius,
});

const startNewMovementCycle = (npc: MovingNPC): void => {
  if (npc.moveStrategy === 'random') {
    // Pick random direction to face
    const newDirection = pickRandomDirection();
    npc.movementState.currentDirection = newDirection;
    npc.movementState.targetRotation = getDirectionRotation(newDirection);
    npc.movementState.isRotating = true;
    npc.movementState.isMoving = false;
    
    // eslint-disable-next-line no-console
    console.log(`🎯 NPC starting new cycle: facing=${newDirection}`);
  }
};

const updateRotation = (npc: MovingNPC, deltaTime: number): void => {
  if (!npc.movementState.isRotating) {
    return;
  }
  
  const rotationSpeed = Math.PI; // 180 degrees per second
  const currentRotation = npc.root.rotation.y;
  const { targetRotation } = npc.movementState;
  
  // Calculate shortest rotation direction
  let rotationDiff = targetRotation - currentRotation;
  
  // Normalize to [-π, π]
  while (rotationDiff > Math.PI) {
    rotationDiff -= 2 * Math.PI;
  }
  while (rotationDiff < -Math.PI) {
    rotationDiff += 2 * Math.PI;
  }
  
  const rotationStep = rotationSpeed * deltaTime;
  
  if (Math.abs(rotationDiff) <= rotationStep) {
    // Snap to target and start moving
    npc.root.rotation.y = targetRotation;
    npc.movementState.isRotating = false;
    npc.movementState.isMoving = true;
  } else {
    // Continue rotating
    npc.root.rotation.y += Math.sign(rotationDiff) * rotationStep;
  }
};

type UpdateMovementParams = {
  npc: MovingNPC,
  deltaTime: number,
  allRoomBounds: RoomBounds[],
};

const updateMovement = (params: UpdateMovementParams): void => {
  const { npc, deltaTime, allRoomBounds } = params;
  if (!npc.movementState.isMoving) {
    return;
  }
  
  // Always move forward relative to NPC's current rotation (positive Z in local space)
  const forwardVector = new Vector3(0, 0, 1); // Local forward direction
  const rotationMatrix = npc.root.getWorldMatrix().getRotationMatrix();
  const worldForwardVector = Vector3.TransformNormal(forwardVector, rotationMatrix);
  const movementVector = worldForwardVector.scale(MOVEMENT_SPEED * deltaTime);
  const newPosition = npc.root.position.add(movementVector);
  
  // Check collision at new position
  const hasCollision = checkNPCCollision({
    newPosition,
    allRoomBounds,
    npcRadius: npc.collisionRadius,
  });
  
  if (hasCollision) {
    // Stop moving and wait
    npc.movementState.isMoving = false;
    npc.movementState.waitUntil = Date.now() + COLLISION_WAIT_TIME * MILLISECONDS_PER_SECOND;
    
    // eslint-disable-next-line no-console
    console.log('🚧 NPC collision detected, waiting 0.5s');
  } else {
    // Move to new position
    npc.root.position = newPosition;
  }
};

const updateWaiting = (npc: MovingNPC): void => {
  const now = Date.now();
  if (npc.movementState.waitUntil > 0 && now >= npc.movementState.waitUntil) {
    npc.movementState.waitUntil = 0;
    startNewMovementCycle(npc);
  }
};

type UpdateNPCMovementParams = {
  npc: MovingNPC,
  deltaTime: number,
  allRoomBounds: RoomBounds[],
};

export const updateNPCMovement = (params: UpdateNPCMovementParams): void => {
  const { npc, deltaTime, allRoomBounds } = params;
  // Handle waiting state
  updateWaiting(npc);
  
  // Handle rotation
  updateRotation(npc, deltaTime);
  
  // Handle movement
  updateMovement({ npc, deltaTime, allRoomBounds });
  
  // Start first movement cycle if not initialized
  if (!npc.movementState.isMoving && !npc.movementState.isRotating && npc.movementState.waitUntil === 0) {
    startNewMovementCycle(npc);
  }
};
