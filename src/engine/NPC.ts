import { Scene, Vector3, TransformNode, MeshBuilder } from '@babylonjs/core';
import { SceneLoader } from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js';
import { generateUUID } from '../utils/uuid.js';

export const NPC_HEIGHT = 1.1;
const NPC_Y_POS = 0;
const COLLIDER_DIAMETER = 1.0;
const GLB_ROOT_URL = '/meshes/';
const GLB_FILENAME = 'svinotavr.glb';

export const createNPC = async (params: {
  scene: Scene,
  roomCenterPosition: { x: number, y: number, z: number },
}): Promise<TransformNode> => {
  const { scene, roomCenterPosition } = params;
  
  // eslint-disable-next-line no-console
  console.log('🎯 Creating NPC at position:', roomCenterPosition);
  
  const root = new TransformNode(`npc-mesh-${generateUUID()}`, scene);
  root.position = new Vector3(
    roomCenterPosition.x,
    roomCenterPosition.y + NPC_Y_POS,
    roomCenterPosition.z,
  );
  
  // eslint-disable-next-line no-console
  console.log('🏠 NPC root position set to:', root.position);
  
  // eslint-disable-next-line no-console
  console.log(`📦 Loading GLB mesh from: ${GLB_ROOT_URL}${GLB_FILENAME}`);
  
  const meshCountBefore = scene.meshes.length;
  
  await SceneLoader.AppendAsync(GLB_ROOT_URL, GLB_FILENAME, scene);
  
  // eslint-disable-next-line no-console
  console.log('✅ Loaded meshes from GLB file');
  
  // Find newly added meshes and parent them to root
  const newMeshes = scene.meshes.slice(meshCountBefore);
  for (const mesh of newMeshes) {
    mesh.setParent(root);
  }
  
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
  
  return root;
};
