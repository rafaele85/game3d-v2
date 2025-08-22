import { Scene, Vector3, TransformNode, AbstractMesh } from '@babylonjs/core';
import { createMeshInstances } from '../utils/MeshCache.js';
import { generateUUID } from '../utils/uuid.js';

const DECIMAL_PRECISION = 3;

export type PlayerMesh = {
  root: TransformNode,
  meshInstances: AbstractMesh[],
};

type CreatePlayerMeshParams = {
  scene: Scene,
  position: Vector3,
};

export const createPlayerMesh = (params: CreatePlayerMeshParams) => {
  const { scene, position } = params;
  
  // eslint-disable-next-line no-console
  console.log('🎯 Creating player mesh with config:', { meshFile: 'player.glb', position });
  
  const root = new TransformNode(`player-mesh-${generateUUID()}`, scene);
  
  // eslint-disable-next-line no-console
  console.log('🏠 Player mesh positioning at:', position);
  
  // eslint-disable-next-line no-console
  console.log('📦 Creating mesh instances from cache: player.glb');
  
  // Create instances from preloaded cache (synchronous)
  const meshInstances = createMeshInstances('player.glb');
  
  // eslint-disable-next-line no-console
  console.log(`✅ Created ${meshInstances.length} mesh instances`);
  
  // Parent all mesh instances to root FIRST
  for (const mesh of meshInstances) {
    // eslint-disable-next-line no-console
    console.log(`📐 Parenting mesh ${mesh.name}`);
    mesh.setParent(root);
  }
  
  // Calculate mesh dimensions for debugging (same as NPC logic for player.glb)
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
  console.log('🔍 PLAYER MESH (player.glb) DIMENSIONS:');
  // eslint-disable-next-line no-console
  console.log(`   Width (X):  ${meshWidth.toFixed(DECIMAL_PRECISION)} meters (${minX.toFixed(DECIMAL_PRECISION)} to ${maxX.toFixed(DECIMAL_PRECISION)})`);
  // eslint-disable-next-line no-console
  console.log(`   Height (Y): ${meshHeight.toFixed(DECIMAL_PRECISION)} meters (${minY.toFixed(DECIMAL_PRECISION)} to ${maxY.toFixed(DECIMAL_PRECISION)})`);
  // eslint-disable-next-line no-console
  console.log(`   Depth (Z):  ${meshDepth.toFixed(DECIMAL_PRECISION)} meters (${minZ.toFixed(DECIMAL_PRECISION)} to ${maxZ.toFixed(DECIMAL_PRECISION)})`);
  
  // Apply positioning AFTER parenting (same as NPC logic)
  root.position = position;
  
  // eslint-disable-next-line no-console
  console.log('📍 PLAYER MESH POSITION:');
  // eslint-disable-next-line no-console
  console.log(`   Root world position: (${position.x}, ${position.y}, ${position.z})`);
  // eslint-disable-next-line no-console
  console.log(`   Mesh bottom (local): (${minX.toFixed(DECIMAL_PRECISION)}, ${minY.toFixed(DECIMAL_PRECISION)}, ${minZ.toFixed(DECIMAL_PRECISION)})`);
  // eslint-disable-next-line no-console
  console.log(`   Mesh top (local): (${maxX.toFixed(DECIMAL_PRECISION)}, ${maxY.toFixed(DECIMAL_PRECISION)}, ${maxZ.toFixed(DECIMAL_PRECISION)})`);
  // eslint-disable-next-line no-console
  console.log(`   Calculated world bottom: (${(position.x + minX).toFixed(DECIMAL_PRECISION)}, ${(position.y + minY).toFixed(DECIMAL_PRECISION)}, ${(position.z + minZ).toFixed(DECIMAL_PRECISION)})`);
  // eslint-disable-next-line no-console
  console.log(`   Calculated world top: (${(position.x + maxX).toFixed(DECIMAL_PRECISION)}, ${(position.y + maxY).toFixed(DECIMAL_PRECISION)}, ${(position.z + maxZ).toFixed(DECIMAL_PRECISION)})`);
  
  // No scaling applied for player.glb (keeping original size)
  // eslint-disable-next-line no-console
  console.log('🚫 Keeping original size for player.glb - no scaling applied');
  
  // Debug: Print calculated world coordinates after all transforms
  // eslint-disable-next-line no-console
  console.log('🌍 Root node world position (calculated):', position);
  
  // eslint-disable-next-line no-console
  console.log('🌍 All meshes inherit root world position:', position);
  
  // eslint-disable-next-line no-console
  console.log('🔗 Parented all meshes to player root node');
  // eslint-disable-next-line no-console
  console.log('🎉 Player mesh creation completed successfully!');
  
  return {
    root,
    meshInstances,
  };
};
