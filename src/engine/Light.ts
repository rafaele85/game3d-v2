import { HemisphericLight, Scene, Vector3 } from '@babylonjs/core';

const LIGHT_DIRECTION_X = 0;
const LIGHT_DIRECTION_Y = 1;
const LIGHT_DIRECTION_Z = 0;
const LIGHT_INTENSITY = 0.7;

export const createHemisphericLight = (scene: Scene): HemisphericLight => {
  const light = new HemisphericLight('light', new Vector3(LIGHT_DIRECTION_X, LIGHT_DIRECTION_Y, LIGHT_DIRECTION_Z), scene);
  light.intensity = LIGHT_INTENSITY;
  
  return light;
};
