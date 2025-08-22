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

## Iteration 4: Multi-Room and Multi-Light System ✅
**Goal**: Support multiple rooms and multiple lights per room with relative positioning

- [x] Define Level type to manage multiple rooms
- [x] Update Room type to support multiple lights (array of lights)
- [x] Add relative positioning system: coordinates relative to room floor center
- [x] Update Player positioning to be relative to room floor top face center
- [x] Update Light positioning to be relative to room floor top face center
- [x] Create test level with 2 connected rooms and multiple lights
- [x] Test: Multiple rooms render correctly with proper lighting and player positioning

## Iteration 5: WASD Movement ✅
**Goal**: Add basic WASD keyboard movement for first-person navigation

- [x] Add keyboard input handling for WASD keys
- [x] Implement forward/backward movement (W/S) relative to camera direction
- [x] Implement left/right strafing movement (A/D)
- [x] Add movement speed constant
- [x] Test: Player can move around rooms using WASD keys

## Iteration 6: Collision Detection ✅
**Goal**: Add collision detection to prevent walking through walls

- [x] Add collision detection with room walls
- [x] Prevent player from moving outside room boundaries
- [x] Add smooth collision response
- [x] Test: Player cannot walk through walls

## Iteration 7: Player Room Tracking ✅
**Goal**: Add current room to the Player type and use it for collision detection

- [x] Add currentRoom to Player type
- [x] Set player.currentRoom initially to starting room
- [x] Update updatePlayer to use player.currentRoom instead of roomConfig parameter
- [x] Add TODO comment to update currentRoom when player moves between rooms
- [x] Test: Collision detection still works with currentRoom

## Iteration 8: Relative Room Positioning ✅
**Goal**: Implement relative room positioning system with wall overlapping

- [x] Add RelativePosition type with previousRoom and direction fields
- [x] Update RoomConfig to require positionRelative, remove position field
- [x] Move position from config to Room runtime instance
- [x] Implement calculateAbsolutePosition with mathematical wall overlapping rules
- [x] Add 4 adjacent rooms with different colors (right=red, left=yellow, front=green, back=brown)
- [x] Starting room uses positionRelative: { previousRoom: 'none', direction: 'front' }
- [x] Test: All rooms positioned correctly with perfect wall adjacency

## Iteration 9: Thin Walls Implementation ✅
**Goal**: Replace overlapping walls with thin walls separated by gaps

- [x] Implement thin walls (0.01 thickness) with gap spacing (0.09 separation)
- [x] Update room positioning logic to include wall spacing between adjacent rooms  
- [x] Modify collision detection to work with new effective wall thickness
- [x] Eliminate z-fighting and wall overlap issues with spatial separation
- [x] Test: All rooms render correctly with maintained colors and collision functionality

## Iteration 10: Simple Doorways Implementation ✅
**Goal**: Add doorway gaps in walls between adjacent rooms to allow player movement

- [x] Add doorway configuration to room adjacency system
- [x] Implement doorway gaps in wall generation (remove wall sections where doorways exist)
- [x] Ensure doorways align properly between adjacent rooms
- [x] Test: Player can move between rooms through doorways
- [x] Test: Collision detection still works with doorway gaps
- [x] Optimize room transition performance with cached boundaries

## Iteration 11: Close Doorway Visual Gaps ✅
**Goal**: Eliminate visible gaps between adjacent walls in doorway areas

- [x] Identify the cause of visual gaps between room walls at doorway boundaries
- [x] Implement solution to close gaps (extend wall segments, adjust positioning, or add filler geometry)
- [x] Ensure doorways remain functional for player movement
- [x] Test: No visible gaps between walls, doorways still work for transitions

## Iteration 12: Texture Implementation for Walls and Surfaces ✅
**Goal**: Add texture loading and rendering system for walls, floors, and ceilings

- [x] Create texture loading system with proper asset management
- [x] Add texture configuration to room definitions
- [x] Apply textures to walls, floors, and ceilings
- [x] Test: Rooms display with textures instead of solid colors

## Iteration 13: Implement Static Scene Objects ✅
**Goal**: Add basic scene object system with NPC support

- [x] Add a new supported scene object type "npc"
- [x] For now we will just allow one optional npc object to be added to a room
- [x] Hard code this object to look like a 1-meter wide red sphere that is located at the center of the room at height 2 meters
- [x] Add a NPC object to main hall
- [x] Implement hard-coded basic sprites for npc

## Iteration 13.1: Enhanced NPC System with Movement and AI ✅
**Goal**: Implement moving NPCs with AI strategies and collision detection

- [x] Replace static red sphere NPCs with 3D mesh-based NPCs using glb files
- [x] Implement NPC movement system with random and runTowardsPlayer strategies
- [x] Add collision detection for NPCs within room boundaries
- [x] Implement room-based proximity detection for player targeting
- [x] Add NPC orientation system (front, back, left, right)
- [x] Optimize NPC rotation performance (remove while loops)
- [x] Fix player room transition tracking for accurate proximity detection
- [x] Add multiple NPC types (svinotavr, cacodemon) with different behaviors
- [x] Implement configurable NPC height scaling system
- [x] Test: NPCs move realistically, target players appropriately, and scale correctly

## Iteration 14: Player Body Mesh Implementation
**Goal**: Add visible player body mesh that other players can see

- [ ] Create player body mesh system with configurable appearance
- [ ] Add player body rendering (visible to other players, not self)
- [ ] Implement player body positioning and orientation tracking
- [ ] Add player body mesh to scene when multiple players are present
- [ ] Test: Player body mesh displays correctly and follows player movement

## Iteration 15: Multiplayer Implementation with WebRTC UDP
**Goal**: Implement real-time multiplayer with low-latency UDP-like communication

- [ ] Add WebRTC DataChannel dependencies for peer-to-peer UDP-like communication
- [ ] Implement signaling server for WebRTC connection establishment
- [ ] Create unreliable DataChannel for real-time position broadcasting (NPCs/players)
- [ ] Add reliable DataChannel for critical game events (join/leave/room transitions)
- [ ] Implement client-side game state synchronization
- [ ] Add player position broadcasting with minimal latency
- [ ] Test: Multiple players see each other with low-latency movement, NPCs synchronized

## Iteration 16: Enhanced Scene Objects
**Goal**: Expand scene object system with more object types and positioning

- [ ] Add support for multiple scene objects per room
- [ ] Add configurable positioning for scene objects
- [ ] Add basic object types (decorative items, furniture)
- [ ] Test: Multiple objects can be placed in rooms

## Iteration 17: Texture Scaling and Optimization
**Goal**: Improve texture system with proper scaling and performance

- [ ] Ensure textures scale properly with room dimensions
- [ ] Optimize texture loading and memory usage
- [ ] Add texture caching system
- [ ] Test: Textures display correctly at different room sizes

## Future Iterations (V1)
- Create single shared walls between adjacent rooms instead of two overlapping walls
- [x] Update player.currentRoom when player moves from room to room
- Implement NPC room transition detection through doorways
- [x] Texture loading and application
- Door system and room connections
- Improved lighting system
- Level loading from JSON files

## Mirror and Lighting Improvements
- Fix NPCs and other scene objects not reflecting in mirrors
- Add glossiness and highlights to the mirror
- Add physical visible light sources
- Make NPCs cast shadows

## Future Iterations (V2)
- [x] NPC system architecture
- Animation system
- [x] AI pathfinding
- 5 peaceful NPC types

## Future Iterations (V3)
- Combat system
- Weapon system (shotgun)
- Health system
- Death/respawn mechanics