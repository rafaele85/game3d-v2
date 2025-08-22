import { Scene, Node } from '@babylonjs/core';
import { RoomConfig } from '../types/RoomConfig.js';
import { createPlaque } from './Plaque.js';
import { createMirror } from './Mirror.js';
import { createNPC, MovingNPC } from './NPC.js';

export const createSceneObjects = (params: {
  scene: Scene,
  config: RoomConfig,
  roomCenterPosition: { x: number, y: number, z: number },
  roomBounds: { minX: number, maxX: number, minZ: number, maxZ: number },
}): { sceneObjects: Node[], movingNPCs: MovingNPC[] } => {
  const { scene, config, roomCenterPosition, roomBounds } = params;
  const sceneObjects: Node[] = [];
  const movingNPCs: MovingNPC[] = [];
  
  // eslint-disable-next-line no-console
  console.log(`🏗️ Creating scene objects for room: ${config.name}`);
  // eslint-disable-next-line no-console
  console.log('📍 Room center position:', roomCenterPosition);
  // eslint-disable-next-line no-console
  console.log(`🎨 Scene objects count: ${config.sceneObjects.length}`);
  
  for (const objectConfig of config.sceneObjects) {
    if (objectConfig.type === 'plaque') {
      const plaque = createPlaque({ scene, config, roomCenterPosition, plaqueConfig: objectConfig });
      sceneObjects.push(plaque);
    } else if (objectConfig.type === 'mirror') {
      const mirror = createMirror({ scene, config, roomCenterPosition, mirrorConfig: objectConfig });
      sceneObjects.push(mirror);
    } else if (objectConfig.type === 'npc') {
      // eslint-disable-next-line no-console
      console.log('👹 Creating NPC...');
      const movingNPC = createNPC({
        scene,
        roomCenterPosition,
        meshFile: objectConfig.meshFile,
        position: objectConfig.position,
        orientation: objectConfig.orientation,
        moveStrategy: objectConfig.moveStrategy,
        collisionRadius: objectConfig.collisionRadius,
        roomBounds,
        roomName: config.name,
        ...(objectConfig.height !== undefined && { height: objectConfig.height }),
      });
      sceneObjects.push(movingNPC.root);
      movingNPCs.push(movingNPC);
      // eslint-disable-next-line no-console
      console.log('👹 Added NPC to scene objects');
    }
  }
  
  // eslint-disable-next-line no-console
  console.log(`✅ Total scene objects created: ${sceneObjects.length}, NPCs: ${movingNPCs.length}`);
  return { sceneObjects, movingNPCs };
};
