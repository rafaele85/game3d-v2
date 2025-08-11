import { Scene, MeshBuilder, Mesh, HemisphericLight, Vector3 } from '@babylonjs/core';
import { createLights } from './Light.js';
import { TextureConfig, createTexturedMaterial, createGrayMaterial } from '../utils/TextureLoader.js';

export const WALL_THICKNESS = 0.01;
export const WALL_SPACING = 0.09;
export const DOORWAY_WIDTH = 2;
export const DOORWAY_HEIGHT = 2.5;

const generateUUID = (): string => {
  return globalThis.crypto.randomUUID();
};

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
  textureConfig: TextureConfig,
  doorways: ('front' | 'back' | 'left' | 'right')[],
};

type RoomMeshes = {
  floor: Mesh,
  ceiling: Mesh,
  walls: Mesh[],
  doorwayPanels: Mesh[],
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
  const floor = MeshBuilder.CreateBox(`floor-${generateUUID()}`, { 
    width: config.width, 
    height: WALL_THICKNESS, 
    depth: config.depth, 
  }, scene);
  floor.position = new Vector3(position.x, position.y - WALL_THICKNESS / 2, position.z);
  const floorMaterial = createTexturedMaterial({ scene, name: `${config.name}-floor`, textureConfig: config.textureConfig, surfaceType: 'floor' });
  floor.material = floorMaterial;

  const ceiling = MeshBuilder.CreateBox(`ceiling-${generateUUID()}`, { 
    width: config.width, 
    height: WALL_THICKNESS, 
    depth: config.depth, 
  }, scene);
  ceiling.position = new Vector3(position.x, position.y + config.height - WALL_THICKNESS / 2, position.z);
  const ceilingMaterial = createTexturedMaterial({ scene, name: `${config.name}-ceiling`, textureConfig: config.textureConfig, surfaceType: 'ceiling' });
  ceiling.material = ceilingMaterial;

  const walls: Mesh[] = [];
  const doorwayPanels: Mesh[] = [];
  
  const grayMaterial = createGrayMaterial(scene, `${config.name}-doorways`);
  
  const wallMaterial = createTexturedMaterial({ scene, name: `${config.name}-walls-temp`, textureConfig: config.textureConfig, surfaceType: 'wall' });
  
  if (config.doorways.includes('front')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideWidth = (config.width - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const frontTopWall = MeshBuilder.CreateBox(`frontWall-top-${generateUUID()}`, { 
        width: config.width, 
        height: topWallHeight, 
        depth: WALL_THICKNESS, 
      }, scene);
      frontTopWall.position = new Vector3(position.x, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
      const frontTopMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-front-top`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      frontTopWall.material = frontTopMaterial;
      walls.push(frontTopWall);
    }
    
    if (sideWidth > 0) {
      const frontLeftWall = MeshBuilder.CreateBox(`frontWall-left-${generateUUID()}`, { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      frontLeftWall.position = new Vector3(position.x - config.width / 2 + sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
      const frontLeftMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-front-left`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      frontLeftWall.material = frontLeftMaterial;
      walls.push(frontLeftWall);
      
      const frontRightWall = MeshBuilder.CreateBox(`frontWall-right-${generateUUID()}`, { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      frontRightWall.position = new Vector3(position.x + config.width / 2 - sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
      const frontRightMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-front-right`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      frontRightWall.material = frontRightMaterial;
      walls.push(frontRightWall);
    }
    
    const frontDoorwayLeft = MeshBuilder.CreateBox(`frontDoorway-left-${generateUUID()}`, { 
      width: WALL_THICKNESS, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_SPACING, 
    }, scene);
    frontDoorwayLeft.position = new Vector3(position.x - DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 + WALL_SPACING / 2);
    frontDoorwayLeft.material = grayMaterial;
    doorwayPanels.push(frontDoorwayLeft);
    
    const frontDoorwayRight = MeshBuilder.CreateBox(`frontDoorway-right-${generateUUID()}`, { 
      width: WALL_THICKNESS, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_SPACING, 
    }, scene);
    frontDoorwayRight.position = new Vector3(position.x + DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 + WALL_SPACING / 2);
    frontDoorwayRight.material = grayMaterial;
    doorwayPanels.push(frontDoorwayRight);
    
    const frontDoorwayTop = MeshBuilder.CreateBox(`frontDoorway-top-${generateUUID()}`, { 
      width: DOORWAY_WIDTH, 
      height: WALL_THICKNESS, 
      depth: WALL_SPACING, 
    }, scene);
    frontDoorwayTop.position = new Vector3(position.x, position.y + DOORWAY_HEIGHT, position.z + config.depth / 2 + WALL_SPACING / 2);
    frontDoorwayTop.material = grayMaterial;
    doorwayPanels.push(frontDoorwayTop);
    
    const frontDoorwayBottom = MeshBuilder.CreateBox(`frontDoorway-bottom-${generateUUID()}`, { 
      width: DOORWAY_WIDTH, 
      height: WALL_THICKNESS, 
      depth: WALL_SPACING, 
    }, scene);
    frontDoorwayBottom.position = new Vector3(position.x, position.y, position.z + config.depth / 2 + WALL_SPACING / 2);
    frontDoorwayBottom.material = grayMaterial;
    doorwayPanels.push(frontDoorwayBottom);
  } else {
    const frontWall = MeshBuilder.CreateBox(`frontWall-${generateUUID()}`, { 
      width: config.width, 
      height: config.height, 
      depth: WALL_THICKNESS, 
    }, scene);
    frontWall.position = new Vector3(position.x, position.y + config.height / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2);
    const frontWallMaterial = createTexturedMaterial({ 
      scene, 
      name: `${config.name}-front`, 
      textureConfig: config.textureConfig, 
      surfaceType: 'wall',
    });
    frontWall.material = frontWallMaterial;
    walls.push(frontWall);
  }

  if (config.doorways.includes('back')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideWidth = (config.width - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const backTopWall = MeshBuilder.CreateBox(`backWall-top-${generateUUID()}`, { 
        width: config.width, 
        height: topWallHeight, 
        depth: WALL_THICKNESS, 
      }, scene);
      backTopWall.position = new Vector3(position.x, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
      backTopWall.material = wallMaterial;
      walls.push(backTopWall);
    }
    
    if (sideWidth > 0) {
      const backLeftWall = MeshBuilder.CreateBox(`backWall-left-${generateUUID()}`, { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      backLeftWall.position = new Vector3(position.x - config.width / 2 + sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
      backLeftWall.material = wallMaterial;
      walls.push(backLeftWall);
      
      const backRightWall = MeshBuilder.CreateBox(`backWall-right-${generateUUID()}`, { 
        width: sideWidth, 
        height: DOORWAY_HEIGHT, 
        depth: WALL_THICKNESS, 
      }, scene);
      backRightWall.position = new Vector3(position.x + config.width / 2 - sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
      backRightWall.material = wallMaterial;
      walls.push(backRightWall);
    }
    
    const backDoorwayLeft = MeshBuilder.CreateBox(`backDoorway-left-${generateUUID()}`, { 
      width: WALL_THICKNESS, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_SPACING, 
    }, scene);
    backDoorwayLeft.position = new Vector3(position.x - DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 - WALL_SPACING / 2);
    backDoorwayLeft.material = grayMaterial;
    doorwayPanels.push(backDoorwayLeft);
    
    const backDoorwayRight = MeshBuilder.CreateBox(`backDoorway-right-${generateUUID()}`, { 
      width: WALL_THICKNESS, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_SPACING, 
    }, scene);
    backDoorwayRight.position = new Vector3(position.x + DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 - WALL_SPACING / 2);
    backDoorwayRight.material = grayMaterial;
    doorwayPanels.push(backDoorwayRight);
    
    const backDoorwayTop = MeshBuilder.CreateBox(`backDoorway-top-${generateUUID()}`, { 
      width: DOORWAY_WIDTH, 
      height: WALL_THICKNESS, 
      depth: WALL_SPACING, 
    }, scene);
    backDoorwayTop.position = new Vector3(position.x, position.y + DOORWAY_HEIGHT, position.z - config.depth / 2 - WALL_SPACING / 2);
    backDoorwayTop.material = grayMaterial;
    doorwayPanels.push(backDoorwayTop);
    
    const backDoorwayBottom = MeshBuilder.CreateBox(`backDoorway-bottom-${generateUUID()}`, { 
      width: DOORWAY_WIDTH, 
      height: WALL_THICKNESS, 
      depth: WALL_SPACING, 
    }, scene);
    backDoorwayBottom.position = new Vector3(position.x, position.y, position.z - config.depth / 2 - WALL_SPACING / 2);
    backDoorwayBottom.material = grayMaterial;
    doorwayPanels.push(backDoorwayBottom);
  } else {
    const backWall = MeshBuilder.CreateBox(`backWall-${generateUUID()}`, { 
      width: config.width, 
      height: config.height, 
      depth: WALL_THICKNESS, 
    }, scene);
    backWall.position = new Vector3(position.x, position.y + config.height / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2);
    const backWallMaterial = createTexturedMaterial({ 
      scene, 
      name: `${config.name}-back`, 
      textureConfig: config.textureConfig, 
      surfaceType: 'wall',
    });
    backWall.material = backWallMaterial;
    walls.push(backWall);
  }

  if (config.doorways.includes('left')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideDepth = (config.depth - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const leftTopWall = MeshBuilder.CreateBox(`leftWall-top-${generateUUID()}`, { 
        width: WALL_THICKNESS, 
        height: topWallHeight, 
        depth: config.depth, 
      }, scene);
      leftTopWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z);
      const leftTopMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-left-top`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      leftTopWall.material = leftTopMaterial;
      walls.push(leftTopWall);
    }
    
    if (sideDepth > 0) {
      const leftFrontWall = MeshBuilder.CreateBox(`leftWall-front-${generateUUID()}`, { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      leftFrontWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - sideDepth / 2);
      const leftFrontMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-left-front`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      leftFrontWall.material = leftFrontMaterial;
      walls.push(leftFrontWall);
      
      const leftBackWall = MeshBuilder.CreateBox(`leftWall-back-${generateUUID()}`, { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      leftBackWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + sideDepth / 2);
      const leftBackMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-left-back`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      leftBackWall.material = leftBackMaterial;
      walls.push(leftBackWall);
    }
    
    const leftDoorwayFront = MeshBuilder.CreateBox(`leftDoorway-front-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_THICKNESS, 
    }, scene);
    leftDoorwayFront.position = new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z + DOORWAY_WIDTH / 2);
    leftDoorwayFront.material = grayMaterial;
    doorwayPanels.push(leftDoorwayFront);
    
    const leftDoorwayBack = MeshBuilder.CreateBox(`leftDoorway-back-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_THICKNESS, 
    }, scene);
    leftDoorwayBack.position = new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z - DOORWAY_WIDTH / 2);
    leftDoorwayBack.material = grayMaterial;
    doorwayPanels.push(leftDoorwayBack);
    
    const leftDoorwayTop = MeshBuilder.CreateBox(`leftDoorway-top-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: WALL_THICKNESS, 
      depth: DOORWAY_WIDTH, 
    }, scene);
    leftDoorwayTop.position = new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y + DOORWAY_HEIGHT, position.z);
    leftDoorwayTop.material = grayMaterial;
    doorwayPanels.push(leftDoorwayTop);
    
    const leftDoorwayBottom = MeshBuilder.CreateBox(`leftDoorway-bottom-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: WALL_THICKNESS, 
      depth: DOORWAY_WIDTH, 
    }, scene);
    leftDoorwayBottom.position = new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y, position.z);
    leftDoorwayBottom.material = grayMaterial;
    doorwayPanels.push(leftDoorwayBottom);
  } else {
    const leftWall = MeshBuilder.CreateBox(`leftWall-${generateUUID()}`, { 
      width: WALL_THICKNESS, 
      height: config.height, 
      depth: config.depth, 
    }, scene);
    leftWall.position = new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + config.height / 2, position.z);
    const leftWallMaterial = createTexturedMaterial({ 
      scene, 
      name: `${config.name}-left`, 
      textureConfig: config.textureConfig, 
      surfaceType: 'wall',
    });
    leftWall.material = leftWallMaterial;
    walls.push(leftWall);
  }

  if (config.doorways.includes('right')) {
    const topWallHeight = config.height - DOORWAY_HEIGHT;
    const sideDepth = (config.depth - DOORWAY_WIDTH) / 2;
    
    if (topWallHeight > 0) {
      const rightTopWall = MeshBuilder.CreateBox(`rightWall-top-${generateUUID()}`, { 
        width: WALL_THICKNESS, 
        height: topWallHeight, 
        depth: config.depth, 
      }, scene);
      rightTopWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z);
      const rightTopMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-right-top`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      rightTopWall.material = rightTopMaterial;
      walls.push(rightTopWall);
    }
    
    if (sideDepth > 0) {
      const rightFrontWall = MeshBuilder.CreateBox(`rightWall-front-${generateUUID()}`, { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      rightFrontWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - sideDepth / 2);
      const rightFrontMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-right-front`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      rightFrontWall.material = rightFrontMaterial;
      walls.push(rightFrontWall);
      
      const rightBackWall = MeshBuilder.CreateBox(`rightWall-back-${generateUUID()}`, { 
        width: WALL_THICKNESS, 
        height: DOORWAY_HEIGHT, 
        depth: sideDepth, 
      }, scene);
      rightBackWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + sideDepth / 2);
      const rightBackMaterial = createTexturedMaterial({ 
        scene, 
        name: `${config.name}-right-back`, 
        textureConfig: config.textureConfig, 
        surfaceType: 'wall',
      });
      rightBackWall.material = rightBackMaterial;
      walls.push(rightBackWall);
    }
    
    const rightDoorwayFront = MeshBuilder.CreateBox(`rightDoorway-front-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_THICKNESS, 
    }, scene);
    rightDoorwayFront.position = new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z + DOORWAY_WIDTH / 2);
    rightDoorwayFront.material = grayMaterial;
    doorwayPanels.push(rightDoorwayFront);
    
    const rightDoorwayBack = MeshBuilder.CreateBox(`rightDoorway-back-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: DOORWAY_HEIGHT, 
      depth: WALL_THICKNESS, 
    }, scene);
    rightDoorwayBack.position = new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z - DOORWAY_WIDTH / 2);
    rightDoorwayBack.material = grayMaterial;
    doorwayPanels.push(rightDoorwayBack);
    
    const rightDoorwayTop = MeshBuilder.CreateBox(`rightDoorway-top-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: WALL_THICKNESS, 
      depth: DOORWAY_WIDTH, 
    }, scene);
    rightDoorwayTop.position = new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y + DOORWAY_HEIGHT, position.z);
    rightDoorwayTop.material = grayMaterial;
    doorwayPanels.push(rightDoorwayTop);
    
    const rightDoorwayBottom = MeshBuilder.CreateBox(`rightDoorway-bottom-${generateUUID()}`, { 
      width: WALL_SPACING, 
      height: WALL_THICKNESS, 
      depth: DOORWAY_WIDTH, 
    }, scene);
    rightDoorwayBottom.position = new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y, position.z);
    rightDoorwayBottom.material = grayMaterial;
    doorwayPanels.push(rightDoorwayBottom);
  } else {
    const rightWall = MeshBuilder.CreateBox(`rightWall-${generateUUID()}`, { 
      width: WALL_THICKNESS, 
      height: config.height, 
      depth: config.depth, 
    }, scene);
    rightWall.position = new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + config.height / 2, position.z);
    const rightWallMaterial = createTexturedMaterial({ 
      scene, 
      name: `${config.name}-right`, 
      textureConfig: config.textureConfig, 
      surfaceType: 'wall',
    });
    rightWall.material = rightWallMaterial;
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

  const meshes: RoomMeshes = { floor, ceiling, walls, doorwayPanels };
  
  return { config, position, meshes, lights, bounds };
};
