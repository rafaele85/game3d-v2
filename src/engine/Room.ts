import { Scene, MeshBuilder, Mesh, HemisphericLight, Vector3, StandardMaterial } from '@babylonjs/core';
import { createLights } from './Light.js';
import { TextureConfig, createTexturedMaterial, createGrayMaterial } from '../utils/TextureLoader.js';

export const WALL_THICKNESS = 0.01;
export const WALL_SPACING = 0.09;
export const DOORWAY_WIDTH = 2;
export const DOORWAY_HEIGHT = 2.5;

const generateUUID = (): string => {
  return globalThis.crypto.randomUUID();
};

const createFloorCeiling = (params: { scene: Scene, config: RoomConfig, position: { x: number, y: number, z: number } }) => {
  const { scene, config, position } = params;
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

  return { floor, ceiling };
};

const createDoorwayPanels = (params: {
  scene: Scene,
  config: RoomConfig,
  position: { x: number, y: number, z: number },
  direction: 'front' | 'back' | 'left' | 'right',
  grayMaterial: StandardMaterial,
}): Mesh[] => {
  const { scene, config, position, direction, grayMaterial } = params;
  const panels: Mesh[] = [];
  
  const directionConfigs = {
    front: {
      left: {
        pos: new Vector3(position.x - DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 + WALL_SPACING / 2),
        size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: WALL_SPACING },
      },
      right: {
        pos: new Vector3(position.x + DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 + WALL_SPACING / 2),
        size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: WALL_SPACING },
      },
      top: {
        pos: new Vector3(position.x, position.y + DOORWAY_HEIGHT, position.z + config.depth / 2 + WALL_SPACING / 2),
        size: { width: DOORWAY_WIDTH, height: WALL_THICKNESS, depth: WALL_SPACING },
      },
      bottom: {
        pos: new Vector3(position.x, position.y, position.z + config.depth / 2 + WALL_SPACING / 2),
        size: { width: DOORWAY_WIDTH, height: WALL_THICKNESS, depth: WALL_SPACING },
      },
    },
    back: {
      left: {
        pos: new Vector3(position.x - DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 - WALL_SPACING / 2),
        size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: WALL_SPACING },
      },
      right: {
        pos: new Vector3(position.x + DOORWAY_WIDTH / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 - WALL_SPACING / 2),
        size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: WALL_SPACING },
      },
      top: {
        pos: new Vector3(position.x, position.y + DOORWAY_HEIGHT, position.z - config.depth / 2 - WALL_SPACING / 2),
        size: { width: DOORWAY_WIDTH, height: WALL_THICKNESS, depth: WALL_SPACING },
      },
      bottom: {
        pos: new Vector3(position.x, position.y, position.z - config.depth / 2 - WALL_SPACING / 2),
        size: { width: DOORWAY_WIDTH, height: WALL_THICKNESS, depth: WALL_SPACING },
      },
    },
    left: {
      left: {
        pos: new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z + DOORWAY_WIDTH / 2),
        size: { width: WALL_SPACING, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
      },
      right: {
        pos: new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z - DOORWAY_WIDTH / 2),
        size: { width: WALL_SPACING, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
      },
      top: {
        pos: new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y + DOORWAY_HEIGHT, position.z),
        size: { width: WALL_SPACING, height: WALL_THICKNESS, depth: DOORWAY_WIDTH },
      },
      bottom: {
        pos: new Vector3(position.x - config.width / 2 - WALL_SPACING / 2, position.y, position.z),
        size: { width: WALL_SPACING, height: WALL_THICKNESS, depth: DOORWAY_WIDTH },
      },
    },
    right: {
      left: {
        pos: new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z + DOORWAY_WIDTH / 2),
        size: { width: WALL_SPACING, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
      },
      right: {
        pos: new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y + DOORWAY_HEIGHT / 2, position.z - DOORWAY_WIDTH / 2),
        size: { width: WALL_SPACING, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
      },
      top: {
        pos: new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y + DOORWAY_HEIGHT, position.z),
        size: { width: WALL_SPACING, height: WALL_THICKNESS, depth: DOORWAY_WIDTH },
      },
      bottom: {
        pos: new Vector3(position.x + config.width / 2 + WALL_SPACING / 2, position.y, position.z),
        size: { width: WALL_SPACING, height: WALL_THICKNESS, depth: DOORWAY_WIDTH },
      },
    },
  };
  
  const dirConfig = directionConfigs[direction];
  const panelTypes: ('left' | 'right' | 'top' | 'bottom')[] = ['left', 'right', 'top', 'bottom'];
  
  for (const panelType of panelTypes) {
    const panelConfig = dirConfig[panelType];
    const panel = MeshBuilder.CreateBox(`${direction}Doorway-${panelType}-${generateUUID()}`, panelConfig.size, scene);
    panel.position = panelConfig.pos;
    panel.material = grayMaterial;
    panels.push(panel);
  }
  
  return panels;
};

const createFullWall = (params: {
  scene: Scene,
  config: RoomConfig,
  position: { x: number, y: number, z: number },
  direction: 'front' | 'back' | 'left' | 'right',
}): Mesh => {
  const { scene, config, position, direction } = params;
  const wallConfigs = {
    front: {
      size: { width: config.width, height: config.height, depth: WALL_THICKNESS },
      pos: new Vector3(position.x, position.y + config.height / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2),
    },
    back: {
      size: { width: config.width, height: config.height, depth: WALL_THICKNESS },
      pos: new Vector3(position.x, position.y + config.height / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2),
    },
    left: {
      size: { width: WALL_THICKNESS, height: config.height, depth: config.depth },
      pos: new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + config.height / 2, position.z),
    },
    right: {
      size: { width: WALL_THICKNESS, height: config.height, depth: config.depth },
      pos: new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + config.height / 2, position.z),
    },
  };
  
  const wallConfig = wallConfigs[direction];
  const wall = MeshBuilder.CreateBox(`${direction}Wall-${generateUUID()}`, wallConfig.size, scene);
  wall.position = wallConfig.pos;
  
  const material = createTexturedMaterial({
    scene,
    name: `${config.name}-${direction}`,
    textureConfig: config.textureConfig,
    surfaceType: 'wall',
  });
  wall.material = material;
  
  return wall;
};

const createWallSegments = (params: {
  scene: Scene,
  config: RoomConfig,
  position: { x: number, y: number, z: number },
  direction: 'front' | 'back' | 'left' | 'right',
}): Mesh[] => {
  const { scene, config, position, direction } = params;
  const walls: Mesh[] = [];
  const topWallHeight = config.height - DOORWAY_HEIGHT;
  
  if (direction === 'front' || direction === 'back') {
    const sideWidth = (config.width - DOORWAY_WIDTH) / 2;
    const zOffset = direction === 'front' 
      ? config.depth / 2 - WALL_THICKNESS / 2 
      : -config.depth / 2 + WALL_THICKNESS / 2;
    
    // Top wall segment
    if (topWallHeight > 0) {
      const topWall = MeshBuilder.CreateBox(`${direction}Wall-top-${generateUUID()}`, {
        width: config.width,
        height: topWallHeight,
        depth: WALL_THICKNESS,
      }, scene);
      topWall.position = new Vector3(position.x, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z + zOffset);
      
      const topMaterial = createTexturedMaterial({
        scene,
        name: `${config.name}-${direction}-top`,
        textureConfig: config.textureConfig,
        surfaceType: 'wall',
      });
      topWall.material = topMaterial;
      walls.push(topWall);
    }
    
    // Left and right segments
    if (sideWidth > 0) {
      const leftWall = MeshBuilder.CreateBox(`${direction}Wall-left-${generateUUID()}`, {
        width: sideWidth,
        height: DOORWAY_HEIGHT,
        depth: WALL_THICKNESS,
      }, scene);
      leftWall.position = new Vector3(position.x - config.width / 2 + sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + zOffset);
      
      const leftMaterial = createTexturedMaterial({
        scene,
        name: `${config.name}-${direction}-left`,
        textureConfig: config.textureConfig,
        surfaceType: 'wall',
      });
      leftWall.material = leftMaterial;
      walls.push(leftWall);
      
      const rightWall = MeshBuilder.CreateBox(`${direction}Wall-right-${generateUUID()}`, {
        width: sideWidth,
        height: DOORWAY_HEIGHT,
        depth: WALL_THICKNESS,
      }, scene);
      rightWall.position = new Vector3(position.x + config.width / 2 - sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + zOffset);
      
      const rightMaterial = createTexturedMaterial({
        scene,
        name: `${config.name}-${direction}-right`,
        textureConfig: config.textureConfig,
        surfaceType: 'wall',
      });
      rightWall.material = rightMaterial;
      walls.push(rightWall);
    }
  } else { // left or right
    const sideDepth = (config.depth - DOORWAY_WIDTH) / 2;
    const xOffset = direction === 'left' 
      ? -config.width / 2 + WALL_THICKNESS / 2 
      : config.width / 2 - WALL_THICKNESS / 2;
    
    // Top wall segment
    if (topWallHeight > 0) {
      const topWall = MeshBuilder.CreateBox(`${direction}Wall-top-${generateUUID()}`, {
        width: WALL_THICKNESS,
        height: topWallHeight,
        depth: config.depth,
      }, scene);
      topWall.position = new Vector3(position.x + xOffset, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z);
      
      const topMaterial = createTexturedMaterial({
        scene,
        name: `${config.name}-${direction}-top`,
        textureConfig: config.textureConfig,
        surfaceType: 'wall',
      });
      topWall.material = topMaterial;
      walls.push(topWall);
    }
    
    // Front and back segments
    if (sideDepth > 0) {
      const frontWall = MeshBuilder.CreateBox(`${direction}Wall-front-${generateUUID()}`, {
        width: WALL_THICKNESS,
        height: DOORWAY_HEIGHT,
        depth: sideDepth,
      }, scene);
      frontWall.position = new Vector3(position.x + xOffset, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - sideDepth / 2);
      
      const frontMaterial = createTexturedMaterial({
        scene,
        name: `${config.name}-${direction}-front`,
        textureConfig: config.textureConfig,
        surfaceType: 'wall',
      });
      frontWall.material = frontMaterial;
      walls.push(frontWall);
      
      const backWall = MeshBuilder.CreateBox(`${direction}Wall-back-${generateUUID()}`, {
        width: WALL_THICKNESS,
        height: DOORWAY_HEIGHT,
        depth: sideDepth,
      }, scene);
      backWall.position = new Vector3(position.x + xOffset, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + sideDepth / 2);
      
      const backMaterial = createTexturedMaterial({
        scene,
        name: `${config.name}-${direction}-back`,
        textureConfig: config.textureConfig,
        surfaceType: 'wall',
      });
      backWall.material = backMaterial;
      walls.push(backWall);
    }
  }
  
  return walls;
};

const createAllWalls = (params: { scene: Scene, config: RoomConfig, position: { x: number, y: number, z: number } }) => {
  const { scene, config, position } = params;
  const walls: Mesh[] = [];
  const doorwayPanels: Mesh[] = [];
  const grayMaterial = createGrayMaterial(scene, `${config.name}-doorways`);
  
  const directions: ('front' | 'back' | 'left' | 'right')[] = ['front', 'back', 'left', 'right'];
  
  for (const direction of directions) {
    if (config.doorways.includes(direction)) {
      // Create wall segments around doorway
      const wallSegments = createWallSegments({ scene, config, position, direction });
      walls.push(...wallSegments);
      
      // Create doorway panels
      const panels = createDoorwayPanels({ scene, config, position, direction, grayMaterial });
      doorwayPanels.push(...panels);
    } else {
      // Create full wall
      const wall = createFullWall({ scene, config, position, direction });
      walls.push(wall);
    }
  }
  
  return { walls, doorwayPanels };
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
  // Create floor and ceiling
  const { floor, ceiling } = createFloorCeiling({ scene, config, position });
  
  // Create all walls and doorway panels
  const { walls, doorwayPanels } = createAllWalls({ scene, config, position });
  
  // Create lights
  const lights = createLights({ scene, lightConfigs: config.lights, roomPosition: position });

  // Calculate room bounds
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
