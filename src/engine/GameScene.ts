import { Engine, Scene } from '@babylonjs/core';
import { createLevel, Level, LevelConfig } from './Level.js';
import { createPlayer, Player, updatePlayerWrapper, cleanupPlayer } from './Player.js';
import { preloadMeshes, extractMeshFiles } from '../utils/MeshCache.js';
import { updateNPCMovement, MovingNPC } from './NPCMove.js';

const LEVEL_CONFIG: LevelConfig = {
  rooms: [
    {
      name: 'main-hall',
      width: 20,
      depth: 10,
      height: 4,
      positionRelative: { previousRoom: 'none', direction: 'front' },
      lights: [
        { relativeDirection: { x: 0, y: 2, z: 0 } },
        { relativeDirection: { x: -3, y: 2, z: -3 } },
      ],
      textureConfig: {
        wallTexture: '/textures/wall1.png',
        floorTexture: '/textures/floor1.png',
        ceilingTexture: '/textures/floor1.png',
      },
      doorways: ['right', 'left', 'front', 'back'],
      sceneObjects: [
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'MH F 00',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 3 },
          label: 'MH F 03',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 9, y: 3 },
          label: 'MH F 93',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 18, y: 3 },
          label: 'MH F 183',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 18, y: 0 },
          label: 'MH F 180',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'MH B 00',
        },
        {
          type: 'mirror',
          wall: 'back',
          relativeCoordinates: { x: 4, y: 0 },
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 3 },
          label: 'MH B 03',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 9, y: 3 },
          label: 'MH B 93',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 18, y: 3 },
          label: 'MH B 183',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 18, y: 0 },
          label: 'MH B 180',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'MH L 00',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 3 },
          label: 'MH L 03',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 4, y: 3 },
          label: 'MH L 43',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 8, y: 3 },
          label: 'MH L 83',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 8, y: 0 },
          label: 'MH L 80',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'MH R 00',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 3 },
          label: 'MH R 03',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 4, y: 3 },
          label: 'MH R 43',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 8, y: 3 },
          label: 'MH R 83',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 8, y: 0 },
          label: 'MH R 80',
        },
        {
          type: 'npc',
          meshFile: 'svinotavr.glb',
          position: { x: -9, z: 2, y: 0 },
          orientation: 'left',
          moveStrategy: 'runTowardsPlayer',
          collisionRadius: 0.9,
          height: 1.7,
        },
        {
          type: 'npc',
          meshFile: 'svinotavr.glb',
          position: { x: -9, z: -2, y: 0 },
          orientation: 'left',
          moveStrategy: 'runTowardsPlayer',
          collisionRadius: 0.9,
          height: 1.7,
        },
        {
          type: 'npc',
          meshFile: 'cacodemon.glb',
          position: { x: 9, z: -1.6, y: 2.5 },
          orientation: 'right',
          moveStrategy: 'runTowardsPlayer',
          collisionRadius: 0.8,
        },
      ],
    },
    {
      name: 'right-room',
      width: 8,
      depth: 8,
      height: 3,
      positionRelative: { previousRoom: 'main-hall', direction: 'right' },
      lights: [
        { relativeDirection: { x: 0, y: 1, z: 0 } },
      ],
      textureConfig: {
        wallTexture: '/textures/wall2.png',
        floorTexture: '/textures/floor1.png',
        ceilingTexture: '/textures/floor1.png',
      },
      doorways: ['left'],
      sceneObjects: [
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'RR L 00',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'RR L 60',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'RR L 02',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'RR L 62',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'RR R 00',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'RR R 60',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'RR R 02',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'RR R 62',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'RR F 00',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'RR F 60',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'RR F 02',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'RR F 62',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'RR B 00',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'RR B 60',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'RR B 02',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'RR B 62',
        },
      ],
    },
    {
      name: 'left-room',
      width: 8,
      depth: 8,
      height: 3,
      positionRelative: { previousRoom: 'main-hall', direction: 'left' },
      lights: [
        { relativeDirection: { x: 0, y: 1, z: 0 } },
      ],
      textureConfig: {
        wallTexture: '/textures/wall3.png',
        floorTexture: '/textures/floor1.png',
        ceilingTexture: '/textures/floor1.png',
      },
      doorways: ['right'],
      sceneObjects: [
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'LR L 00',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'LR L 60',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'LR L 02',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'LR L 62',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'LR F 00',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'LR F 60',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'LR F 02',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'LR F 62',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'LR B 00',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'LR B 60',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'LR B 02',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'LR B 62',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'LR R 00',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'LR R 60',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'LR R 02',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'LR R 62',
        },
      ],
    },
    {
      name: 'front-room',
      width: 8,
      depth: 8,
      height: 3,
      positionRelative: { previousRoom: 'main-hall', direction: 'front' },
      lights: [
        { relativeDirection: { x: 0, y: 1, z: 0 } },
      ],
      textureConfig: {
        wallTexture: '/textures/wall4.png',
        floorTexture: '/textures/floor1.png',
        ceilingTexture: '/textures/floor1.png',
      },
      doorways: ['back'],
      sceneObjects: [
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'FR F 00',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'FR F 60',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'FR F 02',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'FR F 62',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'FR L 00',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'FR L 60',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'FR L 02',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'FR L 62',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'FR R 00',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'FR R 60',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'FR R 02',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'FR R 62',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'FR B 00',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'FR B 60',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'FR B 02',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'FR B 62',
        },
      ],
    },
    {
      name: 'back-room',
      width: 8,
      depth: 8,
      height: 3,
      positionRelative: { previousRoom: 'main-hall', direction: 'back' },
      lights: [
        { relativeDirection: { x: 0, y: 1, z: 0 } },
      ],
      textureConfig: {
        wallTexture: '/textures/wall5.png',
        floorTexture: '/textures/floor1.png',
        ceilingTexture: '/textures/floor1.png',
      },
      doorways: ['front'],
      sceneObjects: [
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'BR F 00',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'BR F 60',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'BR F 02',
        },
        {
          type: 'plaque',
          wall: 'front',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'BR F 62',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'BR L 00',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'BR L 60',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'BR L 02',
        },
        {
          type: 'plaque',
          wall: 'left',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'BR L 62',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'BR R 00',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'BR R 60',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'BR R 02',
        },
        {
          type: 'plaque',
          wall: 'right',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'BR R 62',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 0 },
          label: 'BR B 00',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 0 },
          label: 'BR B 60',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 0, y: 2 },
          label: 'BR B 02',
        },
        {
          type: 'plaque',
          wall: 'back',
          relativeCoordinates: { x: 6, y: 2 },
          label: 'BR B 62',
        },
      ],
    },
  ],
  playerStartingRoom: 'main-hall',
};

type GameSceneState = {
  engine: Engine,
  scene: Scene,
  level: Level,
  player: Player,
  resizeHandler: () => void,
  lastFrameTime: number,
  movingNPCs: MovingNPC[],
};

export const createGameScene = async (canvas: HTMLCanvasElement): Promise<GameSceneState> => {
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);

  // Preload all NPC meshes before creating the level
  const meshFiles = extractMeshFiles(LEVEL_CONFIG);
  await preloadMeshes(scene, meshFiles);

  const level = createLevel({
    scene,
    config: LEVEL_CONFIG,
  });
  const player = createPlayer({ 
    canvas, 
    scene, 
    config: {
      startingPlayerRoom: level.config.playerStartingRoom,
    },
    level,
  });

  const resizeHandler = (): void => {
    engine.resize();
  };

  window.addEventListener('resize', resizeHandler);

  // Collect all moving NPCs from all rooms
  const movingNPCs: MovingNPC[] = [];
  
  for (const room of level.rooms) {
    movingNPCs.push(...room.movingNPCs);
  }
  
  // eslint-disable-next-line no-console
  console.log(`🎮 Game initialized with ${movingNPCs.length} moving NPCs`);

  const lastFrameTime = performance.now();
  const gameState = { engine, scene, level, player, resizeHandler, lastFrameTime, movingNPCs };
  return gameState;
};

export const runGameLoop = (gameState: GameSceneState): void => {
  gameState.engine.runRenderLoop(() => {
    const currentTime = performance.now();
    const deltaTimeMs = currentTime - gameState.lastFrameTime;
    const MILLISECONDS_TO_SECONDS = 1000;
    const deltaTime = deltaTimeMs / MILLISECONDS_TO_SECONDS;
    gameState.lastFrameTime = currentTime;
    
    // Update player
    updatePlayerWrapper({ player: gameState.player, deltaTime, level: gameState.level });
    
    // Update all moving NPCs
    const playerCurrentRoomName = gameState.player.currentRoom.config.name;
    for (const movingNPC of gameState.movingNPCs) {
      updateNPCMovement({ 
        npc: movingNPC, 
        deltaTime, 
        playerPosition: gameState.player.camera.position,
        playerCurrentRoom: playerCurrentRoomName,
      });
    }
    
    gameState.scene.render();
  });
};

export const destroyScene = (gameState: GameSceneState): void => {
  window.removeEventListener('resize', gameState.resizeHandler);
  cleanupPlayer(gameState.player);
  gameState.scene.dispose();
  gameState.engine.dispose();
};
