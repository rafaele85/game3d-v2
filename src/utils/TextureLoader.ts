import { Scene, Texture, StandardMaterial, Color3 } from '@babylonjs/core';
import { setupWorldGridTexture } from './WorldGridUV.js';

export type TextureConfig = {
  wallTexture: string,
  floorTexture: string,
  ceilingTexture: string,
};

const textureCache = new Map<string, Texture>();

const loadTexture = (scene: Scene, path: string): Texture => {
  if (textureCache.has(path)) {
    return textureCache.get(path) as Texture;
  }
  
  const texture = new Texture(path, scene);
  
  // Apply world-grid texture settings for proper tiling
  setupWorldGridTexture(texture);
  
  textureCache.set(path, texture);
  return texture;
};

type CreateTexturedMaterialParams = {
  scene: Scene,
  name: string,
  textureConfig: TextureConfig,
  surfaceType: 'wall' | 'floor' | 'ceiling',
};

export const createTexturedMaterial = ({ scene, name, textureConfig, surfaceType }: CreateTexturedMaterialParams): StandardMaterial => {
  const material = new StandardMaterial(name, scene);

  let texturePath: string;
  switch (surfaceType) {
  case 'wall':
    texturePath = textureConfig.wallTexture;
    break;
  case 'floor':
    texturePath = textureConfig.floorTexture;
    break;
  case 'ceiling':
    texturePath = textureConfig.ceilingTexture;
    break;
  }

  const texture = loadTexture(scene, texturePath);
  material.diffuseTexture = texture;

  return material;
};

export const createGrayMaterial = (scene: Scene, name: string): StandardMaterial => {
  const DOORWAY_PANEL_GRAY = 0.5;
  const material = new StandardMaterial(name, scene);
  material.diffuseColor = new Color3(DOORWAY_PANEL_GRAY, DOORWAY_PANEL_GRAY, DOORWAY_PANEL_GRAY);
  return material;
};
