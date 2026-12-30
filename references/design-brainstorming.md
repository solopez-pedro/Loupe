# High-Craft Art Direction & Web Engineering Brainstorming (Loupe Creative Conception)

## 1. Philosophy: Going Beyond Conventional Brainstorming

Traditional software development brainstorming stops at asking which features a program should have. In high-end web design and engineering, that is insufficient: a website is simultaneously **software architecture, visual art direction, ergonomic input experience, and brand communication**.

**Loupe Brainstorming** transforms vague ideas into rigorous design and architectural specifications before writing a single line of code, ensuring the project is born with its own visual identity and free of automated clichés.

<HARD-GATE>
It is strictly forbidden to begin code implementation, create layout files, or install libraries until the user has explicitly approved the conceptual design or technical specification for the selected path.
</HARD-GATE>

---

## 2. The Four Exploration Dimensions (One Question at a Time)

To avoid overwhelming the user, the Skill asks **a single focused question per message**, exploring four key dimensions:

### Dimension A: Business Purpose & Real Audience
* What concrete problem does this website solve, or what product does it present?
* Who is the primary visitor, and what action should they complete with maximum fluidity?

### Dimension B: Visual Identity Calibration (Brand & Visual Vibe Probing)
The Skill helps define the project's aesthetic archetype among seven high-end design families:
1. **Apple Minimalism (Cupertino Clean):** Alabaster/obsidian surfaces, *Liquid Glass* materials (`backdrop-filter: blur()`), solid typography with calibrated tracking, and an electric blue or neutral accent.
2. **Swiss Editorial (Swiss Typography):** High-contrast black-and-white typography, strict geometric grids, bold asymmetry, and a high-impact solid accent (international red or cobalt).
3. **Nordic Organic:** Palette of organic bone, slate, and deep pine tones, refined typography, and an atmosphere of functional serenity.
4. **Contemporary Warm Luxury (Warm Luxury):** Cream, espresso, and subtle terracotta tones, pairing modern sans-serif typography with editorial details of the highest credibility.
5. **Luminous Atmospheric Glass:** Alabaster canvas with ultra-subtle cool/warm ambient light, 4-layer physical glass with a top-left specular edge, solid obsidian-black interactive anchors, and data presented in soft pills (see `references/optical-craft-and-lighting.md`).
6. **Spatial Studio Glass:** Spatial evolution for dashboards, telemetry, IoT, mobility, and 3D configurators. Combines atmospheric dissolution with an *Atmospheric Contrast Scrim*, a 3D studio floor with real contact shadows (`ShadowMaterial`) and floating glass callouts, native CSS/SVG micro-telemetry (`tabular-nums` value + unit), floating capsule docks (solid active / `1.5px` stroke inactive), and neutral-palette mini-maps with concentric radii (see `references/spatial-studio-glass.md` and `references/motion-3d.md`).
7. **Industrial Ice-Glass (Glacial Optics & Liquid Lens Motion):** Industrial precision archetype in a cool glacial palette (`#ECF1F6` daytime canvas with `#DCE7F2` zenith mist / `#090C12` Darkroom night canvas), machined matte light-aluminum surfaces (`#F7F9FC` / `#111622`), concave monospaced micro-tags (`.tech-chip`), a single optical blue core (`#1D5CE6` / `#5EA0FF`), **zero warm, peach, or neon tints**, and compositor-only *Liquid Lens* tactile motion (`references/liquid-lens-motion.md`).

### Dimension C: Level of Interactivity & 3D (Subordination of Effects)
* Does the product demand a **real-time 360° interactive configurator** (e-commerce / physical product)?
* Does it require **cinematic scroll storytelling** (Three.js / GSAP)?
* Or does it benefit more from a **purely typographic, ultra-lightweight editorial experience** (record load time $< 1\text{ s}$)?

### Dimension D: Critical Form Factors
* Will primary traffic be touch mobile (mandatory 44px ergonomics)?
* Does it require presentation on widescreen monitors (symmetric optical centering)?
* Should it account for the 10-foot Smart TV experience (D-Pad navigation and expanded `:focus-visible` focus ring)?

---

## 3. The Anti-Cliché Challenge (*Anti-AI Cliché Challenge*)

One of the greatest strengths of Loupe Brainstorming is **protecting the project from ideas tainted by generic AI templates**.

If the client or user asks for a common repetitive layout (e.g., *"I want a centered hero with a big multicolor headline and 3 identical little cards"*), the Skill must challenge that premise with elegance and professional judgment:

> *"Before adopting 3 identical cards: does your value proposition truly split into 3 equal-weight parts, or is there a flagship capability that deserves 75% of the visual space in an asymmetric Bento grid (8 columns for the hero and 4 for supporting content)? In high-end interfaces, asymmetric hierarchy communicates far greater authority than a row of repeated boxes."*

Likewise, apply the **Conciseness & Visual Purity Challenge**:
> *"Before adding explanatory subtitles or secondary tags under every headline or card: avoid secondary labels and unnecessary descriptions. Let the layout and spatial hierarchy speak for themselves. Every element must serve a clear function for the user, eliminating slogans, superfluous ornaments, nested cards, and repeated information. Show explanations only for abnormal states or mandatory actions via progressive disclosure."*

### 3.1 "Study Real Apps" Protocol with `21ar/open-ui` (Optional, Read-Only Source)
Before inventing a complex interaction (*switcher*, *drawer*, carousel, *drag*/*swipe* gesture, or state transition), consult the **`21ar/open-ui`** catalog (`../_refs/open-ui` if a local clone exists, or `https://github.com/21ar/open-ui`):
* **Optional and read-only:** never modify `open-ui` and **never block the workflow**; if there is neither network access nor a local clone, proceed with the design by applying the rules in `references/` directly.
* **Quick lookup (2 real examples):** review `AI.md` and search `guides/index.json` (`apps` maps, `entries` by 10-digit `reference_code`, `images`, and `legacy_entries`, or `APPS.md` / `browse/tags.md`). Select **2 real references**: one close match to the target pattern and input method, and another that solves a distinct constraint (e.g., narrow viewport or long labels).
* **Extract exactly 3 invariants before specifying:**
  1. **Trigger:** what initiates the interaction, what is the confirmation (*commit*) condition, and how it cancels.
  2. **What stays anchored:** which container, header, or axis preserves stable bounds and alignment across states.
  3. **How the transition settles:** separation between gesture tracking and final settling (*start → peak → settle*), plus focus destination.
* **Mandatory adaptation:** translate the mechanics into the target project's tokens (without copying literal colors, fonts, or assets) and validate **touch** (`>= 44×44px`), **keyboard** alternative, **`CLS = 0`**, and **`prefers-reduced-motion`**.

---

## 4. Loupe's Three Execution Paths

Before going deeper, classify the request into one of the three paths and declare it explicitly:

```text
Task Classification:
├── 1. Visual / 3D Spike ──► Test feasibility of a shader, Three.js, or animation
├── 2. Bounded ────────────► Redesign or build an existing section (Hero, Bento, Footer)
└── 3. Architectural ──────► New web project or complete system from scratch
```

### Path 1: Visual or 3D Spike
* **Purpose:** Answer a technical or performance question before committing to an architecture (e.g., *"is a 3D WebGL product configurator viable on mobile without dropping below 60fps?"*).
* **Workflow:** Frame the experiment in 2–3 sentences $\rightarrow$ Get approval $\rightarrow$ Build a lightweight proof of concept $\rightarrow$ Deliver a conclusive technical recommendation (code is labeled exploratory).

### Path 2: Bounded (Scoped Section or Redesign)
* **Purpose:** Modify or create a specific section within an existing website.
* **Workflow:** Explore the current context $\rightarrow$ Ask the indispensable art-direction questions $\rightarrow$ Present a concise proposal in chat (approach, tokens used, mobile adaptation) $\rightarrow$ **STOP and wait for explicit approval** $\rightarrow$ Implement the solution with screen verification tests.
* **Containment & Coherence Principle:** Maintain strict consistency with existing screens. Prioritize removing or simplifying elements before adding new ones. **Do not redesign the entire page to modify a single part.**

### Path 3: Architectural (Full Web Project)
* **Purpose:** Create a new website, landing page, or WordPress theme from scratch.
* **Workflow:**
  1. Explore context and goals.
  2. Calibration questions one by one (Purpose, Brand Vibe, 3D, Form Factors).
  3. **Propose 2 to 3 visual and architectural approaches** with their pros, cons, and your professional recommendation.
  4. Present the conceptual design section by section (Hero, Bento, Content, Footer).
  5. **Draft the Design Specification (`DESIGN-SPEC.md`):**
     * Semantic palette with the 60-30-10 rule (`--bg-main`, `--bg-surface`, `--accent`).
     * Mathematical fluid scale using `clamp()`.
     * Semantic HTML5 component architecture (zero div soup).
     * Mobile header strategy (Hamburger menu with Liquid Glass Drawer).
     * Performance and SEO/AEO/GEO requirements.
  6. Run the **Spec Self-Review** before requesting final approval.
  7. **Human Approval Gate:** The user must review and approve the specification before any code begins.

---

## 5. Design Specification Self-Review Checklist (*Spec Self-Review*)

Before asking the user for approval on the Architectural Path, verify mentally:
1. **Anti-AI Filter:** Are there any headline gradients, emojis in H1s, neon halos, or *"AI-Powered"* badges in the proposal? If so, remove them.
2. **Color Contract:** Are background and text token pairs mathematically coupled with WCAG contrast $\ge 4.5:1$?
3. **Mobile Experience:** Is the mobile header planned with a hamburger menu and drawer, or was the desktop bar squeezed onto a phone?
4. **3D Resource Control:** If Three.js is included, are VRAM disposal (`dispose()`) and off-screen pausing planned?
5. **Ambiguities:** Are there any "TBD" or "Lorem Ipsum" placeholders in the specification? Replace them with concrete editorial proposals.
6. **Element Purity, Subtractive Pass & Zero Extra Copy:** Was the two-round subtractive pass (*Critique it, then delete more*) applied, removing filler greetings, obvious subtitles, badges on normal rows, slogans, and marketing copy on controls? Are badges reserved strictly for exceptions and are navigable rows clickable edge-to-edge?
7. **Study Real Apps, `CLS = 0` & One Skeleton:** Do standard flows (checkout, forms, tables, settings) respect proven conventions and user muscle memory? Does every media/map element reserve `width`+`height` or `aspect-ratio` (`CLS = 0`), and does every async load use a single skeleton matching the final geometry (without flashing an empty state)?
8. **Single Light Source, Concentricity, Zero Nested Modals & Contrast Over Glass:** Is a single directional light source declared (no impossible glow or thick colored side borders), zero nested modals, strict concentric radii ($R_{\text{inner}} = \max(4\text{px}, R_{\text{outer}} - \text{padding})$), and WCAG 2.2 AA contrast ($\ge 4.5:1$ for text and $\ge 3:1$ for controls) verified over translucent surfaces (see `references/optical-craft-and-lighting.md` and `references/anti-ai-design.md`)?
