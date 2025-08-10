import { ArcRotateCamera, Scene, Vector3 } from '@babylonjs/core';

const PI_DIVISOR_FOR_HALF = 2;
const HALF_PI = Math.PI / PI_DIVISOR_FOR_HALF;
const PI_DIVISOR_FOR_BETA = 2.5;
const CAMERA_ALPHA = -HALF_PI;
const CAMERA_BETA = Math.PI / PI_DIVISOR_FOR_BETA;
const CAMERA_RADIUS = 10;
const CAMERA_INERTIA = 0.45;
const CAMERA_ANGULAR_SENSITIVITY = 500;

export const createCamera = (canvas: HTMLCanvasElement, scene: Scene): ArcRotateCamera => {
  const camera = new ArcRotateCamera('camera', CAMERA_ALPHA, CAMERA_BETA, CAMERA_RADIUS, Vector3.Zero(), scene);
  camera.attachControl(canvas);
  camera.inertia = CAMERA_INERTIA;
  camera.angularSensibilityX = CAMERA_ANGULAR_SENSITIVITY;
  camera.angularSensibilityY = CAMERA_ANGULAR_SENSITIVITY;
  
  return camera;
};
