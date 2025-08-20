import { Scene, MeshBuilder, Mesh, Vector3, StandardMaterial, Color3 } from '@babylonjs/core';
import { generateUUID } from '../utils/uuid.js';

export const NPC_DIAMETER = 1;
export const NPC_Y_POS = 2;

export const createNPC = (params: {
  scene: Scene,
  roomCenterPosition: { x: number, y: number, z: number },
}): Mesh => {
  const { scene, roomCenterPosition } = params;
  
  const npc = MeshBuilder.CreateSphere(
    `npc-${generateUUID()}`,
    { diameter: NPC_DIAMETER },
    scene,
  );
  
  npc.position = new Vector3(
    roomCenterPosition.x,
    roomCenterPosition.y + NPC_Y_POS,
    roomCenterPosition.z,
  );
  
  const npcMaterial = new StandardMaterial(`npc-material-${generateUUID()}`, scene);
  npcMaterial.diffuseColor = new Color3(1, 0, 0); // Red color
  npc.material = npcMaterial;
  
  return npc;
};
