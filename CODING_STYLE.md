# Coding Style Guidelines

## Manual Code Review Rules

The following coding style rules are **NOT automatically enforced** by ESLint or TypeScript compiler and must be checked during code review:

### No Explicit Return Types
**Rule**: Let TypeScript infer return types automatically
- ❌ `const getData = (): Promise<User[]> => { ... }`
- ✅ `const getData = () => { ... }`

**Rationale**: TypeScript's type inference is excellent and explicit return types add noise without value.

### No Default/Fallback Parameter Values
**Rule**: Avoid fallback/default parameter values - be explicit with all parameters
- ❌ `function createRoom(width = 10, height = 3) { ... }`
- ✅ `function createRoom({ width, height }: { width: number; height: number }) { ... }`

**Rationale**: Explicit parameters make function calls clearer and prevent accidental omissions.

### No Expressions in Return Statements
**Rule**: Always return a single constant or variable, never expressions or calculations
- ❌ `return position.x + offset.x;`
- ❌ `return { x: pos.x + 1, y: pos.y + 1 };`
- ✅ `const newX = position.x + offset.x; return newX;`
- ✅ `const newPosition = { x: pos.x + 1, y: pos.y + 1 }; return newPosition;`

**Rationale**: Makes debugging easier and promotes clear variable naming.

## Automatically Enforced Rules

These rules are automatically enforced by ESLint and TypeScript:

### Function Parameters (ESLint: max-params)
- Wrap into object if more than 2 arguments OR if 2 arguments have the same type
- Enforced by: `"max-params": ["error", 2]`

### Types over Interfaces (ESLint: consistent-type-definitions)  
- Always use `type` declarations instead of `interface`
- Enforced by: `"@typescript-eslint/consistent-type-definitions": ["error", "type"]`

### No Magic Numbers (ESLint: no-magic-numbers)
- All numbers except -1, 0, 1, 2 must be named constants
- Enforced by: `"no-magic-numbers": ["error", { "ignore": [-1, 0, 1, 2] }]`

### No TODO Comments in Code (ESLint: no-warning-comments)
- All TODOs must be in TODO.md file, not in code comments
- Enforced by: `"no-warning-comments": ["error", { "terms": ["todo", "fixme", "hack", "bug"], "location": "anywhere" }]`