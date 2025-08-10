import { Scene, MeshBuilder, Mesh, HemisphericLight, Vector3 } from '@babylonjs/core';
import { createLights } from './Light.js';

const WALL_THICKNESS = 0.1;

type LightConfig = {
  relativePosition: {
    x: number;
    y: number;
    z: number;
  };
};

export type RoomConfig = {
  width: number;
  height: number;
  depth: number;
  position: {
    x: number;
    y: number;
    z: number;
  };
  lights: LightConfig[];
};

type RoomMeshes = {
  floor: Mesh;
  ceiling: Mesh;
  walls: Mesh[];
};

export type Room = {
  config: RoomConfig;
  meshes: RoomMeshes;
  lights: HemisphericLight[];
};

type CreateRoomParams = {
  scene: Scene;
  config: RoomConfig;
};

export const createRoom = ({ scene, config }: CreateRoomParams) => {
  const floor = MeshBuilder.CreateBox('floor', { 
    width: config.width, 
    height: WALL_THICKNESS, 
    depth: config.height, 
  }, scene);
  floor.position = new Vector3(config.position.x, config.position.y - WALL_THICKNESS / 2, config.position.z);

  const ceiling = MeshBuilder.CreateBox('ceiling', { 
    width: config.width, 
    height: WALL_THICKNESS, 
    depth: config.height, 
  }, scene);
  ceiling.position = new Vector3(config.position.x, config.position.y + config.depth - WALL_THICKNESS / 2, config.position.z);

  const walls: Mesh[] = [];
  
  const frontWall = MeshBuilder.CreateBox('frontWall', { 
    width: config.width, 
    height: config.depth, 
    depth: WALL_THICKNESS, 
  }, scene);
  frontWall.position = new Vector3(config.position.x, config.position.y + config.depth / 2, config.position.z + config.height / 2 - WALL_THICKNESS / 2);
  walls.push(frontWall);

  const backWall = MeshBuilder.CreateBox('backWall', { 
    width: config.width, 
    height: config.depth, 
    depth: WALL_THICKNESS, 
  }, scene);
  backWall.position = new Vector3(config.position.x, config.position.y + config.depth / 2, config.position.z - config.height / 2 + WALL_THICKNESS / 2);
  walls.push(backWall);

  const leftWall = MeshBuilder.CreateBox('leftWall', { 
    width: WALL_THICKNESS, 
    height: config.depth, 
    depth: config.height, 
  }, scene);
  leftWall.position = new Vector3(config.position.x - config.width / 2 + WALL_THICKNESS / 2, config.position.y + config.depth / 2, config.position.z);
  walls.push(leftWall);

  const rightWall = MeshBuilder.CreateBox('rightWall', { 
    width: WALL_THICKNESS, 
    height: config.depth, 
    depth: config.height, 
  }, scene);
  rightWall.position = new Vector3(config.position.x + config.width / 2 - WALL_THICKNESS / 2, config.position.y + config.depth / 2, config.position.z);
  walls.push(rightWall);

  const lights = createLights({ scene, lightConfigs: config.lights, roomPosition: config.position });

  const meshes: RoomMeshes = { floor, ceiling, walls };
  
  return { config, meshes, lights };
};
