# Apple HIG Design Tokens Reference

Use these cross-platform tokens as the baseline for CSS, Tailwind, design specs, or native theme files.

## Semantic Color Tokens (CSS Custom Properties)

```css
:root {
  /* Backgrounds (Light Mode) */
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f7;
  --bg-tertiary: #ffffff;
  --bg-grouped-primary: #f2f2f7;
  --bg-grouped-secondary: #ffffff;

  /* Labels / Text Hierarchy */
  --label-primary: #1d1d1f;
  --label-secondary: rgba(60, 60, 67, 0.72);
  --label-tertiary: rgba(60, 60, 67, 0.42);
  --label-quaternary: rgba(60, 60, 67, 0.18);

  /* Separators & Fills */
  --separator: rgba(60, 60, 67, 0.18);
  --fill-primary: rgba(120, 120, 128, 0.16);
  --fill-secondary: rgba(120, 120, 128, 0.12);
  --fill-tertiary: rgba(118, 118, 128, 0.08);

  /* System Semantic Colors */
  --accent: #007aff;
  --accent-hover: #0066d6;
  --green: #34c759;
  --orange: #ff9500;
  --red: #ff3b30;
  --yellow: #ffcc00;
  --teal: #30b0c7;
  --indigo: #5856d6;

  /* Liquid Glass Material (Controls & Navigation Only) */
  --glass-bg: rgba(255, 255, 255, 0.72);
  --glass-border: rgba(255, 255, 255, 0.6);
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
  --glass-blur: blur(24px) saturate(180%);
}

@media (prefers-color-scheme: dark) {
  :root {
    /* Backgrounds (Dark Mode: elevation via lighter grays, not shadows) */
    --bg-primary: #000000;
    --bg-secondary: #1c1c1e;
    --bg-tertiary: #2c2c2e;
    --bg-grouped-primary: #000000;
    --bg-grouped-secondary: #1c1c1e;

    /* Labels / Text Hierarchy */
    --label-primary: #f5f5f7;
    --label-secondary: rgba(235, 235, 245, 0.65);
    --label-tertiary: rgba(235, 235, 245, 0.35);
    --label-quaternary: rgba(235, 235, 245, 0.18);

    /* Separators & Fills */
    --separator: rgba(84, 84, 88, 0.55);
    --fill-primary: rgba(120, 120, 128, 0.32);
    --fill-secondary: rgba(120, 120, 128, 0.24);
    --fill-tertiary: rgba(118, 118, 128, 0.18);

    /* System Semantic Colors (Dark Mode Adjusted) */
    --accent: #0a84ff;
    --accent-hover: #409cff;
    --green: #30d158;
    --orange: #ff9f0a;
    --red: #ff453a;
    --yellow: #ffd60a;
    --teal: #40c8e0;
    --indigo: #5e5ce6;

    /* Liquid Glass Material (Dark Mode) */
    --glass-bg: rgba(28, 28, 30, 0.72);
    --glass-border: rgba(255, 255, 255, 0.14);
    --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.12);
    --glass-blur: blur(24px) saturate(180%);
  }
}

/* Accessibility Fallback for Reduced Transparency */
@media (prefers-reduced-transparency: reduce) {
  :root {
    --glass-bg: var(--bg-secondary);
    --glass-blur: none;
    --glass-border: var(--separator);
  }
}
```

## Typography Scale

Use the native system stack so typography matches Apple platforms while degrading cleanly on Windows and Linux:

```css
--font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif;
--font-serif: "New York", Georgia, "Times New Roman", serif;
--font-mono: "SF Mono", ui-monospace, Menlo, Consolas, monospace;
```

| Role | Size | Weight | Line Height | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Large Title | 34px | 700 (Bold) | 1.2 | -0.025em | Primary page header, hero title |
| Title 1 | 28px | 700 (Bold) | 1.22 | -0.02em | Major section heading |
| Title 2 | 22px | 700 (Bold) | 1.27 | -0.015em | Card group header, modal title |
| Title 3 | 20px | 600 (Semibold) | 1.25 | -0.01em | Sub-section heading |
| Headline | 17px | 600 (Semibold) | 1.3 | -0.01em | List title, emphasized row label |
| Body | 17px | 400 (Regular) | 1.47 | -0.01em | Primary reading copy (15px-16px on dense desktop apps) |
| Callout | 16px | 400 (Regular) | 1.35 | -0.008em | Secondary body, descriptions |
| Subhead | 15px | 400 (Regular) | 1.35 | -0.005em | Metadata, table headers |
| Footnote | 13px | 400 (Regular) | 1.38 | 0em | Helper text, timestamps |
| Caption | 12px | 500 (Medium) | 1.33 | 0.01em | Badges, compact labels |

## Spacing and Concentric Radii

- **Base Grid:** `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px`, `64px`.
- **Card Padding:** `16px` (compact/mobile) to `24px` (desktop/web).
- **Section Gaps:** `24px` to `32px` inside apps; `64px` to `96px` on marketing websites.
- **Concentric Radius Formula:** `innerRadius = outerRadius - padding` (minimum `6px`).
  - Example: A modal with `border-radius: 24px` and `12px` inner padding uses `border-radius: 12px` on nested cards or primary buttons.
- **Pill Controls:** Use `border-radius: 9999px` for floating Liquid Glass toolbars, segmented pills, and primary CTA capsules.

## Motion and Focus

```css
--ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
--ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
--duration-fast: 150ms;
--duration-base: 250ms;
--duration-sheet: 350ms;

/* Accessible Focus Ring */
:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--accent) 45%, transparent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```
