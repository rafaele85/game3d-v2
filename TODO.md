# Doom FPS Game - Development TODO

## Iteration 1: Basic Project Setup ✅
**Goal**: Set up TypeScript project with dev server showing "Hello World"

- [x] Create package.json with dependencies (TypeScript, Vite, Babylon.js, ESLint)
- [x] Configure TypeScript with strict settings (tsconfig.json)
- [x] Configure ESLint with TypeScript rules (.eslintrc.json)
- [x] Create basic HTML entry point (index.html)
- [x] Create minimal TypeScript entry point (src/main.ts) with "Hello World"
- [x] Add npm scripts: dev, build, check-all (typecheck + lint + unused code check + circular deps)
- [x] Test: `npm run dev` starts server, browser shows "Hello World"

## Iteration 2: Basic 3D Scene Setup
**Goal**: Display a simple 3D scene with Babylon.js

- [ ] Create basic Babylon.js scene with camera and lighting
- [ ] Add simple geometry (box/plane) to test rendering
- [ ] Implement basic camera controls
- [ ] Test: 3D scene renders in browser with interactive camera

## Iteration 3: Player Movement System
**Goal**: First-person camera with WASD movement

- [ ] Implement InputManager for keyboard input
- [ ] Create Player class with position/rotation
- [ ] Connect player movement to camera
- [ ] Add collision boundaries
- [ ] Test: Smooth WASD movement in first-person view

## Iteration 4: Basic Level Structure
**Goal**: Simple room with walls, floor, ceiling

- [ ] Define LevelConfig and RoomConfig interfaces
- [ ] Create Room class with basic geometry generation
- [ ] Implement Level class to manage rooms
- [ ] Create simple test level with one room
- [ ] Test: Player can move within a basic room structure

## Future Iterations (V1)
- Texture loading and application
- Door system and room connections
- Improved lighting system
- Level loading from JSON files

## Future Iterations (V2)
- NPC system architecture
- Animation system
- AI pathfinding
- 5 peaceful NPC types

## Future Iterations (V3)
- Combat system
- Weapon system (shotgun)
- Health system
- Death/respawn mechanics