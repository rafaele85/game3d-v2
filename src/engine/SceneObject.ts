import { Scene, Mesh } from '@babylonjs/core';
import { RoomConfig } from '../types/RoomConfig.js';
import { createPlaque } from './Plaque.js';
import { createNPC } from './NPC.js';

export const createSceneObjects = (params: {
  scene: Scene,
  config: RoomConfig,
  roomCenterPosition: { x: number, y: number, z: number },
}): Mesh[] => {
  const { scene, config, roomCenterPosition } = params;
  const objects: Mesh[] = [];
  
  for (const objectConfig of config.sceneObjects) {
    if (objectConfig.type === 'plaque') {
      const plaque = createPlaque({ scene, config, roomCenterPosition, plaqueConfig: objectConfig });
      objects.push(plaque);
    } else if (objectConfig.type === 'npc') {
      const npc = createNPC({ scene, roomCenterPosition });
      objects.push(npc);
    }
  }
  
  return objects;
};
