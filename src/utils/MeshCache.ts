import { Scene, AbstractMesh } from '@babylonjs/core';
import { SceneLoader } from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js';

const GLB_ROOT_URL = '/meshes/';

type MeshCacheEntry = {
  meshes: AbstractMesh[],
};

const meshCache = new Map<string, MeshCacheEntry>();

/**
 * Preloads a GLB mesh file and stores it in cache for later use
 */
export const preloadMesh = async (scene: Scene, meshFile: string): Promise<void> => {
  if (meshCache.has(meshFile)) {
    return; // Already loaded
  }

  // eslint-disable-next-line no-console
  console.log(`🔄 Preloading mesh: ${meshFile}`);
  
  const result = await SceneLoader.ImportMeshAsync('', GLB_ROOT_URL, meshFile, scene);
  
  // Store meshes in cache but keep them disabled initially
  for (const mesh of result.meshes) {
    mesh.setEnabled(false);
  }
  
  meshCache.set(meshFile, { meshes: result.meshes });
  
  // eslint-disable-next-line no-console
  console.log(`✅ Preloaded ${result.meshes.length} meshes from ${meshFile}`);
};

/**
 * Preloads multiple mesh files using Promise.all
 */
export const preloadMeshes = async (scene: Scene, meshFiles: string[]): Promise<void> => {
  const uniqueMeshFiles = [...new Set(meshFiles)]; // Remove duplicates
  
  // eslint-disable-next-line no-console
  console.log('🚀 Starting mesh preloading for:', uniqueMeshFiles);
  
  await Promise.all(uniqueMeshFiles.map((meshFile) => preloadMesh(scene, meshFile)));
  
  // eslint-disable-next-line no-console
  console.log('🎯 All meshes preloaded successfully');
};

/**
 * Creates instances of a preloaded mesh (synchronous operation)
 */
export const createMeshInstances = (meshFile: string): AbstractMesh[] => {
  const cacheEntry = meshCache.get(meshFile);
  
  if (!cacheEntry) {
    throw new Error(`Mesh not preloaded: ${meshFile}`);
  }
  
  const instances: AbstractMesh[] = [];
  
  for (const originalMesh of cacheEntry.meshes) {
    const instance = originalMesh.clone(`${originalMesh.name}_instance`, null);
    if (instance) {
      instance.setEnabled(true);
      instances.push(instance);
    }
  }
  
  return instances;
};

/**
 * Extracts all unique mesh files from level configuration
 */
export const extractMeshFiles = (levelConfig: { rooms: { sceneObjects?: { type: string, meshFile?: string }[] }[] }): string[] => {
  const meshFiles: string[] = [];
  
  // Always include player.glb for player mesh
  meshFiles.push('player.glb');
  
  for (const roomConfig of levelConfig.rooms) {
    for (const sceneObject of roomConfig.sceneObjects || []) {
      if (sceneObject.type === 'npc' && sceneObject.meshFile) {
        meshFiles.push(sceneObject.meshFile);
      }
    }
  }
  
  return meshFiles;
};
