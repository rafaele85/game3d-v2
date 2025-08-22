import { Scene, MeshBuilder, Vector3, PBRMaterial, RenderTargetTexture, UniversalCamera, Color3, TransformNode, StandardMaterial } from '@babylonjs/core';
import { RoomConfig } from '../types/RoomConfig.js';
import { SceneObjectConfig } from '../types/SceneObjectConfig.js';
import { generateUUID } from '../utils/uuid.js';

export const MIRROR_WIDTH = 2.5;
export const MIRROR_HEIGHT = 2.5;
export const MIRROR_THICKNESS = 0.02;
const REFLECTION_TEXTURE_SIZE = 512;
const SUBTLE_BLUE_TINT = 0.995;
const STRONG_BLUE_TINT = 0.998;
const FRAME_BORDER_WIDTH = 0.15;
const FRAME_DEPTH = 0.06;
const FRAME_WHITE_COLOR = 0.95;
const FRAME_SPECULAR_COLOR = 0.2;
const FRAME_RECESS_DIVISOR = 4;

type MirrorConfig = Extract<SceneObjectConfig, { type: 'mirror' }>;

export const createMirror = (params: {
  scene: Scene,
  config: RoomConfig,
  roomCenterPosition: { x: number, y: number, z: number },
  mirrorConfig: MirrorConfig,
}): TransformNode => {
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
  
  // Create root transform node for the mirror assembly
  const mirrorAssembly = new TransformNode(`mirror-assembly-${generateUUID()}`, scene);
  mirrorAssembly.position = wallConfig.mirrorPos;
  mirrorAssembly.rotation.y = wallConfig.rotation;
  
  // Create decorative border frame (4 pieces around the mirror)
  const frameHalfWidth = MIRROR_WIDTH / 2;
  const frameHalfHeight = MIRROR_HEIGHT / 2;
  
  // Frame material (painted white wood with texture)
  const frameMaterial = new StandardMaterial(`mirror-frame-material-${generateUUID()}`, scene);
  frameMaterial.diffuseColor = new Color3(FRAME_WHITE_COLOR, FRAME_WHITE_COLOR, FRAME_WHITE_COLOR); // White paint
  frameMaterial.specularColor = new Color3(FRAME_SPECULAR_COLOR, FRAME_SPECULAR_COLOR, FRAME_SPECULAR_COLOR); // Slight shine
  
  // Add wood grain texture properties
  frameMaterial.bumpTexture = null; // Would load wood grain normal map if available
  frameMaterial.roughness = 0.6; // Slightly rough painted wood surface
  
  // Top border with rounded corners
  const topBorder = MeshBuilder.CreateCylinder(
    `mirror-frame-top-${generateUUID()}`,
    { 
      height: MIRROR_WIDTH + FRAME_BORDER_WIDTH * 2, 
      diameter: FRAME_BORDER_WIDTH, 
      tessellation: 16,
    },
    scene,
  );
  topBorder.parent = mirrorAssembly;
  topBorder.position.y = frameHalfHeight + FRAME_BORDER_WIDTH / 2;
  topBorder.rotation.z = Math.PI / 2; // Rotate to lay horizontally
  topBorder.material = frameMaterial;
  topBorder.receiveShadows = true;
  
  // Bottom border with rounded corners
  const bottomBorder = MeshBuilder.CreateCylinder(
    `mirror-frame-bottom-${generateUUID()}`,
    { 
      height: MIRROR_WIDTH + FRAME_BORDER_WIDTH * 2, 
      diameter: FRAME_BORDER_WIDTH, 
      tessellation: 16,
    },
    scene,
  );
  bottomBorder.parent = mirrorAssembly;
  bottomBorder.position.y = -frameHalfHeight - FRAME_BORDER_WIDTH / 2;
  bottomBorder.rotation.z = Math.PI / 2; // Rotate to lay horizontally
  bottomBorder.material = frameMaterial;
  bottomBorder.receiveShadows = true;
  
  // Left border with rounded corners
  const leftBorder = MeshBuilder.CreateCylinder(
    `mirror-frame-left-${generateUUID()}`,
    { 
      height: MIRROR_HEIGHT, 
      diameter: FRAME_BORDER_WIDTH, 
      tessellation: 16,
    },
    scene,
  );
  leftBorder.parent = mirrorAssembly;
  leftBorder.position.x = -frameHalfWidth - FRAME_BORDER_WIDTH / 2;
  leftBorder.material = frameMaterial;
  leftBorder.receiveShadows = true;
  
  // Right border with rounded corners
  const rightBorder = MeshBuilder.CreateCylinder(
    `mirror-frame-right-${generateUUID()}`,
    { 
      height: MIRROR_HEIGHT, 
      diameter: FRAME_BORDER_WIDTH, 
      tessellation: 16,
    },
    scene,
  );
  rightBorder.parent = mirrorAssembly;
  rightBorder.position.x = frameHalfWidth + FRAME_BORDER_WIDTH / 2;
  rightBorder.material = frameMaterial;
  rightBorder.receiveShadows = true;
  
  // Create mirror surface (slightly recessed behind the frame)
  const mirror = MeshBuilder.CreateBox(
    `mirror-${generateUUID()}`,
    { width: MIRROR_WIDTH, height: MIRROR_HEIGHT, depth: MIRROR_THICKNESS },
    scene,
  );
  mirror.parent = mirrorAssembly;
  mirror.position.z = -FRAME_DEPTH / FRAME_RECESS_DIVISOR; // Recess mirror slightly behind frame
  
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
  console.log(`🪞 Created framed mirror on ${wall} wall at position:`, wallConfig.mirrorPos);
  
  return mirrorAssembly;
};
