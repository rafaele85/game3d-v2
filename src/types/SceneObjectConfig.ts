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
};

export type SceneObjectConfig = PlaqueConfig | NPCConfig;
