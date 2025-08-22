import { TransformNode, Vector3 } from '@babylonjs/core';

const MAX_SPEED = 15.0; // meters per second
const ACCELERATION_TIME = 0.25; // seconds
const DECELERATION_TIME = 0.5; // seconds
const CONSTANT_SPEED = 2.0; // meters per second
const ACCELERATION_RATE = MAX_SPEED / ACCELERATION_TIME; // 60 m/s²
const DECELERATION_RATE = (MAX_SPEED - CONSTANT_SPEED) / DECELERATION_TIME; // 26 m/s²
const COLLISION_WAIT_TIME = 0.5; // seconds
const MIN_MOVE_DURATION = 1.0; // minimum move duration in seconds
const MAX_MOVE_DURATION = 5.0; // maximum move duration in seconds
const PLAYER_PROXIMITY_RANGE = 8.0; // meters - range to detect and run towards player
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
  movementStartTime: number, // timestamp when movement started
  currentSpeed: number, // current speed in m/s
  movementPhase: 'accelerating' | 'decelerating' | 'constant', // current movement phase
  moveDuration: number, // duration for current movement in seconds
  moveEndTime: number, // timestamp when current movement should end
  isTargetingPlayer: boolean, // true when actively moving towards player
};

export type MovingNPC = {
  root: TransformNode,
  collider: TransformNode,
  movementState: NPCMovementState,
  moveStrategy: 'random' | 'runTowardsPlayer' | 'stationary',
  collisionRadius: number,
  currentRoom: RoomBounds,
  currentRoomName: string,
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

const generateRandomMoveDuration = (): number => {
  const randomDuration = MIN_MOVE_DURATION + Math.random() * (MAX_MOVE_DURATION - MIN_MOVE_DURATION);
  return randomDuration;
};

const calculateDistance = (pos1: Vector3, pos2: Vector3): number => {
  const dx = pos1.x - pos2.x;
  const dz = pos1.z - pos2.z;
  const distance = Math.sqrt(dx * dx + dz * dz);
  return distance;
};

const calculateDirectionToPlayer = (npcPosition: Vector3, playerPosition: Vector3): number => {
  const dx = playerPosition.x - npcPosition.x;
  const dz = playerPosition.z - npcPosition.z;
  const angle = Math.atan2(dx, dz);
  return angle;
};

type RoomBounds = {
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
};

type CheckCollisionParams = {
  newPosition: Vector3,
  roomBounds: RoomBounds,
  npcRadius: number,
};

const checkNPCCollision = (params: CheckCollisionParams): boolean => {
  const { newPosition, roomBounds, npcRadius } = params;
  
  // Check if NPC would collide with current room walls
  if (newPosition.x - npcRadius < roomBounds.minX ||
      newPosition.x + npcRadius > roomBounds.maxX ||
      newPosition.z - npcRadius < roomBounds.minZ ||
      newPosition.z + npcRadius > roomBounds.maxZ) {
    return true; // Collision detected
  }
  
  return false; // No collision
};

const initializeMovementState = (initialDirection: Direction): NPCMovementState => ({
  currentDirection: initialDirection,
  isMoving: false,
  waitUntil: 0,
  targetRotation: getDirectionRotation(initialDirection),
  isRotating: false,
  movementStartTime: 0,
  currentSpeed: 0,
  movementPhase: 'accelerating',
  moveDuration: 0,
  moveEndTime: 0,
  isTargetingPlayer: false,
});

type CreateMovingNPCParams = {
  root: TransformNode,
  collider: TransformNode,
  moveStrategy: 'random' | 'runTowardsPlayer' | 'stationary',
  initialDirection: Direction,
  collisionRadius: number,
  currentRoom: RoomBounds,
  currentRoomName: string,
};

export const createMovingNPC = (params: CreateMovingNPCParams): MovingNPC => ({
  root: params.root,
  collider: params.collider,
  movementState: initializeMovementState(params.initialDirection),
  moveStrategy: params.moveStrategy,
  collisionRadius: params.collisionRadius,
  currentRoom: params.currentRoom,
  currentRoomName: params.currentRoomName,
});

const startNewMovementCycle = (npc: MovingNPC): void => {
  if (npc.moveStrategy === 'stationary') {
    // Stationary NPCs don't move or rotate - keep them in their initial state
    npc.movementState.isMoving = false;
    npc.movementState.isRotating = false;
    npc.movementState.isTargetingPlayer = false;
  } else if (npc.moveStrategy === 'random' || npc.moveStrategy === 'runTowardsPlayer') {
    // Pick random direction to face and random duration (used for random strategy or fallback)
    const newDirection = pickRandomDirection();
    const moveDuration = generateRandomMoveDuration();
    
    npc.movementState.currentDirection = newDirection;
    npc.movementState.targetRotation = getDirectionRotation(newDirection);
    npc.movementState.isRotating = true;
    npc.movementState.isMoving = false;
    npc.movementState.moveDuration = moveDuration;
    npc.movementState.isTargetingPlayer = false;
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
  
  // Normalize to [-π, π] without while loops
  if (rotationDiff > Math.PI) {
    rotationDiff -= 2 * Math.PI;
  } else if (rotationDiff < -Math.PI) {
    rotationDiff += 2 * Math.PI;
  }
  
  const rotationStep = rotationSpeed * deltaTime;
  
  if (Math.abs(rotationDiff) <= rotationStep) {
    // Snap to target and start moving
    npc.root.rotation.y = targetRotation;
    npc.movementState.isRotating = false;
    npc.movementState.isMoving = true;
    npc.movementState.movementStartTime = Date.now();
    npc.movementState.moveEndTime = Date.now() + npc.movementState.moveDuration * MILLISECONDS_PER_SECOND;
    npc.movementState.currentSpeed = 0;
    npc.movementState.movementPhase = 'accelerating';
  } else {
    // Continue rotating
    npc.root.rotation.y += Math.sign(rotationDiff) * rotationStep;
  }
};

type UpdateMovementParams = {
  npc: MovingNPC,
  deltaTime: number,
};

const checkMoveDurationExpired = (npc: MovingNPC): boolean => {
  const now = Date.now();
  return now >= npc.movementState.moveEndTime;
};

const updateMovement = (params: UpdateMovementParams): void => {
  const { npc, deltaTime } = params;
  if (!npc.movementState.isMoving) {
    return;
  }
  
  // Check if move duration has expired
  if (checkMoveDurationExpired(npc)) {
    // Duration expired - start new movement cycle
    npc.movementState.isMoving = false;
    npc.movementState.movementPhase = 'accelerating';
    npc.movementState.currentSpeed = 0;
    
    startNewMovementCycle(npc);
    return;
  }
  
  // Calculate current speed based on three-phase inverted bell curve
  const now = Date.now();
  const timeSinceStart = (now - npc.movementState.movementStartTime) / MILLISECONDS_PER_SECOND;
  
  if (npc.movementState.movementPhase === 'accelerating') {
    if (timeSinceStart < ACCELERATION_TIME) {
      // Acceleration phase: v = at (velocity = acceleration * time)
      npc.movementState.currentSpeed = ACCELERATION_RATE * timeSinceStart;
    } else {
      // Transition to deceleration phase
      npc.movementState.movementPhase = 'decelerating';
      npc.movementState.currentSpeed = MAX_SPEED;
    }
  } else if (npc.movementState.movementPhase === 'decelerating') {
    const decelerationTime = timeSinceStart - ACCELERATION_TIME;
    if (decelerationTime < DECELERATION_TIME) {
      // Deceleration phase: v = v0 - at (velocity = initial - deceleration * time)
      npc.movementState.currentSpeed = MAX_SPEED - DECELERATION_RATE * decelerationTime;
    } else {
      // Transition to constant speed phase
      npc.movementState.movementPhase = 'constant';
      npc.movementState.currentSpeed = CONSTANT_SPEED;
    }
  } else {
    // Constant speed phase
    npc.movementState.currentSpeed = CONSTANT_SPEED;
  }
  
  // Always move forward relative to NPC's current rotation (positive Z in local space)
  const forwardVector = new Vector3(0, 0, 1); // Local forward direction
  const rotationMatrix = npc.root.getWorldMatrix().getRotationMatrix();
  const worldForwardVector = Vector3.TransformNormal(forwardVector, rotationMatrix);
  const movementVector = worldForwardVector.scale(npc.movementState.currentSpeed * deltaTime);
  const newPosition = npc.root.position.add(movementVector);
  
  // Check collision at new position (only against current room)
  const hasCollision = checkNPCCollision({
    newPosition,
    roomBounds: npc.currentRoom,
    npcRadius: npc.collisionRadius,
  });
  
  if (hasCollision) {
    // Collision detected - reset movement state and start new cycle after brief wait
    npc.movementState.isMoving = false;
    npc.movementState.movementPhase = 'accelerating';
    npc.movementState.currentSpeed = 0;
    npc.movementState.waitUntil = Date.now() + COLLISION_WAIT_TIME * MILLISECONDS_PER_SECOND;
    
    // eslint-disable-next-line no-console
    // console.log('🚧 NPC collision detected, waiting 0.5s then choosing new direction');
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
  allRoomBounds?: Array<{ name: string, bounds: RoomBounds }>,
  playerPosition?: Vector3,
  playerCurrentRoom?: string,
};

const checkPlayerProximityAndTarget = (params: {
  npc: MovingNPC,
  playerPosition: Vector3,
  playerCurrentRoom: string,
}): void => {
  const { npc, playerPosition, playerCurrentRoom } = params;
  
  // First check if NPC and player are in the same room
  const inSameRoom = npc.currentRoomName === playerCurrentRoom;
  
  const npcPosition = npc.root.position;
  
  // Only calculate distance if they're in the same room
  let isPlayerClose = false;
  if (inSameRoom) {
    const distanceToPlayer = calculateDistance(npcPosition, playerPosition);
    isPlayerClose = distanceToPlayer <= PLAYER_PROXIMITY_RANGE;
  }
  
  if (npc.moveStrategy === 'runTowardsPlayer') {
    if (isPlayerClose && !npc.movementState.isTargetingPlayer) {
      // Player is close and we're not already targeting - start targeting
      npc.movementState.isTargetingPlayer = true;
      npc.movementState.targetRotation = calculateDirectionToPlayer(npcPosition, playerPosition);
      npc.movementState.isRotating = true;
      npc.movementState.isMoving = false;
    } else if (!isPlayerClose && npc.movementState.isTargetingPlayer) {
      // Player moved away - fall back to random strategy
      npc.movementState.isTargetingPlayer = false;
      startNewMovementCycle(npc);
    } else if (isPlayerClose && npc.movementState.isTargetingPlayer && npc.movementState.isMoving) {
      // Player is still close and we're moving - update direction towards player
      npc.movementState.targetRotation = calculateDirectionToPlayer(npcPosition, playerPosition);
    }
  }
};

export const updateNPCMovement = (params: UpdateNPCMovementParams): void => {
  const { npc, deltaTime, playerPosition, playerCurrentRoom } = params;
  
  // Check player proximity for runTowardsPlayer strategy
  if (npc.moveStrategy === 'runTowardsPlayer' && playerPosition && playerCurrentRoom) {
    checkPlayerProximityAndTarget({ npc, playerPosition, playerCurrentRoom });
  }
  
  // Handle waiting state
  updateWaiting(npc);
  
  // Handle rotation
  updateRotation(npc, deltaTime);
  
  // Handle movement
  updateMovement({ npc, deltaTime });
  
  // Start first movement cycle if not initialized
  if (!npc.movementState.isMoving && !npc.movementState.isRotating && npc.movementState.waitUntil === 0) {
    startNewMovementCycle(npc);
  }
};
