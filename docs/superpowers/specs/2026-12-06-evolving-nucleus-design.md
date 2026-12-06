# Evolving nucleus — design

Date: 2026-12-06
Status: awaiting approval
Scope: `src/components/experience/*` (mainly `CosmicCore.tsx`), plus the already-applied loading-screen cleanup.

## Intent

The current 3D object is the same crystal from Hero to Career; scroll only moves and
scales it, so every section looks alike and the object feels "basic". The goal is a
single sculpture that visibly changes nature section by section, with continuous,
coherent transitions:

| Section | State | Silhouette |
| --- | --- | --- |
| Hero | **Nucleus** | luminous pearl + facet plates orbiting loosely |
| About | **Crystal** | the plates lock into a faceted shell, seams ignite |
| Story | **Astrolabe** | the shell opens into three inclined rings |
| Career | **Star** | the plates spiral in, the nucleus flares, then dissolves |

## Goals

- A different, readable silhouette in each section, made of the same 20 plates.
- The Hero→About assembly is a deliberate scroll beat, not a background detail.
- Keep the Ink & Linen / sage identity: paper engraving by day, luminous sage at night.
- Keep 60 fps, one canvas, no React re-renders during animation.
- Keep text readable: story tuck, opacity dip, mobile watermark, reduced-motion static frame.

## Non-goals

- No new hue, no second visual system, no particle-only sculpture.
- No per-section canvases, no scroll hijacking, no extra dependencies.
- No changes to Projects/Skills content or to the section layouts.

## Anti-goals

- An object that merely moves/scales while keeping the same shape.
- Continuous "everything animates" noise: one focal motion per viewport.
- A static frame that shows a half-assembled object under `prefers-reduced-motion`.

## Approach chosen (A): faceted plates

Twenty triangular, beveled plates, instanced in a single `InstancedMesh`, whose
transforms interpolate between four precomputed states. The assembled state is the
regular icosahedron, so the crystal is literally built from its own faces.

Why not B (particle condensation): pretty but loses the carved, lit, editorial
material that makes the object belong to Ink & Linen, and risks a screensaver read.

## Geometry

- Plate geometry: equilateral triangle with edge 1, centroid at the origin, lying in
  local XY, `+Z` = face normal; extruded ~0.09 and beveled ~0.02 so each plate catches
  the key light. One geometry shared by all instances.
- Assembled transforms are derived from `IcosahedronGeometry(1.25, 0)`: for each of the
  20 non-indexed faces, centroid `C`, outward normal `N`, basis `X = normalize(a - C)`,
  `Y = N × X`, quaternion from `makeBasis(X, Y, N)`, scale = face edge × 0.985 (hairline
  seams). Verified: all faces are congruent (edge 1.0515 × R) and normals are radial.
- The 20 plates are ordered by face index; per-plate stagger of ~0.04 on the timeline
  makes them snap in sequence rather than all at once.

## States

1. **Scatter (Hero)** — Fibonacci-sphere shell radius 2.0–2.6, slow independent orbits,
   varied tilts, scale 0.55–0.8. Reads as unformed matter around the nucleus.
2. **Crystal (About)** — assembled transforms, scale 1, slow global spin. A line overlay
   of the assembled icosahedron edges fades in with this state (crisp seams).
3. **Rings (Story)** — plates sit on three inclined rings at the existing orbital radii
   (2.2 / 2.95 / 3.85), counter-rotating; each Story chapter nudges the spread slightly
   so the four chapters are not identical.
4. **Collapse (Career)** — spiral inward, scale→0 while the nucleus flares, then the
   whole layer fades before Skills.

## Timeline

A single parameter `m` (0→3) drives piecewise interpolation between the states above.
It is derived from measured section anchors (`#hero`, `#about`, `#story`, `#career`,
`#skills`) rather than raw global progress, so each section owns its state:

- m 0 during Hero; ramps 0→1 as About enters (the assembly beat);
- m 1 through About; ramps 1→2 as Story enters;
- m 2 through Story (with the per-chapter nudge); ramps 2→3 as Career enters;
- m 3 through Career, then opacity fade as today.

Fallback constants are used if an anchor is missing.

## Nucleus and supporting layers

- The solid crystal mesh and the 42 octahedron shards are removed; the plates are the
  object. Fine dust (`CosmicParticles`) and the thin orbital lines stay, so the
  astrolabe state reads as a system.
- Inner nucleus: small faceted sphere, additive glow at night, pale pearl by day. It is
  visible in the scatter state, hidden inside the shell by day, and flares during the
  collapse.
- Halo billboard and palette module stay as-is.
- Camera: keep the current parallax, story tuck and exit. The assembly beat happens at
  the Hero/About boundary while the object is still large; it then lifts to the
  top-right for the About profile.
- Reduced motion: static assembled crystal at `REDUCED_PROGRESS = 0.3` (all lerps
  snapped), hidden after 90% of the journey.
- Mobile: same object, existing 50% presence, 560 dust particles, dpr 1.

## Constraints

- Only tokens from `DESIGN.md`; plate tones from `palette.core` / `palette.coreAlt`,
  seams from `palette.edge`.
- One canvas, no allocations in `useFrame`, no state updates per frame.
- Dispose plate/edge geometries and materials on unmount.
- No hydration branching on `useReducedMotion`.

## Left to the builder

- Exact radii, plate thickness, seam width, stagger, spring/damping values.
- Strength of the assembly snap and of the career flare.
- Whether the story chapter nudge is radial, axial, or both (pick by eye).

## Verification

- Screenshots at 1440 light/dark for Hero, About, Story (2 chapters), Career, plus 1024
  and 390: four distinct silhouettes, no text obstruction.
- `tsc`, `next lint`, production build; one canvas; theme toggle without reload; 0 console
  errors; ~60 fps while moving the pointer.
- Reduced motion: assembled static frame, gone at the end of the journey.
