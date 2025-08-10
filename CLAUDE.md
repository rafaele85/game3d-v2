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
- [ ] Check all modified .ts files against MANUAL_REVIEW.md rules (no explicit return types, no default parameters, no expressions in return)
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
Most coding standards are automatically enforced by ESLint/TypeScript (see .eslintrc.json). Additional manual review rules that cannot be automatically enforced are documented in MANUAL_REVIEW.md.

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
**Iteration 7 Completed** ✅ (Player Room Tracking)
- Added currentRoom property to Player type for better room state management
- Player.currentRoom initialized to starting room in createPlayer function
- Updated updatePlayer to use player.currentRoom.config instead of separate roomConfig parameter  
- Simplified updatePlayer function signature by removing roomConfig parameter
- Enhanced ESLint rules: added no-warning-comments to prevent TODO comments in code
- Created MANUAL_REVIEW.md with manual code review rules not enforced by tooling
- All code now complies with MANUAL_REVIEW.md (no explicit return types, no expressions in return)

Next: **Iteration 8** - TBD


