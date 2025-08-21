# World‑Grid UVs for Babylon.js Walls (Repeat, No Stretch) — With Doorway Lintel Handling

**Purpose:** A precise, code‑free specification your coding tool can turn into strict TypeScript helpers. Targets Babylon.js wall texturing using small seamless tiles (64×64 or 128×128 PNG). Focus: **no stretching**, **consistent texel density**, **perfect corner alignment**, and **clean handling of top segments above doorways (lintels)**.

---

## Goals

- Textures **repeat** rather than stretch on walls of any size.
- **Texel density** is consistent across all walls.
- Brick (or tile) **courses align across corners** and around openings.
- Works for thin rectangular meshes; robust to wall layout changes (recompute once after layout).
- Includes **doorway lintel** (top segment) strategy for contiguous patterns and optional “course‑locked” behavior.

---

## Core Idea (World‑Grid Mapping)

Compute UVs from **world coordinates** instead of local per‑mesh UVs.

- **V** (vertical) = **world Y / tileMeters** so horizontal courses line up everywhere.
- **U** (horizontal) = **world X / tileMeters** or **world Z / tileMeters** depending on wall facing:
  - Walls facing **±Z** → use **world X** for U.
  - Walls facing **±X** → use **world Z** for U.
- Subtract a **shared world origin** before dividing (origin alignment keeps corners and openings continuous).
- Textures must use **REPEAT** wrapping on U and V; UVs may exceed [0,1].

---

## Inputs / Parameters

1. **`tileMeters: number`**  
   Real‑world size represented by one texture tile (the whole 64×64 or 128×128 image), e.g. `0.5` for 0.5 m × 0.5 m.

2. **`origin: Vector3` (world‑space)**  
   Common reference point for all walls (e.g., room min corner or `(0,0,0)`). Ensures consistent phase and corner continuity.

3. **`facing: "X+" | "X-" | "Z+" | "Z-"` (per wall)**  
   Outward normal direction. Used to choose U’s world axis and (optionally) flip sign for visual consistency.

4. **`material` with base‑color texture (PBR: `albedoTexture`, Standard: `diffuseTexture`)**  
   Texture must be **seamless** and set to **REPEAT** (wrapU = wrapV = REPEAT). Optional normal/roughness/AO maps also REPEAT.

5. **`applyTo: Mesh`**  
   Rectangular wall meshes (planes or boxes). The algorithm reads vertex positions, transforms to world, and writes UVs per vertex.

---

## Babylon.js Conventions

- **Y** is up; **X** and **Z** are horizontal.
- One world unit == one meter (or maintain a consistent conversion).
- Works in left‑ or right‑handed scenes; only world coordinates matter.

---

## Processing Steps (Per Wall)

1. **Ensure world matrix is current** (account for parent transforms, rotation, scale).  
2. **Read local vertex positions** from the mesh (Position buffer).  
3. **Transform to world space** → `p_world` for each vertex.  
4. **Subtract `origin`** → `p = p_world − origin`.  
5. **Compute UVs:**  
   - `V = p.y / tileMeters` (global alignment of horizontal courses).  
   - `U = p.x / tileMeters` if wall faces ±Z; otherwise `U = p.z / tileMeters` if wall faces ±X.  
6. **Optional facing corrections:**  
   - If mirroring is visually noticeable on negative facings, either flip `U` sign or add/subtract an integer to keep pattern phase consistent.  
7. **Write UVs** back to the mesh (values beyond [0,1] are expected; texture repeats).  
8. **Assign the shared material** (REPEAT wrap, trilinear + anisotropic filtering).  
9. **Recompute UVs after layout changes** (if walls are moved/scaled/rotated post‑generation).

---

## Corner Alignment Logic

At any corner, adjacent walls share the same world coordinates along the seam. Because UVs derive from that same world space and origin, the seam gets identical UV values up to integer repetitions → **continuous courses** with no offsets or shears.

---

## Choosing the Origin

- **Global alignment:** Use `(0,0,0)` to align patterns across the entire level.  
- **Room‑local alignment:** Use the room’s min corner if you want each room to “start fresh.”  
- Keep origin near geometry to minimize floating‑point drift on very large maps.

---

## Determining `facing` Automatically (If You Don’t Label It)

- Compute the wall’s outward normal in world space (transform local forward/back).  
- Compare absolute components:  
  - `|nx| > |nz|` → treat as ±X facing; else ±Z facing.  
- Sign indicates “+” or “−” (`nx` or `nz`).

---

## Material & Texture Requirements

- **Base color** texture (albedo/diffuse): seamless, lighting‑neutral, **REPEAT** wrapping.  
- **Filtering:** trilinear + anisotropic 8–16 for clean grazing angles.  
- **PBR details:** normal map handedness correct for Babylon; roughness/metallic/AO maps also **REPEAT** and share UVs.

---

## Thickness, Double‑Sided, and Box Walls

- **Thin planes:** Map the visible face.  
- **Box walls (finite thickness):**  
  - If only interior face is visible, map that face.  
  - For both faces visible, apply mapping per face (or use separate materials if faces differ).  
- **Back‑face culling off:** Both faces render; ensure facing logic reflects the visible face, or handle per‑face orientation explicitly.

---

## Doorways — Top Segment (“Lintel”) Handling

Doorways introduce a horizontal **lintel** segment above the opening, plus two **jamb** sides. The goal is **continuous brick courses** across the opening without stretching or visible phase jumps.

### A) General Principle (still world‑grid)

- Treat the lintel as just another **vertical wall segment**: its outward normal is the same as the wall’s, so the **same mapping rule** applies.  
- UVs derive from **world Y** for V and the appropriate horizontal world axis for U (X for ±Z walls, Z for ±X walls).  
- If the doorway is a **cutout** in a single wall mesh, computing per‑vertex UVs with the world‑grid rule naturally preserves continuity; the opening simply removes triangles but doesn’t break the UV field.

### B) “Strict Continuity” vs. “Course‑Locked Lintel”

- **Strict Continuity (default):**  
  - Use the raw world‑grid mapping everywhere.  
  - Result: mortar lines and bricks are “cut” by the opening edges—realistic for masonry.  
  - No offsets are introduced; corners and jamb seams remain aligned automatically.

- **Course‑Locked Lintel (optional aesthetic):**  
  - Some art styles want the lintel base to land exactly on a **full-brick course** (avoid half courses just above the door).  
  - Compute the **lintel baseline height** (the Y value at the top of the doorway). Derive `V_base = (Y_lintel − origin.y) / tileMeters`.  
  - If `V_base` is not an integer (i.e., mid‑course), you **may** introduce a **uniform `ΔV` offset** so the lintel starts on an integer V.  
  - **Critical:** Apply the same `ΔV` to all vertices **above** the doorway on that same wall run to avoid a visible step between the lintel and the upper wall. Adjacent walls (around the corner) should keep their previous mapping, unless you intend the “lock” to apply room‑wide.  
  - Keep `ΔV` bounded (e.g., snap to the **nearest** integer) to prevent large visual jumps.

### C) Jambs (Side Returns)

- If your doorway is recessed (finite wall thickness), the **jamb faces** are perpendicular to the main wall.  
- For jambs, compute facing normally (they will be ±X or ±Z), then apply the **same world‑grid rule**.  
- Because UVs come from shared world coordinates, the pattern will wrap cleanly around the doorway edges with no manual seam work.  
- If you want jambs to use a **different material** (e.g., plaster) while the field wall is brick, you can assign a different texture set to those faces without changing mapping logic.

### D) Lintel Variations (Soldier/Header Courses)

- Some lintels intentionally **rotate brick orientation** (e.g., soldier course with bricks vertical).  
- Provide a per‑segment **orientation override**: swap the logical roles of U and V (or rotate by 90° in UV space) for the lintel polygon(s) only, while keeping **scale** and **origin** consistent to maintain edge continuity.  
- Ensure that any rotation maintains **tileMeters** so texel density is unchanged.

### E) Underside/Top Faces (Soffit and Cap)

- If the lintel has visible **underside (soffit)** or **top cap** surfaces (horizontal faces), the wall mapping rule (which assumes vertical faces) no longer applies.  
- Options:  
  1. Use **triplanar/world‑aligned** mapping for those horizontal faces to avoid per‑face UV logic.  
  2. Define a **horizontal‑surface rule**: e.g., map (U,V) from (world X, world Z) for faces whose normals are ±Y.  
- Using a **different material** (e.g., the same plaster as jambs) often simplifies these faces visually.

### F) Precision & Mesh Editing Considerations

- Avoid per‑vertex rounding that snaps UVs differently across the cutout; compute UVs consistently from world space then **leave them continuous**.  
- If the doorway is inserted by **boolean/CSG** operations that create new vertices, recompute UVs after the operation to ensure the new vertices inherit the correct world‑grid mapping.  
- If the wall mesh has **non‑uniform scale**, recompute UVs after baking transforms so world positions represent true meters.

---

## Validation / QA Checklist

1. **Static room test:** 8×6×3 m room; verify perfect alignment at all four corners.  
2. **Doorway test:** Cut a doorway; verify continuous courses across jambs and lintel with **Strict Continuity**.  
3. **Course‑Locked lintel:** Enable lintel snapping; confirm lintel starts on a full course and that the **upper wall** above the door uses the same `ΔV` (no visible step).  
4. **Resize walls & openings:** Change sizes, recompute UVs → no stretch; repeats adjust naturally.  
5. **Grazing angles:** With anisotropy ≥ 8, mortar lines remain legible at shallow angles.  
6. **Face rotations (180°):** Flipping a wall still yields consistent orientation per your mirroring policy.

---

## Performance Notes

- UV generation is **O(vertexCount)** and run **once per finalized layout**.  
- Reuse one **shared material instance** for all walls with the same texture set.  
- After UVs are finalized, consider freezing meshes for additional performance.

---

## Optional Refinements (Without Breaking Alignment)

- **Detail normal overlay:** Add a higher‑frequency normal in a custom material to sharpen close‑ups without changing brick scale.  
- **World‑space grunge mask:** Multiply a low‑frequency noise texture in world space to reduce tiling repetitiveness.  
- **Room‑wise phase control:** Choose `origin` so `origin.x`/`origin.z` align to tile boundaries at room corners when you want each room’s pattern to “start on whole tiles.”

---

## What Your Coding Tool Should Generate (Structure Only — No Code Here)

- **TypeScript arrow‑function helpers**, strict mode.  
- A material setup function that ensures REPEAT wrap and filtering for base/normal/roughness/AO.  
- A UV writer function that accepts `(mesh, facing, tileMeters, origin)` and computes UVs from world space.  
- An optional **doorway policy switch**: `strictContinuity` vs `courseLockedLintel` with `ΔV` propagation to the upper wall segment.  
- A room/wall builder (optional) that creates four walls, tags their facings, and applies the UV mapping; an opening cutter that triggers UV recompute.

---

### Quick Defaults

- `tileMeters = 0.5` for 128×128 (≈256 px/m) is a sensible starting point.  
- `origin = (0,0,0)` for global alignment, or room min corner for per‑room phase.  
- **Strict Continuity** for realism; switch to **Course‑Locked** if your art direction demands whole bricks at lintels.

