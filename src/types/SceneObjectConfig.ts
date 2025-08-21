type PlaqueConfig = {
  type: 'plaque',
  wall: 'front' | 'back' | 'left' | 'right',
  relativeCoordinates: {
    x: number,
    y: number,
  },
  label: string,
};

type NPCConfig = {
  type: 'npc',
  meshFile: string,
  position: {
    x: number,
    z: number,
    y: number,
  },
  orientation: 'front' | 'back' | 'left' | 'right',
  moveStrategy: 'random' | 'runTowardsPlayer',
  collisionRadius: number,
  height?: number,
};

export type SceneObjectConfig = PlaqueConfig | NPCConfig;
