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
