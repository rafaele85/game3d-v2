import { Scene, MeshBuilder, Mesh, Vector3, StandardMaterial, DynamicTexture } from '@babylonjs/core';
import { RoomConfig, SceneObjectConfig } from './Room.js';
import { generateUUID } from '../utils/uuid.js';

export const PLAQUE_WIDTH = 2;
export const PLAQUE_HEIGHT = 1;
export const PLAQUE_THICKNESS = 0.02;

type PlaqueConfig = Extract<SceneObjectConfig, { type: 'plaque' }>;

const createPlaque = (params: {
  scene: Scene,
  config: RoomConfig,
  roomCenterPosition: { x: number, y: number, z: number },
  plaqueConfig: PlaqueConfig,
}): Mesh => {
  const { scene, config, roomCenterPosition, plaqueConfig } = params;
  const { wall, relativeCoordinates, label } = plaqueConfig;
  
  const roomHalfWidth = config.width / 2;
  const roomHalfDepth = config.depth / 2;
  const plaqueHalfThickness = PLAQUE_THICKNESS / 2;
  
  // Calculate wall center and dimensions for positioning
  const wallConfigs = {
    front: {
      // Front wall: player looks at +Z, left is -X, bottom is -Y
      plaquePos: (() => {
        const plaqueHalfWidth = PLAQUE_WIDTH / 2;
        const plaqueHalfHeight = PLAQUE_HEIGHT / 2;
        const frontWallX = roomCenterPosition.x - roomHalfWidth + relativeCoordinates.x + plaqueHalfWidth;
        const frontWallY = roomCenterPosition.y + relativeCoordinates.y + plaqueHalfHeight;
        const frontWallZ = roomCenterPosition.z + roomHalfDepth - plaqueHalfThickness; // Just inside the wall
        return new Vector3(frontWallX, frontWallY, frontWallZ);
      })(),
      rotation: 0,
    },
    back: {
      // Back wall: player looks at -Z, left is +X, bottom is -Y
      plaquePos: (() => {
        const plaqueHalfWidth = PLAQUE_WIDTH / 2;
        const plaqueHalfHeight = PLAQUE_HEIGHT / 2;
        const backWallX = roomCenterPosition.x + roomHalfWidth - relativeCoordinates.x - plaqueHalfWidth;
        const backWallY = roomCenterPosition.y + relativeCoordinates.y + plaqueHalfHeight;
        const backWallZ = roomCenterPosition.z - roomHalfDepth + plaqueHalfThickness; // Just inside the wall
        return new Vector3(backWallX, backWallY, backWallZ);
      })(),
      rotation: Math.PI,
    },
    left: {
      // Left wall: player looks at -X, left is -Z, bottom is -Y
      plaquePos: (() => {
        const plaqueHalfWidth = PLAQUE_WIDTH / 2;
        const plaqueHalfHeight = PLAQUE_HEIGHT / 2;
        const leftWallX = roomCenterPosition.x - roomHalfWidth + plaqueHalfThickness; // Just inside the wall
        const leftWallY = roomCenterPosition.y + relativeCoordinates.y + plaqueHalfHeight;
        const leftWallZ = roomCenterPosition.z - roomHalfDepth + relativeCoordinates.x + plaqueHalfWidth;
        return new Vector3(leftWallX, leftWallY, leftWallZ);
      })(),
      rotation: Math.PI / 2,
    },
    right: {
      // Right wall: player looks at +X, left is +Z, bottom is -Y
      plaquePos: (() => {
        const plaqueHalfWidth = PLAQUE_WIDTH / 2;
        const plaqueHalfHeight = PLAQUE_HEIGHT / 2;
        const rightWallX = roomCenterPosition.x + roomHalfWidth - plaqueHalfThickness; // Just inside the wall
        const rightWallY = roomCenterPosition.y + relativeCoordinates.y + plaqueHalfHeight;
        const rightWallZ = roomCenterPosition.z + roomHalfDepth - relativeCoordinates.x - plaqueHalfWidth;
        return new Vector3(rightWallX, rightWallY, rightWallZ);
      })(),
      rotation: -Math.PI / 2,
    },
  };
  
  const wallConfig = wallConfigs[wall];
  
  // Create plaque mesh
  const plaque = MeshBuilder.CreateBox(
    `plaque-${generateUUID()}`,
    { width: PLAQUE_WIDTH, height: PLAQUE_HEIGHT, depth: PLAQUE_THICKNESS },
    scene
  );
  
  plaque.position = wallConfig.plaquePos;
  plaque.rotation.y = wallConfig.rotation;
  
  // Create plaque material with text
  const plaqueTexture = new DynamicTexture(`plaque-texture-${generateUUID()}`, { width: 512, height: 256 }, scene);
  
  // For left and right walls, rotate the texture to compensate for mesh rotation
  if (wall === 'left' || wall === 'right') {
    plaqueTexture.getContext().translate(256, 128); // Move to center
    plaqueTexture.getContext().rotate(Math.PI); // Rotate 180 degrees
    plaqueTexture.getContext().translate(-256, -128); // Move back
  }
  
  plaqueTexture.drawText(label, null, null, '32px Arial', '#ffffff', '#404040', true);
  
  const plaqueMaterial = new StandardMaterial(`plaque-material-${generateUUID()}`, scene);
  plaqueMaterial.diffuseTexture = plaqueTexture;
  plaqueMaterial.specularColor = { r: 0.8, g: 0.8, b: 0.8 }; // Glossy highlight
  plaqueMaterial.specularPower = 64; // Shiny surface
  plaque.material = plaqueMaterial;
  
  return plaque;
};

export const createSceneObjects = (params: {
  scene: Scene,
  config: RoomConfig,
  roomCenterPosition: { x: number, y: number, z: number },
}): Mesh[] => {
  const { scene, config, roomCenterPosition } = params;
  const objects: Mesh[] = [];
  
  console.log(`Creating scene objects for room "${config.name}", found ${config.sceneObjects.length} objects`);
  
  for (const objectConfig of config.sceneObjects) {
    if (objectConfig.type === 'plaque') {
      const plaque = createPlaque({ scene, config, roomCenterPosition, plaqueConfig: objectConfig });
      objects.push(plaque);
    }
  }
  
  console.log(`Created ${objects.length} scene objects for room "${config.name}"`);
  return objects;
};