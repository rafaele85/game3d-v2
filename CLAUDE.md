# Doom-style FPS Game Development Context

## Project Overview
Building a TypeScript-based Doom-style FPS game using modern web technologies with Babylon.js for rendering.

## Development Approach
- Iterative development with small changes (max 3 files, max 50 lines per iteration)
- Each iteration must produce 100% working code
- Following the TODO.md file for step-by-step implementation

Note on change submissions: When submitting diffs for approval, first describe the logic of the changes in clear English, then provide the code diff.

## Iteration Completion Checklist
At the end of each iteration, automatically perform these steps without asking for confirmation:

### Pre-Completion Checks (Auto-run):
- [ ] Run `npm run check-all` to verify no TypeScript errors, linting issues, or unused code (NEVER run `npx tsc --noEmit` or `npm run lint` separately - always use check-all)
- [ ] Provide user with `npm run dev` command to start dev server
- [ ] Give clear validation steps to verify the iteration goal is achieved

### After User Confirmation:
- [ ] Update TODO.md checkboxes
- [ ] Update PROJECT.md Current Status section with iteration summary
- [ ] Create git commit with descriptive message (auto-run without confirmation)
- [ ] Verify no uncommitted changes remain (git status should be clean)

## Architecture Goals
- TypeScript with strict type checking
- Modular, extensible codebase
- 60fps performance target
- Clean separation of concerns
- Avoid using classes; prefer modules and arrow functions over classes and methods

## Code Style Guidelines
- **Function Parameters**: Wrap into object if more than 2 arguments OR if 2 arguments have the same type
- **Default Values**: Avoid fallback/default parameter values - be explicit with all parameters
- **Types over Interfaces**: Always use `type` declarations instead of `interface`
- **No Magic Numbers**: All numbers except -1, 0, 1, 2 must be named constants
- **No Explicit Return Types**: Let TypeScript infer return types automatically

## Planned Directory Structure
- /src/engine/ (core game engine components)
- /src/game/ (game-specific logic)
- /src/utils/ (shared utilities and math functions)
- /src/assets/ (asset loading and management)
- /src/types/ (TypeScript type definitions)
- /public/textures/ (png / jpg files for wall, door, object textures)

## Version Roadmap
- **MVP**: Basic FPS with movement and simple geometry
- **V1**: Add wall/floor/ceiling textures and interactive doors
- **V2**: Add 5 types of peaceful NPCs with walking animations
- **V3**: Add combat system with shotgun, health, and death mechanics

## Current Status
**Iteration 1 Completed** ✅ (Enhanced Project Setup)
- Set up TypeScript project with Vite build system
- Configured comprehensive ESLint rules (68 rules) with TypeScript integration
- Added circular dependency detection with madge
- Enhanced TypeScript compiler with all strict checking options
- Created "Hello World" demo that displays in browser
- All checks pass: TypeScript compilation, linting, unused code detection, circular dependencies

Next: **Iteration 2** - Basic 3D Scene Setup with Babylon.js


