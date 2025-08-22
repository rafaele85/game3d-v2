import { UniversalCamera, Scene, Vector3 } from '@babylonjs/core';

const CAMERA_INERTIA = 0.45;
const CAMERA_ANGULAR_SENSITIVITY = 500;
const MAX_PITCH = Math.PI / 2;
const CAMERA_NEAR_PLANE = 0.2;

type CreateCameraParams = {
  canvas: HTMLCanvasElement,
  scene: Scene,
  position: Vector3,
};

export const clampPitchCamera = (camera: UniversalCamera, maxPitch: number): void => {
  const rx = camera.rotation.x;
  if (rx > maxPitch) {
    camera.rotation.x = maxPitch;
  } else if (rx < -maxPitch) {
    camera.rotation.x = -maxPitch;
  }
};

type CameraWithCleanup = UniversalCamera & {
  cleanup: () => void,
};

export const createCamera = ({ canvas, scene, position }: CreateCameraParams): CameraWithCleanup => {
  const camera = new UniversalCamera('camera', position, scene);
  camera.attachControl(canvas);
  camera.inertia = CAMERA_INERTIA;
  camera.angularSensibility = CAMERA_ANGULAR_SENSITIVITY;
  
  camera.minZ = CAMERA_NEAR_PLANE;
  
  // Explicitly set this as the active camera for the scene
  scene.activeCamera = camera;
  
  // Pointer lock handlers
  const handleCanvasClick = (): void => {
    canvas.requestPointerLock();
  };
  
  const handlePointerLockChange = (): void => {
    if (document.pointerLockElement === null) {
      // Pointer lock was released
    }
  };
  
  // Add event listeners
  canvas.addEventListener('click', handleCanvasClick);
  document.addEventListener('pointerlockchange', handlePointerLockChange);
  
  scene.registerBeforeRender(() => {
    clampPitchCamera(camera, MAX_PITCH);
  });
  
  // Add cleanup function
  const cameraWithCleanup = camera as CameraWithCleanup;
  cameraWithCleanup.cleanup = (): void => {
    canvas.removeEventListener('click', handleCanvasClick);
    document.removeEventListener('pointerlockchange', handlePointerLockChange);
  };
  
  return cameraWithCleanup;
};
