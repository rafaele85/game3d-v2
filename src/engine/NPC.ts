import { Scene, Vector3, TransformNode, MeshBuilder } from '@babylonjs/core';
import { createMeshInstances } from '../utils/MeshCache.js';
import { generateUUID } from '../utils/uuid.js';
import { createMovingNPC, MovingNPC } from './NPCMove.js';

export const NPC_HEIGHT = 1.1;
const COLLIDER_DIAMETER = 1.0;
const ROTATION_180_DEGREES = Math.PI;
const ROTATION_90_DEGREES = Math.PI / 2;
const ROTATION_NEGATIVE_90_DEGREES = -Math.PI / 2;
const DECIMAL_PRECISION = 3;

export const createNPC = (params: {
  scene: Scene,
  roomCenterPosition: { x: number, y: number, z: number },
  meshFile: string,
  position: { x: number, z: number, y: number },
  orientation: 'front' | 'back' | 'left' | 'right',
  moveStrategy: 'random' | 'runTowardsPlayer' | 'stationary',
  collisionRadius: number,
  roomBounds: { minX: number, maxX: number, minZ: number, maxZ: number },
  roomName: string,
  height?: number,
}) => {
  const { scene, roomCenterPosition, meshFile, position, orientation, moveStrategy, collisionRadius, roomBounds, roomName, height } = params;
  
  // eslint-disable-next-line no-console
  console.log('🎯 Creating NPC with config:', { meshFile, position, orientation });
  
  const root = new TransformNode(`npc-mesh-${generateUUID()}`, scene);
  
  // Calculate final position: room center + relative offset
  const finalPosition = new Vector3(
    roomCenterPosition.x + position.x,
    roomCenterPosition.y + position.y,
    roomCenterPosition.z + position.z,
  );
  
  // eslint-disable-next-line no-console
  console.log('🏠 NPC positioning at:', finalPosition);
  
  // eslint-disable-next-line no-console
  console.log(`📦 Creating mesh instances from cache: ${meshFile}`);
  
  // Create instances from preloaded cache (synchronous)
  const meshInstances = createMeshInstances(meshFile);
  
  // eslint-disable-next-line no-console
  console.log(`✅ Created ${meshInstances.length} mesh instances`);
  
  // Parent all mesh instances to root FIRST
  for (const mesh of meshInstances) {
    // eslint-disable-next-line no-console
    console.log(`📐 Parenting mesh ${mesh.name}`);
    mesh.setParent(root);
  }
  
  // Calculate mesh dimensions for debugging (especially for marine/player.glb)
  if (meshFile === 'player.glb') {
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    let minZ = Number.POSITIVE_INFINITY;
    let maxZ = Number.NEGATIVE_INFINITY;
    
    for (const mesh of meshInstances) {
      const boundingInfo = mesh.getBoundingInfo();
      const min = boundingInfo.boundingBox.minimum;
      const max = boundingInfo.boundingBox.maximum;
      
      if (min.x < minX) {
        minX = min.x;
      }
      if (max.x > maxX) {
        maxX = max.x;
      }
      if (min.y < minY) {
        minY = min.y;
      }
      if (max.y > maxY) {
        maxY = max.y;
      }
      if (min.z < minZ) {
        minZ = min.z;
      }
      if (max.z > maxZ) {
        maxZ = max.z;
      }
    }
    
    const meshWidth = maxX - minX;
    const meshHeight = maxY - minY;
    const meshDepth = maxZ - minZ;
    
    // eslint-disable-next-line no-console
    console.log('🔍 MARINE (player.glb) DIMENSIONS:');
    // eslint-disable-next-line no-console
    console.log(`   Width (X):  ${meshWidth.toFixed(DECIMAL_PRECISION)} meters (${minX.toFixed(DECIMAL_PRECISION)} to ${maxX.toFixed(DECIMAL_PRECISION)})`);
    // eslint-disable-next-line no-console
    console.log(`   Height (Y): ${meshHeight.toFixed(DECIMAL_PRECISION)} meters (${minY.toFixed(DECIMAL_PRECISION)} to ${maxY.toFixed(DECIMAL_PRECISION)})`);
    // eslint-disable-next-line no-console
    console.log(`   Depth (Z):  ${meshDepth.toFixed(DECIMAL_PRECISION)} meters (${minZ.toFixed(DECIMAL_PRECISION)} to ${maxZ.toFixed(DECIMAL_PRECISION)})`);
  }
  
  // Apply positioning and rotation AFTER parenting
  root.position = finalPosition;
  
  const orientationRotations = {
    front: 0,                              // No rotation (facing front wall/positive Z)
    back: ROTATION_180_DEGREES,            // 180 degrees (facing back wall/negative Z)
    left: ROTATION_90_DEGREES,             // +90 degrees (facing left wall/negative X)
    right: ROTATION_NEGATIVE_90_DEGREES,   // -90 degrees (facing right wall/positive X)
  };
  
  root.rotation.y = orientationRotations[orientation];
  
  // Apply proportional scaling if custom height is specified (but not for player.glb)
  if (height !== undefined && meshFile !== 'player.glb') {
    const currentHeight = NPC_HEIGHT; // 1.1 meters
    const scaleFactor = height / currentHeight;
    root.scaling.setAll(scaleFactor);
    // eslint-disable-next-line no-console
    console.log('📏 Applied proportional scaling:', scaleFactor, 'to achieve', height, 'm height');
  } else if (meshFile === 'player.glb') {
    // eslint-disable-next-line no-console
    console.log('🚫 Skipping scaling for player.glb - keeping original size');
  }
  
  // eslint-disable-next-line no-console
  console.log('🔄 Applied orientation rotation:', orientation, '=', root.rotation.y, 'radians');
  
  // Debug: Print calculated world coordinates after all transforms
  // eslint-disable-next-line no-console
  console.log('🌍 Root node world position (calculated):', finalPosition);
  
  // eslint-disable-next-line no-console
  console.log('🌍 All meshes inherit root world position:', finalPosition);
  
  // eslint-disable-next-line no-console
  console.log('🔗 Parented all meshes to NPC root node');
  
  // Create invisible collider cylinder
  const collider = MeshBuilder.CreateCylinder(
    `npc-collider-${generateUUID()}`,
    { height: NPC_HEIGHT, diameter: COLLIDER_DIAMETER },
    scene,
  );
  collider.isVisible = false;
  collider.setParent(root);
  
  // eslint-disable-next-line no-console
  console.log('🔲 Added invisible collider to NPC');
  // eslint-disable-next-line no-console
  console.log('🎉 NPC creation completed successfully!');
  
  // Create MovingNPC instance for movement system
  const movingNPC = createMovingNPC({
    root,
    collider,
    moveStrategy,
    initialDirection: orientation,
    collisionRadius,
    currentRoom: roomBounds,
    currentRoomName: roomName,
  });
  
  return movingNPC;
};

export type { MovingNPC };
