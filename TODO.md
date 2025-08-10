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

## Iteration 3: Basic Room and Player Structure ✅
**Goal**: Create test room 10x10x3 meters with Player type containing camera

- [x] Define RoomConfig type for room dimensions and properties
- [x] Create Room type with lights integrated (not separate)
- [x] Create Player type with camera integrated (not separate)
- [x] Generate test room with walls, floor, ceiling (10x10x3 meters at origin)
- [x] Position camera/player inside the room
- [x] Test: 3D room renders with proper lighting and camera controls
- [x] Switch to UniversalCamera for first-person perspective (camera fixed to player)
- [x] Add ESLint rules: types over interfaces, max 2 params, no magic numbers, no explicit return types
- [x] Eliminate all default/fallback parameter values
- [x] Move light creation logic to Light.ts with object parameters

## Iteration 4: Multi-Room and Multi-Light System
**Goal**: Support multiple rooms and multiple lights per room with relative positioning

- [ ] Define Level type to manage multiple rooms
- [ ] Update Room type to support multiple lights (array of lights)
- [ ] Add relative positioning system: coordinates relative to room floor center
- [ ] Update Player positioning to be relative to room floor top face center
- [ ] Update Light positioning to be relative to room floor top face center
- [ ] Create test level with 2 connected rooms and multiple lights
- [ ] Test: Multiple rooms render correctly with proper lighting and player positioning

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