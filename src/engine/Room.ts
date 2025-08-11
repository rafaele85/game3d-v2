import { Scene, MeshBuilder, Mesh, HemisphericLight, Vector3, StandardMaterial, DynamicTexture } from '@babylonjs/core';
import { createLights } from './Light.js';
import { TextureConfig, createTexturedMaterial, createGrayMaterial } from '../utils/TextureLoader.js';
import { generateUUID } from '../utils/uuid.js';
import { createSceneObjects } from './SceneObject.js';

export const WALL_THICKNESS = 0.01;
export const WALL_SPACING = 0.09;
export const DOORWAY_WIDTH = 2;
export const DOORWAY_HEIGHT = 2.5;
export const PLAQUE_WIDTH = 1;
export const PLAQUE_HEIGHT = 0.5;
export const PLAQUE_THICKNESS = 0.05;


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
  
  // Rotate back and left walls 180 degrees around Y axis for proper texture mirroring
  if (direction === 'back' || direction === 'left') {
    wall.rotation.y = Math.PI;
  }
  
  // Create DynamicTexture for walls to allow rotation when needed
  const dynamicTexture = new DynamicTexture(`wall-${config.name}-${direction}`, { width: 512, height: 512 }, scene);
  const context = dynamicTexture.getContext();
  
  // Load the image from room configuration
  const img = new Image();
  img.onload = () => {
    // Apply rotation for left and right walls (90 degrees)
    if (direction === 'left' || direction === 'right') {
      context.translate(256, 256); // Move to center
      context.rotate(Math.PI / 2); // Rotate 90 degrees
      context.translate(-256, -256); // Move back
    }
    context.drawImage(img, 0, 0, 512, 512);
    dynamicTexture.update();
  };
  img.src = config.textureConfig.wallTexture; // Get path from room config
  
  const material = createTexturedMaterial({
    scene,
    name: `${config.name}-${direction}`,
    textureConfig: config.textureConfig,
    surfaceType: 'wall',
  });
  material.diffuseTexture = dynamicTexture; // Use our dynamic texture instead
  
  wall.material = material;
  
  return wall;
};

const createWallSegment = (params: {
  scene: Scene,
  config: RoomConfig,
  direction: 'front' | 'back' | 'left' | 'right',
  segmentType: string,
  size: { width: number, height: number, depth: number },
  position: Vector3,
}): Mesh => {
  const { scene, config, direction, segmentType, size, position } = params;
  
  const wall = MeshBuilder.CreateBox(`${direction}Wall-${segmentType}-${generateUUID()}`, size, scene);
  wall.position = position;
  
  // Create DynamicTexture for wall segments to allow rotation when needed
  const dynamicTexture = new DynamicTexture(`wall-segment-${config.name}-${direction}-${segmentType}`, { width: 512, height: 512 }, scene);
  const context = dynamicTexture.getContext();
  
  // Load the image from room configuration
  const img = new Image();
  img.onload = () => {
    // Apply rotation for left and right wall segments (90 degrees)
    if (direction === 'left' || direction === 'right') {
      context.translate(256, 256); // Move to center
      context.rotate(Math.PI / 2); // Rotate 90 degrees
      context.translate(-256, -256); // Move back
    }
    context.drawImage(img, 0, 0, 512, 512);
    dynamicTexture.update();
  };
  img.src = config.textureConfig.wallTexture; // Get path from room config
  
  const material = createTexturedMaterial({
    scene,
    name: `${config.name}-${direction}-${segmentType}`,
    textureConfig: config.textureConfig,
    surfaceType: 'wall',
  });
  material.diffuseTexture = dynamicTexture; // Use our dynamic texture instead
  
  wall.material = material;
  
  return wall;
};

const createTopSegment = (params: {
  scene: Scene,
  config: RoomConfig,
  position: { x: number, y: number, z: number },
  direction: 'front' | 'back' | 'left' | 'right',
  topWallHeight: number,
}): Mesh | null => {
  const { scene, config, position, direction, topWallHeight } = params;
  
  if (topWallHeight <= 0) {
    return null;
  }
  
  const topSegmentConfigs = {
    front: {
      size: { width: config.width, height: topWallHeight, depth: WALL_THICKNESS },
      pos: new Vector3(position.x, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2),
    },
    back: {
      size: { width: config.width, height: topWallHeight, depth: WALL_THICKNESS },
      pos: new Vector3(position.x, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2),
    },
    left: {
      size: { width: WALL_THICKNESS, height: topWallHeight, depth: config.depth },
      pos: new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z),
    },
    right: {
      size: { width: WALL_THICKNESS, height: topWallHeight, depth: config.depth },
      pos: new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT + topWallHeight / 2, position.z),
    },
  };
  
  const segmentConfig = topSegmentConfigs[direction];
  
  const topSegment = createWallSegment({
    scene,
    config,
    direction,
    segmentType: 'top',
    size: segmentConfig.size,
    position: segmentConfig.pos,
  });
  
  // Rotate back and left segments 180 degrees around Y axis for proper texture mirroring
  if (direction === 'back' || direction === 'left') {
    topSegment.rotation.y = Math.PI;
  }
  
  return topSegment;
};

const createSideSegments = (params: {
  scene: Scene,
  config: RoomConfig,
  position: { x: number, y: number, z: number },
  direction: 'front' | 'back' | 'left' | 'right',
}): Mesh[] => {
  const { scene, config, position, direction } = params;
  const segments: Mesh[] = [];
  
  const sideWidth = (config.width - DOORWAY_WIDTH) / 2;
  const sideDepth = (config.depth - DOORWAY_WIDTH) / 2;
  
  const sideSegmentConfigs = {
    front: {
      segments: sideWidth > 0 ? [
        {
          type: 'left',
          size: { width: sideWidth, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
          pos: new Vector3(position.x - config.width / 2 + sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2),
        },
        {
          type: 'right',
          size: { width: sideWidth, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
          pos: new Vector3(position.x + config.width / 2 - sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - WALL_THICKNESS / 2),
        },
      ] : [],
    },
    back: {
      segments: sideWidth > 0 ? [
        {
          type: 'left',
          size: { width: sideWidth, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
          pos: new Vector3(position.x - config.width / 2 + sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2),
        },
        {
          type: 'right',
          size: { width: sideWidth, height: DOORWAY_HEIGHT, depth: WALL_THICKNESS },
          pos: new Vector3(position.x + config.width / 2 - sideWidth / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + WALL_THICKNESS / 2),
        },
      ] : [],
    },
    left: {
      segments: sideDepth > 0 ? [
        {
          type: 'front',
          size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: sideDepth },
          pos: new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - sideDepth / 2),
        },
        {
          type: 'back',
          size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: sideDepth },
          pos: new Vector3(position.x - config.width / 2 + WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + sideDepth / 2),
        },
      ] : [],
    },
    right: {
      segments: sideDepth > 0 ? [
        {
          type: 'front',
          size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: sideDepth },
          pos: new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z + config.depth / 2 - sideDepth / 2),
        },
        {
          type: 'back',
          size: { width: WALL_THICKNESS, height: DOORWAY_HEIGHT, depth: sideDepth },
          pos: new Vector3(position.x + config.width / 2 - WALL_THICKNESS / 2, position.y + DOORWAY_HEIGHT / 2, position.z - config.depth / 2 + sideDepth / 2),
        },
      ] : [],
    },
  };
  
  const directionConfig = sideSegmentConfigs[direction];
  
  for (const segmentConfig of directionConfig.segments) {
    const wall = createWallSegment({
      scene,
      config,
      direction,
      segmentType: segmentConfig.type,
      size: segmentConfig.size,
      position: segmentConfig.pos,
    });
    
    // Rotate back and left segments 180 degrees around Y axis for proper texture mirroring
    if (direction === 'back' || direction === 'left') {
      wall.rotation.y = Math.PI;
    }
    
    segments.push(wall);
  }
  
  return segments;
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
  
  const topSegment = createTopSegment({ scene, config, position, direction, topWallHeight });
  if (topSegment) {
    walls.push(topSegment);
  }
  
  const sideSegments = createSideSegments({ scene, config, position, direction });
  walls.push(...sideSegments);
  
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

type PlaqueConfig = {
  type: 'plaque',
  wall: 'front' | 'back' | 'left' | 'right',
  relativeCoordinates: {
    x: number,
    y: number,
  },
  label: string,
};

export type SceneObjectConfig = PlaqueConfig;

export type RoomConfig = {
  name: string,
  width: number,
  depth: number,
  height: number,
  positionRelative: RelativePosition,
  lights: LightConfig[],
  textureConfig: TextureConfig,
  doorways: ('front' | 'back' | 'left' | 'right')[],
  sceneObjects: SceneObjectConfig[],
};

type RoomMeshes = {
  floor: Mesh,
  ceiling: Mesh,
  walls: Mesh[],
  doorwayPanels: Mesh[],
  sceneObjects: Mesh[],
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
  
  // Create scene objects
  const sceneObjects = createSceneObjects({ scene, config, roomCenterPosition: position });
  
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

  const meshes: RoomMeshes = { floor, ceiling, walls, doorwayPanels, sceneObjects };
  
  return { config, position, meshes, lights, bounds };
};
