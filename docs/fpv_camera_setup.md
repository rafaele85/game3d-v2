# FPV Camera Attachment Guide for True First Person View

## 1. Camera Position on Player's Body

Assuming the character's origin is at the feet and units are in meters:

-   **Eye height:** \~1.60--1.70 m (≈92% of total height).
-   **Lateral (X):** 0 (centered).
-   **Forward/back (Z):** −0.06 to −0.10 m behind the face plane.
-   **Pitch pivot:** Parent the camera to a `headAnchor` node attached
    to the head bone.

### Example Offset for `headAnchor`

-   **Y:** −0.10 m (eye level from head top).
-   **Z:** −0.06 m (slightly inside head).

------------------------------------------------------------------------

## 2. Showing Only Legs + Hands in FPV

Use a separate render setup for FPV.

### Approach

-   Keep a **third‑person full body mesh** for other players.
-   For FPV render:
    1.  **Viewmodel arms/hands** (separate mesh, optimized for close
        view).
    2.  **Legs** from full body (optional).
    3.  **Exclude torso + head**.

### Techniques

-   **Split meshes:** Export torso/head separately and exclude from FP
    camera.
-   **Layer masks:** Assign torso/head to a layer not rendered by FP
    camera.
-   **Headless body:** Omit head in local player's FP body.
-   **Near clip + freelook:** Set near clip \~0.02--0.05 m.

### Viewmodel Arms

-   Rendered only by FP camera.
-   Optional higher FOV (looks punchier).
-   Disable shadows/collisions for arms.

------------------------------------------------------------------------

## 3. Input & Rotation Logic

-   **Yaw (turn left/right):** Rotate the **body**.
-   **Pitch (look up/down):** Rotate only the **headAnchor + camera**.
-   Clamp pitch between −85° and +85°.

------------------------------------------------------------------------

## 4. Babylon.js Blueprint (TypeScript)

``` ts
const makeHeadAnchor = (skeleton: BABYLON.Skeleton, scene: BABYLON.Scene) => {
  const headBone = skeleton.bones.find(b => /head/i.test(b.name));
  const anchor = new BABYLON.TransformNode("fpHeadAnchor", scene);
  if (headBone) {
    anchor.parent = headBone.getTransformNode() ?? null;
  }
  anchor.position = new BABYLON.Vector3(0, -0.10, -0.06);
  return anchor;
};

const makeFPCamera = (scene: BABYLON.Scene, anchor: BABYLON.TransformNode) => {
  const cam = new BABYLON.UniversalCamera("fpCam", BABYLON.Vector3.Zero(), scene);
  cam.parent = anchor;
  cam.minZ = 0.03;
  cam.fov = BABYLON.Tools.ToRadians(75);
  cam.inertia = 0;
  cam.rotationQuaternion = new BABYLON.Quaternion();
  cam.attachControl(true);
  return cam;
};

const LAYERS = {
  WORLD: 0x10000000,
  LEGS:  0x20000000,
  ARMS:  0x40000000,
};

const assignLayers = (worldMeshes: BABYLON.AbstractMesh[], legs: BABYLON.AbstractMesh, arms: BABYLON.AbstractMesh) => {
  worldMeshes.forEach(m => m.layerMask = LAYERS.WORLD);
  legs.layerMask = LAYERS.LEGS;
  arms.layerMask = LAYERS.ARMS;
};

const setFPCameraLayers = (cam: BABYLON.Camera) => {
  cam.layerMask = LAYERS.WORLD | LAYERS.LEGS | LAYERS.ARMS;
};

const makeArmsCamera = (scene: BABYLON.Scene, anchor: BABYLON.TransformNode) => {
  const armsCam = new BABYLON.UniversalCamera("armsCam", BABYLON.Vector3.Zero(), scene);
  armsCam.parent = anchor;
  armsCam.minZ = 0.01;
  armsCam.fov = BABYLON.Tools.ToRadians(90);
  armsCam.layerMask = LAYERS.ARMS;
  scene.activeCameras = [scene.activeCamera as BABYLON.Camera, armsCam];
  return armsCam;
};

const setupLookControls = (scene: BABYLON.Scene, body: BABYLON.TransformNode, headAnchor: BABYLON.TransformNode) => {
  let yaw = 0;
  let pitch = 0;
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

  scene.onPointerObservable.add((poi) => {
    if (poi.type !== BABYLON.PointerEventTypes.POINTERMOVE || !poi.event.movementX) return;
    const sens = 0.0025;
    yaw -= poi.event.movementX * sens;
    pitch -= poi.event.movementY * sens;
    pitch = clamp(pitch, BABYLON.Tools.ToRadians(-85), BABYLON.Tools.ToRadians(85));

    body.rotationQuaternion = BABYLON.Quaternion.FromEulerAngles(0, yaw, 0);
    headAnchor.rotationQuaternion = BABYLON.Quaternion.FromEulerAngles(pitch, 0, 0);
  });
};
```

------------------------------------------------------------------------

## 5. Checklist

-   [ ] Camera anchored to head bone (`Y −0.10 m, Z −0.06 m`).
-   [ ] Yaw on **body**, pitch on **headAnchor + camera**.
-   [ ] Hide torso/head from FPV render (split mesh or layer mask).
-   [ ] Legs included in FP camera.
-   [ ] Viewmodel arms as separate mesh (or separate camera).
-   [ ] Near clip \~0.03 m, FOV 75° (world), 90° (arms).
-   [ ] Pitch clamp ±85°.
