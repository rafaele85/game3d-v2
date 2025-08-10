import { Scene, MeshBuilder, Mesh, HemisphericLight, Vector3, StandardMaterial, Color3 } from '@babylonjs/core';
import { createLights } from './Light.js';

export const WALL_THICKNESS = 0.01;
export const WALL_SPACING = 0.09;
export const DOORWAY_WIDTH = 2;
export const DOORWAY_HEIGHT = 2.5;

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

export type RoomBounds = {
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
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
  bounds: RoomBounds,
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
  
  if (config.doorways.includes('front')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideWidth = (config.width - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const frontTopWall = MeshBuilder.CreateBox('frontWall-top', { 
        width: config.width, 
        height: topWallHeight, 
        depth: WALL_THICKNESS, 
      }, scene);
      frontTopWall.position = new Vector3(position.x, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
      frontTopWall.material = wallMaterial;
      walls.push(frontTopWall);
    }
    
    if (sideWidth > 0) {
      const frontLeftWall = MeshBuilder.CreateBox('frontWall-left', { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      frontLeftWall.position = new Vector3(position.x - config.width / 2 + sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
      frontLeftWall.material = wallMaterial;
      walls.push(frontLeftWall);
      
      const frontRightWall = MeshBuilder.CreateBox('frontWall-right', { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      frontRightWall.position = new Vector3(position.x + config.width / 2 - sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
      frontRightWall.material = wallMaterial;
      walls.push(frontRightWall);
    }
  } else {
    const frontWall = MeshBuilder.CreateBox('frontWall', { 
      width: config.width, 
      height: config.height, 
      depth: WALL_THICKNESS, 
    }, scene);
    frontWall.position = new Vector3(position.x, position.y + config.height / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
    frontWall.material = wallMaterial;
    walls.push(frontWall);
  }

  if (config.doorways.includes('back')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideWidth = (config.width - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const backTopWall = MeshBuilder.CreateBox('backWall-top', { 
        width: config.width, 
        height: topWallHeight, 
        depth: WALL_THICKNESS, 
      }, scene);
      backTopWall.position = new Vector3(position.x, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
      backTopWall.material = wallMaterial;
      walls.push(backTopWall);
    }
    
    if (sideWidth > 0) {
      const backLeftWall = MeshBuilder.CreateBox('backWall-left', { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      backLeftWall.position = new Vector3(position.x - config.width / 2 + sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
      backLeftWall.material = wallMaterial;
      walls.push(backLeftWall);
      
      const backRightWall = MeshBuilder.CreateBox('backWall-right', { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      backRightWall.position = new Vector3(position.x + config.width / 2 - sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
      backRightWall.material = wallMaterial;
      walls.push(backRightWall);
    }
  } else {
    const backWall = MeshBuilder.CreateBox('backWall', { 
      width: config.width, 
      height: config.height, 
      depth: WALL_THICKNESS, 
    }, scene);
    backWall.position = new Vector3(position.x, position.y + config.height / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
    backWall.material = wallMaterial;
    walls.push(backWall);
  }

  if (config.doorways.includes('left')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideDepth = (config.depth - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const leftTopWall = MeshBuilder.CreateBox('leftWall-top', { 
        width: WALL_THICKNESS, 
        height: topWallHeight, 
        depth: config.depth, 
      }, scene);
      leftTopWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z);
      leftTopWall.material = wallMaterial;
      walls.push(leftTopWall);
    }
    
    if (sideDepth > 0) {
      const leftFrontWall = MeshBuilder.CreateBox('leftWall-front', { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      leftFrontWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - sideDepth / 2);
      leftFrontWall.material = wallMaterial;
      walls.push(leftFrontWall);
      
      const leftBackWall = MeshBuilder.CreateBox('leftWall-back', { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      leftBackWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + sideDepth / 2);
      leftBackWall.material = wallMaterial;
      walls.push(leftBackWall);
    }
  } else {
    const leftWall = MeshBuilder.CreateBox('leftWall', { 
      width: WALL_THICKNESS, 
      height: config.height, 
      depth: config.depth, 
    }, scene);
    leftWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + config.height / 2, position.z);
    leftWall.material = wallMaterial;
    walls.push(leftWall);
  }

  if (config.doorways.includes('right')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideDepth = (config.depth - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const rightTopWall = MeshBuilder.CreateBox('rightWall-top', { 
        width: WALL_THICKNESS, 
        height: topWallHeight, 
        depth: config.depth, 
      }, scene);
      rightTopWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z);
      rightTopWall.material = wallMaterial;
      walls.push(rightTopWall);
    }
    
    if (sideDepth > 0) {
      const rightFrontWall = MeshBuilder.CreateBox('rightWall-front', { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      rightFrontWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - sideDepth / 2);
      rightFrontWall.material = wallMaterial;
      walls.push(rightFrontWall);
      
      const rightBackWall = MeshBuilder.CreateBox('rightWall-back', { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      rightBackWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + sideDepth / 2);
      rightBackWall.material = wallMaterial;
      walls.push(rightBackWall);
    }
  } else {
    const rightWall = MeshBuilder.CreateBox('rightWall', { 
      width: WALL_THICKNESS, 
      height: config.height, 
      depth: config.depth, 
    }, scene);
    rightWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + config.height / 2, position.z);
    rightWall.material = wallMaterial;
    walls.push(rightWall);
  }

  const lights = createLights({ scene, lightConfigs: config.lights, roomPosition: position });

  const effectiveWallThickness = WALL_THICKNESS + WALL_SPACING / 2;
  const bounds: RoomBounds = {
    minX: position.x - config.width / 2 + effectiveWallThickness,
    maxX: position.x + config.width / 2 - effectiveWallThickness,
    minZ: position.z - config.depth / 2 + effectiveWallThickness,
    maxZ: position.z + config.depth / 2 - effectiveWallThickness,
  };

  const meshes: RoomMeshes = { floor, ceiling, walls };
  
  return { config, position, meshes, lights, bounds };
};
