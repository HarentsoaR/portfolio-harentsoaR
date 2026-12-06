# Evolving Nucleus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static crystal-and-shards core with 20 facet plates that assemble into the crystal in About, open into rings in Story, and collapse into a star in Career.

**Architecture:** One `InstancedMesh` of 20 beveled triangular plates interpolates between four precomputed transform sets (scatter, assembled, rings, collapse) using a section-anchored stage parameter `m` (0–3). Section anchors are measured at runtime from `#hero`, `#about`, `#story`, `#career`, `#skills`.

**Tech Stack:** Next.js 15.1.11, React 19, three 0.187, @react-three/fiber 9.8, TypeScript, Tailwind.

**Spec:** `docs/superpowers/specs/2026-12-06-evolving-nucleus-design.md`

## Global Constraints

- Palette only from `cosmicPalette.ts` / `DESIGN.md`; no new hue.
- One canvas, no per-frame React state, no allocations in `useFrame`.
- 60 fps at 1440×900; dpr ≤ 1.5; mobile 560 particles and 50% presence.
- `prefers-reduced-motion`: assembled static crystal at `REDUCED_PROGRESS = 0.3`, no animation, hidden after 90% of the journey.
- Text readability: Story keeps its lower-right tuck and opacity dip; About profile stays clear.
- Dispose all geometries/materials; no hydration branching on `useReducedMotion`.
- `tsc --noEmit`, `next lint`, `next build` clean; 0 console errors.

## Review Focus

- Hero shows the nucleus + loose plates, not a half-built shell.
- About shows a closed crystal with hairline seams, no visible gaps/holes.
- Story rings do not cross the paragraph; the object stays bottom-right.
- Career collapse does not leave stray plates on screen.
- Theme toggle swaps plate/nucleus colors without rebuilding the canvas.

---

### Task 1: Section anchors plumbing

**Files:**
- Modify: `src/components/experience/CosmicJourney.tsx`
- Modify: `src/components/experience/CosmicCanvas.tsx`

**Interfaces:**
- Produces: `type SectionAnchors = { about: number; story: number; career: number }` (fractions of the journey), and `sectionsRef: MutableRefObject<SectionAnchors>` passed to `CosmicCanvas` → `SceneBody` → `CosmicCore` / `CameraRig`.
- `CosmicJourney` `measure()` computes `end` first, then `(selectorTop + scrollY) / end` for `#about`, `#story`, `#career`; fall back to `0.11 / 0.53 / 0.86`.

- [ ] **Step 1:** Add the `SectionAnchors` type and `sectionsRef` in `CosmicJourney`; fill it inside `measure()`.
- [ ] **Step 2:** Thread `sectionsRef` through `CosmicCanvas` props and `SceneBody`.
- [ ] **Step 3:** `npx tsc --noEmit` passes.

### Task 2: Plate geometry and transforms

**Files:**
- Create: `src/components/experience/nucleusGeometry.ts`
- Verify: temporary `node` script (not committed)

**Interfaces:**
- Produces: `PLATE_COUNT = 20`, `ASSEMBLED_RADIUS = 1.25`, `PLATE_RING_RADII = [2.2, 2.95, 3.85]`, `type PlateTransform = { position: THREE.Vector3; quaternion: THREE.Quaternion; scale: number }`, `buildPlateGeometry()`, `buildAssembledTransforms(radius)`, `buildScatterTransforms()`, `buildRingTransforms()`, `buildCollapseTransforms()`.

- [ ] **Step 1:** Build the plate geometry: equilateral triangle (edge 1, centroid at origin, local +Z = normal), extruded ~0.09, bevel ~0.02, centered on Z.
- [ ] **Step 2:** Build assembled transforms from `IcosahedronGeometry(radius, 0)` using `makeBasis(normalize(a−C), N×X, N)`, scale = face edge × 0.985.
- [ ] **Step 3:** Build scatter (Fibonacci shell 2.0–2.6), rings (3 inclined rings), collapse (center + tiny offsets, scale 0.04).
- [ ] **Step 4:** Verify with a temporary node script: 20 faces, equal edges, outward normals, 20 transforms per set, no NaN; then delete the script.

### Task 3: Rewrite `CosmicCore`

**Files:**
- Modify: `src/components/experience/CosmicCore.tsx`

**Interfaces:**
- Consumes: `nucleusGeometry.ts` exports, `sectionsRef`, existing `palette`, `progressRef`, `pointerRef`, `reduced`.
- Produces: no new exports.

- [ ] **Step 1:** Replace crystal/shard refs with `plateField` (`InstancedMesh`), `nucleus` (sphere + glow shell), `edges` (assembled icosahedron `LineSegments`), and the halo.
- [ ] **Step 2:** Compute `m` from `p` + anchors: `smoothstep(p, aboutStart−0.055, aboutStart−0.005) + smoothstep(p, storyStart−0.02, storyStart+0.06) + smoothstep(p, careerStart−0.02, careerStart+0.05)`.
- [ ] **Step 3:** Per plate, blend adjacent states with a per-index stagger (~0.04) and smoothstep; write matrices to `plateField`.
- [ ] **Step 4:** Animate scatter/ring orbits, ring spread with `storyLocal`, nucleus scale/brightness per state, assembled-edge opacity with crystal weight, career flare.
- [ ] **Step 5:** Keep direct pointer rotation, root scale/lift driven by `profile`/`story`/`exit` anchored to sections; remove solid mesh and 42 shards.
- [ ] **Step 6:** Palette effect sets instance colors, material emissive, edge color, nucleus colors; dispose geometry/material on unmount.
- [ ] **Step 7:** `npx tsc --noEmit` and `npx next lint` pass.

### Task 4: Camera and presence tuning

**Files:**
- Modify: `src/components/experience/CameraRig.tsx`
- Modify: `src/components/experience/CosmicJourney.tsx`

- [ ] **Step 1:** Replace hardcoded story band in `CameraRig` with `storyStart`/`careerStart` from `sectionsRef`; keep the lower-right tuck and pointer follow.
- [ ] **Step 2:** Set `REDUCED_PROGRESS = 0.3` so the static frame is the assembled crystal.
- [ ] **Step 3:** Re-tune `PRESENCE_*` keys against measured anchors (the dip must cover the Story sweep).
- [ ] **Step 4:** `tsc` / `lint` pass.

### Task 5: Loading screen (already done)

- [x] Name, monogram, and “Loading experience” removed; only the loader remains.

### Task 6: Visual QA and delivery

- [ ] **Step 1:** `npx kill-port 3000`; `npm run build`; `npm run start`.
- [ ] **Step 2:** Use the cached Playwright package (no install) to screenshot Hero, About, Story ch.1/ch.3, Career, at 1440 light/dark, plus 1024 and 390.
- [ ] **Step 3:** Verify four distinct silhouettes, no text obstruction, one canvas, live theme toggle, ~60 fps, layer opacity 0 after the journey.
- [ ] **Step 4:** Verify reduced motion shows the assembled crystal and hides at the end.
- [ ] **Step 5:** Delete QA screenshots; update `DESIGN.md` if the sculpture description shifted.
- [ ] **Step 6:** Commit with `feat(experience): morphing facet-plate nucleus`.
