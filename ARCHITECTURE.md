# Doom FPS Game Architecture

## Core Architecture Pattern: Configuration vs Instance

The game follows a clear separation between **configuration data** and **runtime instances**:

### Configuration Types (Data/Blueprints)
These are JSON-serializable data structures that describe how to build game objects:

- `LevelConfig` - Describes a complete level layout (array of rooms) and includes `playerStartingRoom` to indicate where the player spawns
- `RoomConfig` - Describes a single room (room dimensions, room relative position, lights, doors, and sceneObjects)  
- `DoorConfig` - Describes a door connecting two adjacent rooms (
- `SceneObjectConfig` - Describes a scene object (type, position, and properties)
- `LightConfig` - Describes light properties

**Characteristics:**
- Pure data structures (no methods, no Babylon.js types or any 3rd party types)
- Can be serialized to/from JSON files
- Used as blueprints to create runtime instances

### Runtime Instance Types
These are active game objects that manage Babylon.js objects and game state:

- `Level` - Runtime instance that manages active rooms and level state
- `Room` - Runtime instance with Babylon.js meshes, lights, and collision detection
- `Player` - Runtime instance managing player position, rotation, and body mesh
- `Camera` - Runtime instance wrapping Babylon.js camera. Should be part of Player runtime object
- `Game` - Main runtime instance orchestrating the entire game

**Characteristics:**
- Contain Babylon.js objects and runtime state
- Hide Babylon.js types, API calls, objects by wrapping them in our custom types/objects
- Have update methods and game logic
- Created from configuration data via factory methods (e.g., `Level.loadFromConfig()`)

## Data Flow

```
JSON Config File > LevelConfig > Level.loadFromConfig() > Level Instance
                      v
                  RoomConfig > Room constructor > Room Instance (with Babylon.js meshes)
                      v  
                 SceneObjectConfig > Object constructor > Babylon.js objects in scene
```

## Benefits of This Architecture

1. **Serialization** - Levels can be saved/loaded as JSON files
2. **Modularity** - Clear separation between data and behavior
3. **Flexibility** - Easy to create multiple configurations without runtime overhead
4. **Testing** - Configurations can be easily tested and validated
5. **Level Editor** - Future level editors can work with config data directly

## Relative Room Positioning System

### Overview
Rooms are positioned relative to other rooms using the `positionRelative` field, which ensures perfect wall adjacency and eliminates the need for absolute coordinates in configuration data.

### RelativePosition Configuration

**Starting Room:**
```typescript
positionRelative: { previousRoom: 'none', direction: 'front' }
```
- `previousRoom: 'none'` indicates this is the origin room
- Gets positioned at absolute coordinates (0, 0, 0)
- Direction field is ignored for starting rooms

**Other Rooms:**
```typescript
positionRelative: { previousRoom: 'main-hall', direction: 'right' }
```
- `previousRoom`: Name of the anchor room to position relative to
- `direction`: Which wall of the anchor room this room should be adjacent to

### Direction Field Mapping
- `'right'` = +X direction (toward higher X values)
- `'left'` = -X direction (toward lower X values)
- `'front'` = +Z direction (toward higher Z values)
- `'back'` = -Z direction (toward lower Z values)

### Wall Adjacency Rules

Adjacent rooms follow precise mathematical rules to ensure perfect wall overlapping:

**General Rule (All Directions):**
- Distance between room centers = sum of their half-dimensions in the direction of adjacency

**Direction-Specific Wall Coordinate Rules:**

**RIGHT Direction** (X-axis, width dimensions):
- Anchor room's right wall inner face = New room's left wall outer face (same X)
- Anchor room's right wall outer face = New room's left wall inner face (same X)

**LEFT Direction** (X-axis, width dimensions):
- Anchor room's left wall inner face = New room's right wall outer face (same X)
- Anchor room's left wall outer face = New room's right wall inner face (same X)

**FRONT Direction** (Z-axis, depth dimensions):
- Anchor room's front wall inner face = New room's back wall outer face (same Z)
- Anchor room's front wall outer face = New room's back wall inner face (same Z)

**BACK Direction** (Z-axis, depth dimensions):
- Anchor room's back wall inner face = New room's front wall outer face (same Z)
- Anchor room's back wall outer face = New room's front wall inner face (same Z)

### Thin Wall Implementation with Gap Spacing
Adjacent rooms now use thin walls (0.01 thickness) separated by gaps instead of overlapping walls. The system creates a 0.9 gap between the centers of adjacent walls to eliminate z-fighting and overlap issues.

**Key Implementation Details:**
- Wall thickness: 0.01 units (very thin)
- Gap between wall centers: 0.9 units
- Total separation: 0.09 units between wall surfaces
- Each room creates its own walls independently
- No shared walls between rooms - spatial separation handles adjacency

**Benefits:**
- Eliminates z-fighting and visual artifacts from overlapping geometry
- Simplifies wall management (no shared wall logic needed)
- Maintains room adjacency through gap spacing
- Preserves collision detection functionality

## Current Implementation Status


## File Organization

```
src/engine/
+-- Level.ts      # Level instance + LevelConfig interfaces
+-- Room.ts       # Room instance + lighting configs  
+-- Game.ts       # Main game orchestration
+-- Player.ts     # Player instance
+-- Camera.ts     # Camera instance wrapper
L-- InputManager.ts # Input handling
```
