---
name: apple-hig-design
description: Design Apple-grade UI and UX layouts inspired by Apple's Human Interface Guidelines (HIG) for websites, web apps, mobile apps, and desktop applications. Use whenever the user asks for an Apple-style interface, HIG-compliant layout, iOS/macOS aesthetic, Liquid Glass styling, clean minimalist product UI, or wants to audit, redesign, or build any frontend or app interface with Apple-level craft, visual hierarchy, typography, spacing, and accessibility.
---

# Apple HIG Design

Apply Apple's Human Interface Guidelines (HIG) as a universal, cross-platform design language for websites, web applications, mobile apps, and desktop software. Focus on clarity, deference to content, tactile depth, and platform-appropriate ergonomics rather than superficial decoration.

## When to Use

- Designing or coding a new website, dashboard, mobile app, or desktop app with an Apple-inspired aesthetic.
- Refactoring or auditing an existing UI for better hierarchy, whitespace, typography, contrast, or polish.
- Creating design systems, CSS tokens, Figma specs, or component libraries modeled on Apple's HIG and Liquid Glass material layer.
- Translating Apple's native design principles cleanly to web (HTML/CSS/Tailwind/React), cross-platform mobile, or desktop frameworks.

## Reference Files

Read these companion references before generating tokens, styles, or complex layouts:

- `references/design-tokens.md`: Copy-paste semantic color palettes (Light and Dark mode), SF Pro / system typography scales, 8pt spacing, concentric border-radius math, spring motion curves, and Liquid Glass CSS with accessibility fallbacks.
- `references/platform-patterns.md`: Structural blueprints for adapting Apple's design language across websites, web apps, mobile apps, and desktop software.

## Core Design Principles

Ground every layout and interaction decision in Apple's foundational principles:

1. **Purpose and Focus:** Prioritize the primary user task. Remove decorative chrome, redundant labels, and competing calls to action so the core content leads.
2. **Deference and Agency:** Keep the interface unobtrusive. Let people explore freely, avoid locking them into rigid modes, and make mistakes easy to undo.
3. **Clear Visual Hierarchy:** Order content top-to-bottom and leading-to-trailing by importance. Establish hierarchy through size, weight, spacing, and color opacity rather than heavy boxes or borders.
4. **Consistency and Familiarity:** Once a control behavior, icon style, or spacing rhythm is established, apply it uniformly across every view.
5. **Inclusive by Default:** Treat accessibility (contrast, scalable type, keyboard/focus navigation, reduced motion, reduced transparency) as baseline architecture, not a post-hoc patch.
6. **Platform Intention:** Respect the host platform's ergonomics, windowing, and input methods (touch, pointer, keyboard) instead of blindly copying iOS mobile chrome onto a desktop browser.

## Step-by-Step Design Workflow

### 1. Define the Layer Architecture

Separate every screen into two distinct visual planes before writing code or specs:

- **Content Layer (Base):** Clean, solid or subtle grouped surfaces where text, media, tables, and data live. Keep this layer calm and uncluttered.
- **Functional Layer (Controls and Navigation):** Floating toolbars, tab bars, sidebars, popovers, and sheets that sit above content. Use Liquid Glass or subtle translucent materials exclusively here so controls feel distinct from content.

Extend full-bleed content (images, feeds, scrollable canvases) underneath translucent navigation bars and sidebars, using subtle scroll-edge separation rather than harsh divider lines.

### 2. Establish Typography and Hierarchy

Use a clean humanist/neo-grotesque system font stack so interfaces render crisply on every OS (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif`). Pair with a monospaced stack for code or tabular numbers (`tabular-nums` for aligned metrics, prices, and timestamps).

- **Weight discipline:** Prefer Regular (400), Medium (500), Semibold (600), and Bold (700). Avoid Ultralight, Thin, and Light weights, especially below 20px, because they lose legibility on standard displays.
- **Optical tracking:** Tighten letter-spacing slightly on large display titles (`-0.02em` to `-0.03em`) and keep body text neutral (`-0.01em` to `0em`) with comfortable line height (`1.45` to `1.5`).
- **One primary typeface:** Limit the interface to one sans-serif family (optionally paired with a serif for editorial reading or monospace for code).
- **Dynamic scaling:** Never clip text inside fixed-height containers. Allow rows, cards, and buttons to grow gracefully when font size increases.

### 3. Apply Semantic Color and Contrast

Build color around semantic roles rather than hardcoded hex values so Light Mode, Dark Mode, and High Contrast work automatically.

- **Text hierarchy:** Use four opacity/contrast tiers: Primary (main content), Secondary (subtitles, metadata), Tertiary (disabled states, hints), and Quaternary (watermarks, subtle fills).
- **Surface hierarchy:** Use Primary background for the base canvas, Secondary for grouped cards or sidebars, and Tertiary for nested elements inside cards.
- **Judicious accent color:** Pick one primary tint color (such as Apple System Blue) for interactive elements, active states, and primary CTAs. Keep chrome monochromatic when content is already colorful.
- **Accessible contrast:** Maintain at least `4.5:1` contrast for body text and `3:1` for large text and UI controls, including text placed over translucent materials. Never rely on color alone to convey status; pair with icons or labels.

### 4. Construct Layout, Spacing, and Geometry

Use an 8pt spatial rhythm (with 4pt half-steps for tight micro-alignment) and generous negative space to group related items.

- **Group with space first:** Prefer whitespace and subtle grouped surface tints over heavy 1px borders around every card. Use hairline translucent separators only when needed inside lists.
- **Concentric corner radii:** Match nested radii mathematically (`innerRadius = outerRadius - padding`) so rounded buttons inside rounded cards look optically harmonious.
- **Comfortable hit targets:** Enforce a minimum `44x44px` interactive target on touch interfaces and generous padding (`32px` to `40px` height) on desktop pointer controls.
- **Progressive disclosure:** Hide secondary actions inside context menus, disclosure groups, or inspector panels instead of crowding the primary toolbar.
- **Fluid adaptability:** Design layouts to resize smoothly across breakpoints using flexible grids and split views rather than rigid fixed-width containers.

### 5. Apply Liquid Glass and Materials Sparingly

Follow Apple's current material guidelines when adding depth:

- **Controls only:** Reserve translucent glass (`backdrop-filter: blur(...) saturate(...)` with subtle inner specular edge highlight) for navigation bars, floating tab bars, toolbars, and transient overlays. Never cover content cards or data tables in glass.
- **No stacked glass:** Avoid placing a translucent glass element directly on top of another translucent glass element. Use solid or subtly tinted fills for buttons inside a glass toolbar.
- **Legibility guardrails:** Use denser frosted ("regular") glass over busy photography or video, and dim bright media behind clear controls if contrast drops.
- **System fallbacks:** Always provide opaque solid fallbacks for `prefers-reduced-transparency: reduce`.

### 6. Refine Components, Iconography, and Motion

- **Icons:** Use clean, uniform-stroke iconography (SF Symbols style) whose stroke weight matches adjacent text weight. Do not mix text labels and icon-only buttons within the same toolbar group. Always attach accessible labels (`aria-label` or native equivalents).
- **Buttons:** Establish a clear hierarchy: one filled primary action per view, tinted/subtle secondary actions, and plain text or icon tertiary actions. Style destructive actions in semantic red and require confirmation or provide Undo.
- **Motion and feedback:** Use crisp, spring-like easing (`cubic-bezier(0.22, 1, 0.36, 1)` or native spring physics) for sheets, popovers, and state transitions. Keep durations short (`150ms` to `300ms`), interruptible, and completely disabled or cross-faded under `prefers-reduced-motion: reduce`.

## Verification Checklist

Before delivering any design spec, mockup, or UI code, verify every item:

- [ ] **Layer separation:** Navigation and controls sit cleanly above the content layer; content is not wrapped in unnecessary glass or heavy borders.
- [ ] **Typography:** System font stack used; no Thin/Light body weights; clear visual jump between title, headline, body, and caption.
- [ ] **Color and themes:** Both Light Mode and Dark Mode are defined using semantic tokens; accent color is used sparingly.
- [ ] **Geometry:** Spacing follows a consistent 4pt/8pt grid; nested corners follow concentric radius math; touch targets are at least 44x44px.
- [ ] **Accessibility:** Text contrast meets WCAG AA (`4.5:1`), focus rings are visible, icons have accessible labels, and both `prefers-reduced-motion` and `prefers-reduced-transparency` are respected.

## Gotchas

- **Overusing glassmorphism:** Applying blur and transparency to every card creates visual noise, kills contrast, and hurts GPU performance. Keep glass strictly on navigation and floating controls.
- **Copy-pasting mobile iOS onto desktop web:** Bottom tab bars and oversized mobile headers feel out of place on a 1440px desktop viewport. Switch to a clean sidebar or top navigation bar on wide screens.
- **Forgetting Dark Mode surface elevation:** In Dark Mode, Apple does not use drop shadows to show elevation. Elevated surfaces (cards, popovers, sheets) use progressively lighter dark-gray surface tints (`#000000` base -> `#1C1C1E` elevated -> `#2C2C2E` nested).
- **Hard borders everywhere:** Heavy solid borders make interfaces feel dated and cramped. Rely on spacing, surface tint shifts, and subtle translucent hairlines (`rgba(60, 60, 67, 0.18)` in light mode, `rgba(84, 84, 88, 0.45)` in dark mode).
