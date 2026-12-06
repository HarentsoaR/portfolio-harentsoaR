# DESIGN.md — Harentsoa Portfolio

**Direction:** *Ink & Linen* — an editorial studio on warm paper, switching to soft graphite at night. A single sage-pine accent, paper-white surfaces, hairline rules, and oversized Space Grotesk headlines. The 3D sculpture is one set of faceted sage plates that assembles into a crystal, opens into an astrolabe, and collapses into a star as the page scrolls.

**Not a copy:** the palette, sculpture, section rhythm and copy are original to Harentsoa. No reference-site text, geometry, or section order is reused — only the craft bar.

**Section order:** Hero → About → What I do → Career → Skills → Projects → Contact. About is the first narrative chapter after the hero, so the visitor meets the person before the services.

---

## 1. Brand intent

A full-stack developer portfolio that feels like a well-made printed monograph: quiet, exacting, confident.
The visitor should feel **clarity, craft, and calm authority** within the first three seconds.

- **Personality:** precise, technical, warm, understated.
- **Primary audience:** recruiters, engineering leads, and clients evaluating senior front-end/full-stack ability.
- **Success:** the visitor scrolls the story, understands the range (web, mobile, backend, UI/UX), and contacts Harentsoa.

---

## 2. Palette — dual theme

All colors are semantic CSS variables. Components never hard-code hex values. `:root` is light, `.dark` on `<html>` is dark; `darkMode: 'class'` in Tailwind.

### Light — warm linen paper (default)

| Token | Value | Role |
|---|---|---|
| `--bg` | `#f4f2ec` | Page canvas, warm paper |
| `--bg-deep` | `#e9e6dd` | Footer, recessed bands, scrollbar track |
| `--surface` | `#ffffff` | Cards, panels, inputs |
| `--surface-2` | `#faf8f3` | Raised / hover surfaces |
| `--ink` | `#15140f` | Primary text |
| `--ink-deep` | `#f8f6f0` | Text on the dark accent fill |
| `--muted` | `#67645b` | Secondary text, metadata |
| `--accent` | `#2c5c4f` | Sage-pine accent: links, active states, focus |
| `--accent-soft` | `#5b8a79` | Gradient mid-stop, hover accents |
| `--success` | `#2f7d4f` | Availability dot, form success |
| `--danger` | `#b3432f` | Form error |
| `--border` | `rgba(21,20,15,0.13)` | Hairline borders |
| `--glass` | `rgba(255,255,255,0.66)` | Glass panel fill |

### Dark — soft graphite

| Token | Value | Role |
|---|---|---|
| `--bg` | `#0d0f0e` | Page canvas, near-black with a green undertone |
| `--bg-deep` | `#080a09` | Deepest layer |
| `--surface` | `#151816` | Cards, panels, inputs |
| `--surface-2` | `#1c201d` | Raised / hover surfaces |
| `--ink` | `#f2efe6` | Primary text, bone white |
| `--ink-deep` | `#0c1410` | Text on the pale accent fill |
| `--muted` | `#9fa39b` | Secondary text |
| `--accent` | `#a9ccbc` | Pale sage: links, active states, focus |
| `--accent-soft` | `#cfe3d9` | Gradient mid-stop |
| `--success` | `#8fd6a8` | Availability dot, form success |
| `--danger` | `#ff8a78` | Form error |
| `--border` | `rgba(242,239,230,0.12)` | Hairline borders |
| `--glass` | `rgba(21,24,22,0.55)` | Glass panel fill |

### Gradients (theme-aware)

```css
/* light */
--gradient-primary: linear-gradient(120deg, #3a7462 0%, #2c5c4f 55%, #1e433a 100%);
--gradient-text:    linear-gradient(100deg, #15140f 8%, #2c5c4f 62%, #6d9a89 100%);
--glow-primary:     0 18px 50px -22px rgba(44, 92, 79, 0.4);

/* dark */
--gradient-primary: linear-gradient(120deg, #d6e8df 0%, #a9ccbc 55%, #7fa997 100%);
--gradient-text:    linear-gradient(100deg, #f2efe6 8%, #cfe3d9 58%, #8fb9a8 100%);
--glow-primary:     0 18px 50px -22px rgba(169, 204, 188, 0.28);
```

Rules:
- One accent only: sage-pine. No second hue, no rainbow, no violet/blue SaaS gradient.
- Accent coverage stays under ~15% of any viewport; large surfaces stay paper or graphite.
- Gradients are light, not decoration: CTAs, thin rules, text spans, ambient orbs.
- Project imagery is mixed color (light dashboards, car photos, one dark portrait). The neutral canvas must never compete with it — that is why the palette is low-chroma.

---

## 3. Typography

| Role | Family | Usage |
|---|---|---|
| Display | **Space Grotesk** (`--font-display`) | H1–H3, numerals, nav, buttons |
| Body | **Inter** (`--font-sans`) | Paragraphs, labels, form fields |
| Mono | Geist Mono (`--font-mono`) | Eyebrows, indexes, tech chips |

Scale (fluid, clamp):

| Token | Size | Line-height | Tracking |
|---|---|---|---|
| `display-xl` | `clamp(2.8rem, 8.4vw, 7.6rem)` | `0.9` | `-0.045em` |
| `display-lg` | `clamp(2.4rem, 7vw, 6.5rem)` | `0.92` | `-0.04em` |
| `display-md` | `clamp(2rem, 5vw, 4rem)` | `0.96` | `-0.035em` |
| `heading` | `clamp(1.5rem, 2.6vw, 2rem)` | `1.1` | `-0.02em` |
| `body-lg` | `1.125rem` | `1.7` | `0` |
| `body` | `1rem` | `1.65` | `0` |
| `eyebrow` | `0.72rem` | `1` | `0.28em`, uppercase |

Rules:
- Display headings are uppercase, tight, allowed to be monumental.
- Body copy never exceeds `68ch`.
- Eyebrows use mono, uppercase, wide tracking, muted color.
- Never use more than two weights in one block.

---

## 4. Layout & spacing

- Max content width: `80rem`, gutters `1.5rem` mobile / `3rem` desktop.
- Section rhythm: `py-24` mobile, `py-32` tablet, `py-40` desktop.
- Grid: 12 columns desktop, 6 tablet, 1 mobile. Cards may break the grid with negative offsets.
- Sticky storytelling: one full-viewport pinned scene per narrative chapter; content panels scroll past it.
- Avoid centered-everything. Default to left-aligned editorial composition; center only final CTAs.

---

## 5. Surfaces & elevation

- **Glass:** `background: var(--glass); backdrop-filter: blur(18px) saturate(140%); border: 1px solid var(--border);`
- **Card:** `background: color-mix(in oklab, var(--surface) 78%, transparent); border: 1px solid var(--border); border-radius: 1.5rem; box-shadow: var(--shadow-card);`
- **Elevation:** a single soft card shadow plus `--glow-primary` for focal elements; otherwise hairline borders and blurred orbs.
- **Radius:** `1.5rem` cards, `2rem` feature panels, `9999px` pills/buttons.
- **Animated border:** conic accent sweep on hover/focus, masked to a 1px ring.
- **Grid lines:** 80px rule grid at 5% ink, backdrop sections only.
- **Texture:** a faint film-grain noise layer at ~3% opacity over large areas.

---

## 6. Components

### Buttons
- Primary: pill, `--gradient-primary`, `--ink-deep` text, `--glow-primary`, hover brightens and lifts 2px.
- Secondary: glass pill, `--ink` text, border brightens to accent on hover.
- All: `focus-visible` accent ring with `ring-offset-bg`, min height `48px`.

### Cards
- Feature card: numbered index in mono, icon in a 56px bordered square, title in display, body muted.
- Hover: subtle lift, accent ambient glow in the corner, border brightens.
- Project card: 16:11 media, theme-aware scrim, title + tech chips + links; image scales 1.04 on hover; badge over media uses a dark scrim in both themes for legibility.

### Navigation
- Floating pill header, centered on desktop, glass after 10px scroll.
- Active link: ink text + gradient underline (layout animation).
- Right cluster: theme toggle, language switcher, primary CTA.
- Mobile: full-screen overlay, staggered links, theme toggle + locale switch + socials.

### Theme toggle
- Circular 40px button, sun/moon icon crossfade, 220ms ease-cinema.
- Persisted in `localStorage` (`harentsoa-theme` = `light | dark | system`), defaults to `system`, follows `prefers-color-scheme` live, no flash (inline head script), 320ms color-only transition on switch.

### Forms
- Inputs: `--surface` fill, 1px border, `1rem` radius, 16px text (prevents iOS zoom), accent focus ring.
- Labels: mono eyebrow. Errors in `--danger`; success in `--success`.

---

## 7. Motion

- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-cinema`).
- **Smooth scroll:** Lenis at `lerp 0.09`, disabled under `prefers-reduced-motion`; anchors and “back to top” route through the same instance.
- **Durations:** micro 150–250ms, reveals 500–850ms, pinned scenes are scroll-driven.
- **Reveal:** opacity 0→1 + translateY 32px + 6px blur → sharp, once, `amount: 0.2`.
- **Text reveal:** line masks (translateY 110%→0), staggered 60–100ms.
- **Pinned story:** scroll progress is spring-smoothed (`stiffness 140`, `damping 30`) so chapter changes and the orbit ring ease instead of snapping.
- **Pinned About:** a 410vh desktop scene with four chapters — title, bio, profile facts, languages. The title owns the first viewport, then each chapter swaps inside the sticky frame with a 420ms masked reveal. A clickable chapter rail jumps to its scroll anchor; mobile renders the same chapters stacked. The portrait is a three-slice contact strip (context, face, detail) in grayscale with a sage color wash — never a rounded avatar card.
- **Pinned projects gallery:** horizontal track driven by spring-smoothed progress; each card scales `0.96→1→0.96`, lifts `18px→0→18px`, and tilts `±1.2°` as it crosses the viewport centre. Active index, counter, and progress bar follow the same spring.
- **Marquee:** 32–40s linear, pause on hover, duplicated track, disabled for reduced motion.
- **Cursor glow:** a single 600px circle, heavily blurred (110px), tinted `--accent-rgb` at `--glow-alpha` (0.08 light / 0.12 dark), moved with `translate3d` on a rAF lerp (0.12). The blur dissolves the circular edge — it reads as ambient light, never a visible disc. Sits above section decorations but below content; disabled on touch devices and reduced motion.
- **3D:** a single **facet-plate sculpture** built from the twenty faces of an icosahedron. In the hero the plates drift as loose matter around a faceted seed nucleus; entering About they snap, one after another, into the assembled crystal with hairline seam lines. At Story the seams let go and the plates peel onto three inclined, counter-rotating rings — an astrolabe that widens a notch with every chapter. Entering Career the rings spiral inward into a burning corona around the flaring core, then the whole layer dissolves before Projects. The four states are keyed to the measured section anchors, not raw page length, so every chapter shows its own silhouette; the transitions are one continuous morph of the same matter. During the reading chapters the sculpture yields to the right of the column. Two thin orbital lines and fine dust complete the composition. The group follows the pointer with a short, direct response (scroll only biases the spin). Palette swaps per theme (engraved stone-green by day, luminous sage at night). WebGL at ≤1.5 DPR; lazy-loaded; CSS halo fallback when unavailable.
- **Reduced motion:** reveals resolve instantly (zero-duration state changes, no blur/transform travel); smooth scroll off; marquees stop; cursor glow off; WebGL renders a static frame.

---

## 8. Responsive

- Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1280`.
- Horizontal pinned project gallery only at `lg+`; below `lg` a vertical stack.
- Hero display type clamps; never overflows. Hero exactly fits `100svh` at 390×844.
- 3D scene is present from `xl` down to phones, but on small screens it recedes to a dimmed watermark behind the editorial column, with fewer particles and 1× DPR.
- Touch targets ≥ 44px. No hover-only information.

---

## 9. Do / Don't

**Do**
- Keep the canvas neutral (paper or graphite) and let the single sage accent carry signal.
- Use oversized type with generous negative space.
- Use one focal motion per viewport.
- Keep copy real, specific, and written for Harentsoa — never lifted from a reference.
- Honor both themes and `prefers-reduced-motion`.

**Don't**
- Don't introduce a second hue, violet/blue gradients, neon lime, or rainbow fills.
- Don't mix light and dark surfaces inside one theme.
- Don't stack glass cards on glass cards.
- Don't animate everything; motion must guide hierarchy.
- Don't rebuild the reference site's geometry, copy, or section order.
- Don't use generic centered gradient SaaS heroes.

---

## 10. Accessibility

- WCAG AA contrast in both themes: `--ink` on `--bg` ≥ 12:1, `--muted` on `--bg` ≥ 4.5:1, `--ink-deep` on the accent fill ≥ 4.5:1.
- Visible focus rings on every interactive element.
- Semantic landmarks: `header`, `main`, `section` with `aria-labelledby`, `footer`.
- Theme toggle has a localized `aria-label` and `aria-pressed`-style state via label text.
- Decorative 3D/canvas layers are `aria-hidden` and `pointer-events-none`.
- Form fields have labels, `aria-live` status, and disabled/loading states.
- `prefers-reduced-motion` respected globally.
