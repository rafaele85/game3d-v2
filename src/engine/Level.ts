import { Scene } from '@babylonjs/core';
import { createRoom, Room, RoomConfig } from './Room.js';

export type LevelConfig = {
  rooms: RoomConfig[];
  playerStartingRoom: string;
};

export type Level = {
  config: LevelConfig;
  rooms: Room[];
};

type CreateLevelParams = {
  scene: Scene;
  config: LevelConfig;
};

export const createLevel = ({ scene, config }: CreateLevelParams): Level => {
  const rooms: Room[] = [];
  
  config.rooms.forEach((roomConfig) => {
    const room = createRoom({ scene, config: roomConfig });
    rooms.push(room);
  });
  
  return { config, rooms };
};

export const findRoomByName = (level: Level, roomName: string): Room | undefined => {
  return level.rooms.find((room) => room.config.name === roomName);
};
