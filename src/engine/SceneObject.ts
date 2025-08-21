import { Scene, Node } from '@babylonjs/core';
import { RoomConfig } from '../types/RoomConfig.js';
import { createPlaque } from './Plaque.js';
import { createNPC } from './NPC.js';

export const createSceneObjects = (params: {
  scene: Scene,
  config: RoomConfig,
  roomCenterPosition: { x: number, y: number, z: number },
}): Node[] => {
  const { scene, config, roomCenterPosition } = params;
  const objects: Node[] = [];
  
  // eslint-disable-next-line no-console
  console.log(`🏗️ Creating scene objects for room: ${config.name}`);
  // eslint-disable-next-line no-console
  console.log('📍 Room center position:', roomCenterPosition);
  // eslint-disable-next-line no-console
  console.log(`🎨 Scene objects count: ${config.sceneObjects.length}`);
  
  for (const objectConfig of config.sceneObjects) {
    if (objectConfig.type === 'plaque') {
      const plaque = createPlaque({ scene, config, roomCenterPosition, plaqueConfig: objectConfig });
      objects.push(plaque);
    } else if (objectConfig.type === 'npc') {
      // eslint-disable-next-line no-console
      console.log('👹 Creating NPC...');
      const npc = createNPC({
        scene,
        roomCenterPosition,
        meshFile: objectConfig.meshFile,
        position: objectConfig.position,
        orientation: objectConfig.orientation,
      });
      objects.push(npc);
      // eslint-disable-next-line no-console
      console.log('👹 Added NPC to scene objects');
    }
  }
  
  // eslint-disable-next-line no-console
  console.log(`✅ Total scene objects created: ${objects.length}`);
  return objects;
};
