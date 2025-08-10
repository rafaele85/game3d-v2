import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';

const CAMERA_INERTIA = 0.45;
const CAMERA_ANGULAR_SENSITIVITY = 500;
const MAX_PITCH = Math.PI / 2;

type CreateCameraParams = {
  canvas: HTMLCanvasElement;
  scene: Scene;
  position: Vector3;
};

export const clampPitchCamera = (camera: UniversalCamera, maxPitch: number): void => {
  const rx = camera.rotation.x;
  if (rx > maxPitch) {
    camera.rotation.x = maxPitch;
  } else if (rx < -maxPitch) {
    camera.rotation.x = -maxPitch;
  }
};

export const createCamera = ({ canvas, scene, position }: CreateCameraParams) => {
  const camera = new UniversalCamera('camera', position, scene);
  camera.attachControl(canvas);
  camera.inertia = CAMERA_INERTIA;
  camera.angularSensibility = CAMERA_ANGULAR_SENSITIVITY;
  
  scene.registerBeforeRender(() => {
    clampPitchCamera(camera, MAX_PITCH);
  });
  
  return camera;
};
