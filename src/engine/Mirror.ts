import { Scene, MeshBuilder, Mesh, Vector3, PBRMaterial, RenderTargetTexture, UniversalCamera, Color3 } from '@babylonjs/core';
import { RoomConfig } from '../types/RoomConfig.js';
import { SceneObjectConfig } from '../types/SceneObjectConfig.js';
import { generateUUID } from '../utils/uuid.js';

export const MIRROR_WIDTH = 2.5;
export const MIRROR_HEIGHT = 2.5;
export const MIRROR_THICKNESS = 0.02;
const REFLECTION_TEXTURE_SIZE = 512;
const SUBTLE_BLUE_TINT = 0.995;
const STRONG_BLUE_TINT = 0.998;

type MirrorConfig = Extract<SceneObjectConfig, { type: 'mirror' }>;

export const createMirror = (params: {
  scene: Scene,
  config: RoomConfig,
  roomCenterPosition: { x: number, y: number, z: number },
  mirrorConfig: MirrorConfig,
}): Mesh => {
  const { scene, config, roomCenterPosition, mirrorConfig } = params;
  const { wall, relativeCoordinates } = mirrorConfig;
  
  const roomHalfWidth = config.width / 2;
  const roomHalfDepth = config.depth / 2;
  const mirrorHalfThickness = MIRROR_THICKNESS / 2;
  
  // Calculate wall center and dimensions for positioning (same logic as plaque)
  const wallConfigs = {
    front: {
      // Front wall: player looks at +Z, left is -X, bottom is -Y
      mirrorPos: (() => {
        const mirrorHalfWidth = MIRROR_WIDTH / 2;
        const mirrorHalfHeight = MIRROR_HEIGHT / 2;
        const frontWallX = roomCenterPosition.x - roomHalfWidth + relativeCoordinates.x + mirrorHalfWidth;
        const frontWallY = roomCenterPosition.y + relativeCoordinates.y + mirrorHalfHeight;
        const frontWallZ = roomCenterPosition.z + roomHalfDepth - mirrorHalfThickness; // Just inside the wall
        return new Vector3(frontWallX, frontWallY, frontWallZ);
      })(),
      rotation: 0,
    },
    back: {
      // Back wall: player looks at -Z, left is +X, bottom is -Y
      mirrorPos: (() => {
        const mirrorHalfWidth = MIRROR_WIDTH / 2;
        const mirrorHalfHeight = MIRROR_HEIGHT / 2;
        const backWallX = roomCenterPosition.x + roomHalfWidth - relativeCoordinates.x - mirrorHalfWidth;
        const backWallY = roomCenterPosition.y + relativeCoordinates.y + mirrorHalfHeight;
        const backWallZ = roomCenterPosition.z - roomHalfDepth + mirrorHalfThickness; // Just inside the wall
        return new Vector3(backWallX, backWallY, backWallZ);
      })(),
      rotation: Math.PI,
    },
    left: {
      // Left wall: player looks at -X, left is -Z, bottom is -Y
      mirrorPos: (() => {
        const mirrorHalfWidth = MIRROR_WIDTH / 2;
        const mirrorHalfHeight = MIRROR_HEIGHT / 2;
        const leftWallX = roomCenterPosition.x - roomHalfWidth + mirrorHalfThickness; // Just inside the wall
        const leftWallY = roomCenterPosition.y + relativeCoordinates.y + mirrorHalfHeight;
        const leftWallZ = roomCenterPosition.z - roomHalfDepth + relativeCoordinates.x + mirrorHalfWidth;
        return new Vector3(leftWallX, leftWallY, leftWallZ);
      })(),
      rotation: Math.PI / 2,
    },
    right: {
      // Right wall: player looks at +X, left is +Z, bottom is -Y
      mirrorPos: (() => {
        const mirrorHalfWidth = MIRROR_WIDTH / 2;
        const mirrorHalfHeight = MIRROR_HEIGHT / 2;
        const rightWallX = roomCenterPosition.x + roomHalfWidth - mirrorHalfThickness; // Just inside the wall
        const rightWallY = roomCenterPosition.y + relativeCoordinates.y + mirrorHalfHeight;
        const rightWallZ = roomCenterPosition.z + roomHalfDepth - relativeCoordinates.x - mirrorHalfWidth;
        return new Vector3(rightWallX, rightWallY, rightWallZ);
      })(),
      rotation: -Math.PI / 2,
    },
  };
  
  const wallConfig = wallConfigs[wall];
  
  // Create mirror mesh
  const mirror = MeshBuilder.CreateBox(
    `mirror-${generateUUID()}`,
    { width: MIRROR_WIDTH, height: MIRROR_HEIGHT, depth: MIRROR_THICKNESS },
    scene,
  );
  
  mirror.position = wallConfig.mirrorPos;
  mirror.rotation.y = wallConfig.rotation;
  
  // Create render target texture for reflection
  const reflectionTexture = new RenderTargetTexture(
    `mirror-reflection-${generateUUID()}`,
    REFLECTION_TEXTURE_SIZE,
    scene,
  );
  
  // Create reflection camera
  const reflectionCamera = new UniversalCamera(
    `mirror-reflection-camera-${generateUUID()}`,
    wallConfig.mirrorPos,
    scene,
  );
  
  // Set camera to look in the opposite direction of the mirror's normal
  reflectionCamera.rotation.y = wallConfig.rotation + Math.PI;
  
  // Configure render target
  reflectionTexture.activeCamera = reflectionCamera;
  reflectionTexture.renderList = scene.meshes.slice(); // Simple approach: render all meshes
  
  // Create PBR material with mixed imperfections - physical properties at 15%, colors at 0.5%
  const mirrorMaterial = new PBRMaterial(`mirror-material-${generateUUID()}`, scene);
  mirrorMaterial.metallic = 0.95; // 5% metallic reduction
  mirrorMaterial.roughness = 0.15; // 15% roughness
  mirrorMaterial.albedoColor = new Color3(SUBTLE_BLUE_TINT, SUBTLE_BLUE_TINT, STRONG_BLUE_TINT); // Keep 0.5% blue tint
  mirrorMaterial.reflectionTexture = reflectionTexture;
  
  // Moderate physical imperfections, subtle color tinting
  mirrorMaterial.microSurface = 0.85; // 15% surface imperfections
  mirrorMaterial.reflectionColor = new Color3(SUBTLE_BLUE_TINT, SUBTLE_BLUE_TINT, 1.0); // Keep 0.5% blue reflection tint
  
  mirror.material = mirrorMaterial;
  
  // eslint-disable-next-line no-console
  console.log(`🪞 Created mirror on ${wall} wall at position:`, wallConfig.mirrorPos);
  
  return mirror;
};
