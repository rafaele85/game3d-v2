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
const DECIMAL_PRECISION = 3;
const CENTER_DIVISOR = 2;
const { POSITIVE_INFINITY, NEGATIVE_INFINITY } = Number;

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
  
  // Track world-space ranges for debugging
  let minX = POSITIVE_INFINITY, maxX = NEGATIVE_INFINITY;
  let minY = POSITIVE_INFINITY, maxY = NEGATIVE_INFINITY;
  let minZ = POSITIVE_INFINITY, maxZ = NEGATIVE_INFINITY;
  
  // Process each vertex
  for (let i = 0; i < vertexCount; i++) {
    const localPos = new Vector3(
      positions[i * VECTOR3_COMPONENTS],
      positions[i * VECTOR3_COMPONENTS + 1],
      positions[i * VECTOR3_COMPONENTS + 2],
    );
    
    // Transform to world space
    const worldPos = Vector3.TransformCoordinates(localPos, mesh.getWorldMatrix());
    
    // Track ranges
    minX = Math.min(minX, worldPos.x);
    maxX = Math.max(maxX, worldPos.x);
    minY = Math.min(minY, worldPos.y);
    maxY = Math.max(maxY, worldPos.y);
    minZ = Math.min(minZ, worldPos.z);
    maxZ = Math.max(maxZ, worldPos.z);
    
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
  
  // Debug logging: print world-space ranges
  const xRange = maxX - minX;
  const zRange = maxZ - minZ;
  
  // eslint-disable-next-line no-console
  console.log(`UV Debug ${mesh.name} (${facing}): X[${minX.toFixed(DECIMAL_PRECISION)}, ${maxX.toFixed(DECIMAL_PRECISION)}] range=${xRange.toFixed(DECIMAL_PRECISION)}, Z[${minZ.toFixed(DECIMAL_PRECISION)}, ${maxZ.toFixed(DECIMAL_PRECISION)}] range=${zRange.toFixed(DECIMAL_PRECISION)}`);
  
  // Apply the computed UVs to the mesh
  mesh.setVerticesData('uv', uvs);
};

/**
 * Automatically determines wall facing based on the mesh's world position and dimensions.
 */
export const determineWallFacing = (mesh: Mesh): WallFacing => {
  // Ensure world matrix is current
  mesh.computeWorldMatrix(true);
  
  // Get mesh bounding info in world space
  const boundingInfo = mesh.getBoundingInfo();
  const worldMin = Vector3.TransformCoordinates(boundingInfo.minimum, mesh.getWorldMatrix());
  const worldMax = Vector3.TransformCoordinates(boundingInfo.maximum, mesh.getWorldMatrix());
  
  // Calculate dimensions
  const width = Math.abs(worldMax.x - worldMin.x);   // X dimension
  const depth = Math.abs(worldMax.z - worldMin.z);   // Z dimension
  const height = Math.abs(worldMax.y - worldMin.y);  // Y dimension
  
  // Determine the wall's orientation based on which dimension is smallest (wall thickness)
  const facing: WallFacing = (() => {
    if (width < depth && width < height) {
      // Wall is thin in X direction, so it faces ±X
      // Determine sign based on center position
      const centerX = (worldMin.x + worldMax.x) / CENTER_DIVISOR;
      return centerX > 0 ? 'X+' : 'X-';
    } else if (depth < width && depth < height) {
      // Wall is thin in Z direction, so it faces ±Z
      // Determine sign based on center position
      const centerZ = (worldMin.z + worldMax.z) / CENTER_DIVISOR;
      return centerZ > 0 ? 'Z+' : 'Z-';
    } else {
      // Fallback: assume it's a Z-facing wall
      const centerZ = (worldMin.z + worldMax.z) / CENTER_DIVISOR;
      return centerZ > 0 ? 'Z+' : 'Z-';
    }
  })();
  
  // Debug logging
  // eslint-disable-next-line no-console
  console.log(`Wall ${mesh.name}: dims(${width.toFixed(DECIMAL_PRECISION)}, ${height.toFixed(DECIMAL_PRECISION)}, ${depth.toFixed(DECIMAL_PRECISION)}) -> facing: ${facing}`);
  
  return facing;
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
