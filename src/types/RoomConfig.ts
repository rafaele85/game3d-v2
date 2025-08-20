import { TextureConfig } from '../utils/TextureLoader.js';
import { SceneObjectConfig } from './SceneObjectConfig.js';

type LightConfig = {
  relativeDirection: {
    x: number,
    y: number,
    z: number,
  },
};

type RelativePosition = {
  previousRoom: string,
  direction: 'front' | 'back' | 'left' | 'right',
};

export type RoomConfig = {
  name: string,
  width: number,
  depth: number,
  height: number,
  positionRelative: RelativePosition,
  lights: LightConfig[],
  textureConfig: TextureConfig,
  doorways: ('front' | 'back' | 'left' | 'right')[],
  sceneObjects: SceneObjectConfig[],
};
