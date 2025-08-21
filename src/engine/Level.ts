import { Scene } from '@babylonjs/core';
import { createRoom, Room, RoomConfig, WALL_SPACING } from './Room.js';

export type LevelConfig = {
  rooms: RoomConfig[],
  playerStartingRoom: string,
};

export type Level = {
  config: LevelConfig,
  rooms: Room[],
};

type CreateLevelParams = {
  scene: Scene,
  config: LevelConfig,
};

const calculateAbsolutePosition = (roomConfig: RoomConfig, roomsMap: Map<string, RoomConfig>): { x: number, y: number, z: number } => {
  const { previousRoom, direction } = roomConfig.positionRelative;
  
  if (previousRoom === 'none') {
    return { x: 0, y: 0, z: 0 };
  }
  const anchorRoom = roomsMap.get(previousRoom);
  
  if (!anchorRoom) {
    throw new Error(`Previous room ${previousRoom} not found for room ${roomConfig.name}`);
  }
  
  const anchorPosition: { x: number, y: number, z: number } = calculateAbsolutePosition(anchorRoom, roomsMap);
  
  let newX: number = anchorPosition.x;
  let newZ: number = anchorPosition.z;
  
  if (direction === 'right') {
    newX = anchorPosition.x + anchorRoom.width / 2 + roomConfig.width / 2 + WALL_SPACING;
  } else if (direction === 'left') {
    newX = anchorPosition.x - anchorRoom.width / 2 - roomConfig.width / 2 - WALL_SPACING;
  } else if (direction === 'front') {
    newZ = anchorPosition.z + anchorRoom.depth / 2 + roomConfig.depth / 2 + WALL_SPACING;
  } else if (direction === 'back') {
    newZ = anchorPosition.z - anchorRoom.depth / 2 - roomConfig.depth / 2 - WALL_SPACING;
  }
  
  return { x: newX, y: anchorPosition.y, z: newZ };
};

export const createLevel = async ({ scene, config }: CreateLevelParams): Promise<Level> => {
  const roomsMap = new Map<string, RoomConfig>();
  config.rooms.forEach((roomConfig) => {
    roomsMap.set(roomConfig.name, roomConfig);
  });
  
  const rooms: Room[] = [];
  // eslint-disable-next-line no-await-in-loop
  for (const roomConfig of config.rooms) {
    const position = calculateAbsolutePosition(roomConfig, roomsMap);
    // eslint-disable-next-line no-await-in-loop
    const room = await createRoom({ scene, config: roomConfig, position });
    rooms.push(room);
  }
  
  return { config, rooms };
};

export const findRoomByName = (level: Level, roomName: string): Room | undefined => {
  return level.rooms.find((room) => room.config.name === roomName);
};
