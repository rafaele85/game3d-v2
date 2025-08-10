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

## Iteration 2: Basic 3D Scene Setup ✅
**Goal**: Display a simple 3D scene with Babylon.js

- [x] Create basic Babylon.js scene with camera and lighting
- [x] Add simple geometry (box/plane) to test rendering
- [x] Implement basic camera controls
- [x] Test: 3D scene renders in browser with interactive camera
- [x] Refactor into modular architecture (Camera.ts, Light.ts, GameScene.ts)
- [x] Add proper cleanup and memory management
- [x] Eliminate all magic numbers with named constants

## Iteration 3: Basic Room and Player Structure
**Goal**: Create test room 10x10x3 meters with Player type containing camera

- [ ] Define RoomConfig interface for room dimensions and properties
- [ ] Create Room type with lights integrated (not separate)
- [ ] Create Player type with camera integrated (not separate)
- [ ] Generate test room with walls, floor, ceiling (10x10x3 meters at origin)
- [ ] Position camera/player inside the room
- [ ] Test: 3D room renders with proper lighting and camera controls

## Iteration 4: Player Movement System
**Goal**: First-person camera with WASD movement

- [ ] Implement InputManager for keyboard input
- [ ] Add player movement controls (WASD)
- [ ] Connect player movement to camera updates
- [ ] Add collision boundaries with room walls
- [ ] Test: Smooth WASD movement in first-person view within room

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