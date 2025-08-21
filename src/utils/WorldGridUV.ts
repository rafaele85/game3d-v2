import { Mesh, Vector3, Texture } from '@babylonjs/core';

export type WallFacing = 'X+' | 'X-' | 'Z+' | 'Z-';

export type WorldGridUVParams = {
  mesh: Mesh,
  facing: WallFacing,
  tileMeters: number,
  origin: Vector3,
};

export const DEFAULT_TILE_METERS = 0.5; // 0.5m x 0.5m tiles (good for 128x128 textures)
export const DEFAULT_ORIGIN = new Vector3(0, 0, 0);

const VECTOR3_COMPONENTS = 3;

/**
 * Applies world-grid UV mapping to a wall mesh for consistent texel density
 * and perfect corner alignment without stretching.
 */
export const applyWorldGridUVs = (params: WorldGridUVParams): void => {
  const { mesh, facing, tileMeters, origin } = params;
  
  // Ensure world matrix is current
  mesh.computeWorldMatrix(true);
  
  // Get vertex positions and UV data
  const positions = mesh.getVerticesData('position');
  const indices = mesh.getIndices();
  
  if (!positions || !indices) {
    return;
  }
  
  const uvs: number[] = [];
  const vertexCount = positions.length / VECTOR3_COMPONENTS;
  
  // Process each vertex
  for (let i = 0; i < vertexCount; i++) {
    const localPos = new Vector3(
      positions[i * VECTOR3_COMPONENTS],
      positions[i * VECTOR3_COMPONENTS + 1],
      positions[i * VECTOR3_COMPONENTS + 2],
    );
    
    // Transform to world space
    const worldPos = Vector3.TransformCoordinates(localPos, mesh.getWorldMatrix());
    
    // Subtract origin for consistent phase
    const relativePos = worldPos.subtract(origin);
    
    // Compute UVs based on wall facing
    let u: number;
    const v: number = relativePos.y / tileMeters; // V is always world Y for horizontal course alignment
    
    // U depends on wall facing direction
    switch (facing) {
    case 'Z+':
    case 'Z-':
      // Walls facing ±Z use world X for U
      u = relativePos.x / tileMeters;
      // Optional: flip U for negative facings to maintain visual consistency
      if (facing === 'Z-') {
        u = -u;
      }
      break;
    case 'X+':
    case 'X-':
      // Walls facing ±X use world Z for U
      u = relativePos.z / tileMeters;
      // Optional: flip U for negative facings to maintain visual consistency
      if (facing === 'X-') {
        u = -u;
      }
      break;
    }
    
    uvs.push(u, v);
  }
  
  // Apply the computed UVs to the mesh
  mesh.setVerticesData('uv', uvs);
};

/**
 * Automatically determines wall facing based on the mesh's world-space normal.
 */
export const determineWallFacing = (mesh: Mesh): WallFacing => {
  // Ensure world matrix is current
  mesh.computeWorldMatrix(true);
  
  // Get the mesh's forward vector in world space (assuming it's facing outward)
  const localForward = Vector3.Forward();
  const worldForward = Vector3.TransformNormal(localForward, mesh.getWorldMatrix());
  worldForward.normalize();
  
  // Determine facing based on dominant axis
  const absX = Math.abs(worldForward.x);
  const absZ = Math.abs(worldForward.z);
  
  if (absX > absZ) {
    // Wall faces primarily along X axis
    return worldForward.x > 0 ? 'X+' : 'X-';
  } else {
    // Wall faces primarily along Z axis
    return worldForward.z > 0 ? 'Z+' : 'Z-';
  }
};

/**
 * Sets up texture wrapping for world-grid UV mapping.
 * Ensures REPEAT wrapping and proper filtering.
 */
export const setupWorldGridTexture = (texture: Texture): void => {
  // Set REPEAT wrapping for both U and V
  texture.wrapU = Texture.WRAP_ADDRESSMODE;
  texture.wrapV = Texture.WRAP_ADDRESSMODE;
  
  // Set trilinear filtering with anisotropic filtering for grazing angles
  texture.updateSamplingMode(Texture.TRILINEAR_SAMPLINGMODE);
  texture.anisotropicFilteringLevel = 8;
};

/**
 * Applies world-grid UV mapping to a room's wall using automatic facing detection.
 */
export const applyRoomWallUVs = (params: {
  mesh: Mesh,
  tileMeters?: number,
  origin?: Vector3,
}): void => {
  const { mesh, tileMeters = DEFAULT_TILE_METERS, origin = DEFAULT_ORIGIN } = params;
  
  const facing = determineWallFacing(mesh);
  
  applyWorldGridUVs({
    mesh,
    facing,
    tileMeters,
    origin,
  });
};
