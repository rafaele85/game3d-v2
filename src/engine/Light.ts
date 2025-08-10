import { HemisphericLight, Scene, Vector3 } from '@babylonjs/core';

const LIGHT_DIRECTION_X = 0;
const LIGHT_DIRECTION_Y = 1;
const LIGHT_DIRECTION_Z = 0;
const LIGHT_INTENSITY = 0.7;

type CreateHemisphericLightParams = {
  scene: Scene;
  name: string;
};

export const createHemisphericLight = ({ scene, name }: CreateHemisphericLightParams) => {
  const light = new HemisphericLight(name, new Vector3(LIGHT_DIRECTION_X, LIGHT_DIRECTION_Y, LIGHT_DIRECTION_Z), scene);
  light.intensity = LIGHT_INTENSITY;
  
  return light;
};

type LightConfig = {
  relativePosition: {
    x: number;
    y: number;
    z: number;
  };
};

type CreateLightsParams = {
  scene: Scene;
  lightConfigs: LightConfig[];
  roomPosition: {
    x: number;
    y: number;
    z: number;
  };
};

export const createLights = ({ scene, lightConfigs, roomPosition }: CreateLightsParams) => {
  const lights: HemisphericLight[] = [];
  lightConfigs.forEach((lightConfig) => {
    const lightName = `light_${crypto.randomUUID()}`;
    const light = createHemisphericLight({ scene, name: lightName });
    light.setDirectionToTarget(new Vector3(
      roomPosition.x + lightConfig.relativePosition.x,
      roomPosition.y + lightConfig.relativePosition.y,
      roomPosition.z + lightConfig.relativePosition.z,
    ));
    lights.push(light);
  });
  return lights;
};
