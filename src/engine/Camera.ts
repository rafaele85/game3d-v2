import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';

const CAMERA_INERTIA = 0.45;
const CAMERA_ANGULAR_SENSITIVITY = 500;

type CreateCameraParams = {
  canvas: HTMLCanvasElement;
  scene: Scene;
  position: Vector3;
};

export const createCamera = ({ canvas, scene, position }: CreateCameraParams) => {
  const camera = new UniversalCamera('camera', position, scene);
  camera.attachControl(canvas);
  camera.inertia = CAMERA_INERTIA;
  camera.angularSensibility = CAMERA_ANGULAR_SENSITIVITY;
  
  return camera;
};
