import { Scene, MeshBuilder, Mesh, HemisphericLight, Vector3, StandardMaterial, Color3 } from '@babylonjs/core';
import { createLights } from './Light.js';

export const WALL_THICKNESS = 0.01;
export const WALL_SPACING = 0.09;
export const DOORWAY_WIDTH = 2;
export const DOORWAY_HEIGHT = 2;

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
  wallColor: {
    r: number,
    g: number,
    b: number,
  },
  doorways: ('front' | 'back' | 'left' | 'right')[],
};

type RoomMeshes = {
  floor: Mesh,
  ceiling: Mesh,
  walls: Mesh[],
};

export type Room = {
  config: RoomConfig,
  position: {
    x: number,
    y: number,
    z: number,
  },
  meshes: RoomMeshes,
  lights: HemisphericLight[],
};

type CreateRoomParams = {
  scene: Scene,
  config: RoomConfig,
  position: {
    x: number,
    y: number,
    z: number,
  },
};

export const createRoom = ({ scene, config, position }: CreateRoomParams) => {
  const floor = MeshBuilder.CreateBox('floor', { 
    width: config.width, 
    height: WALL_THICKNESS, 
    depth: config.depth, 
  }, scene);
  floor.position = new Vector3(position.x, position.y - WALL_THICKNESS / 2, position.z);

  const ceiling = MeshBuilder.CreateBox('ceiling', { 
    width: config.width, 
    height: WALL_THICKNESS, 
    depth: config.depth, 
  }, scene);
  ceiling.position = new Vector3(position.x, position.y + config.height - WALL_THICKNESS / 2, position.z);

  const wallMaterial = new StandardMaterial(`${config.name}-walls`, scene);
  wallMaterial.diffuseColor = new Color3(config.wallColor.r, config.wallColor.g, config.wallColor.b);

  const walls: Mesh[] = [];
  
  const frontWall = MeshBuilder.CreateBox('frontWall', { 
    width: config.width, 
    height: config.height, 
    depth: WALL_THICKNESS, 
  }, scene);
  frontWall.position = new Vector3(position.x, position.y + config.height / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
  frontWall.material = wallMaterial;
  walls.push(frontWall);

  const backWall = MeshBuilder.CreateBox('backWall', { 
    width: config.width, 
    height: config.height, 
    depth: WALL_THICKNESS, 
  }, scene);
  backWall.position = new Vector3(position.x, position.y + config.height / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
  backWall.material = wallMaterial;
  walls.push(backWall);

  const leftWall = MeshBuilder.CreateBox('leftWall', { 
    width: config.depth, 
    height: config.height, 
    depth: WALL_THICKNESS, 
  }, scene);
  leftWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + config.height / 2, position.z);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.material = wallMaterial;
  walls.push(leftWall);

  const rightWall = MeshBuilder.CreateBox('rightWall', { 
    width: config.depth, 
    height: config.height, 
    depth: WALL_THICKNESS, 
  }, scene);
  rightWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + config.height / 2, position.z);
  rightWall.rotation.y = Math.PI / 2;
  rightWall.material = wallMaterial;
  walls.push(rightWall);

  const lights = createLights({ scene, lightConfigs: config.lights, roomPosition: position });

  const meshes: RoomMeshes = { floor, ceiling, walls };
  
  return { config, position, meshes, lights };
};
