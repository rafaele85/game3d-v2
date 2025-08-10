import { HemisphericLight, Scene, Vector3 } from '@babylonjs/core';

const LIGHT_INTENSITY = 0.4;

export type LightConfig = {
  relativeDirection: {
    x: number,
    y: number,
    z: number,
  },
};

type CreateHemisphericLightParams = {
  scene: Scene,
  name: string,
  direction: Vector3,
};

export const createHemisphericLight = ({ scene, name, direction }: CreateHemisphericLightParams) => {
  const light = new HemisphericLight(name, direction, scene);
  light.intensity = LIGHT_INTENSITY;
  return light;
};

type CreateLightsParams = {
  scene: Scene,
  lightConfigs: LightConfig[],
  roomPosition: {
    x: number,
    y: number,
    z: number,
  },
};

export const createLights = ({ scene, lightConfigs, roomPosition }: CreateLightsParams) => {
  const lights: HemisphericLight[] = [];
  lightConfigs.forEach((lightConfig) => {
    const lightName = `light_${crypto.randomUUID()}`;
    const target = new Vector3(
      roomPosition.x + lightConfig.relativeDirection.x,
      roomPosition.y + lightConfig.relativeDirection.y,
      roomPosition.z + lightConfig.relativeDirection.z,
    );
    const light = createHemisphericLight({ scene, name: lightName, direction: target });
    light.setDirectionToTarget(target);
    lights.push(light);
  });
  return lights;
};
