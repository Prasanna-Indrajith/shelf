# Platform-Specific Apple HIG Patterns

Adapt the shared Apple design language to the ergonomics, viewport, and input model of each target platform.

## 1. Marketing and Editorial Websites

- **Hero Clarity:** Lead with a single high-contrast headline (48px to 72px, tight tracking `-0.03em`), one concise subheadline, and at most two actions (one filled pill CTA, one text link with chevron).
- **Generous Vertical Rhythm:** Separate sections with `80px` to `120px` of breathing room. Alternate between pure white (`#ffffff`) and soft neutral (`#f5f5f7`) bands in Light Mode (and `#000000` / `#161617` in Dark Mode).
- **Sticky Translucent Navbar:** Compact `48px` to `56px` height, centered or cleanly distributed links, subtle frosted backdrop blur (`--glass-bg` + `--glass-blur`), and a hairline bottom separator.
- **Bento Grids:** Showcase product features using clean rounded cards (`24px` to `28px` radius), minimal copy, and crisp product imagery bleeding to the card edges.

## 2. Web Applications and Dashboards

- **Navigation Split View:** Use a collapsible left sidebar (`240px` to `260px` wide) with grouped navigation items, subtle active pill fills (`--fill-secondary` or tinted accent), and a clean top toolbar (`52px` to `60px`) for search and contextual actions.
- **Content Hierarchy:** Keep the main workspace on `--bg-primary` or `--bg-grouped-primary`. Place data cards, forms, and settings in grouped containers with consistent `16px` to `20px` padding.
- **Tables and Lists:** Avoid heavy vertical gridlines. Use generous row height (`44px` minimum), subtle horizontal inset hairlines, right-aligned tabular numbers (`font-variant-numeric: tabular-nums`), and hover reveals for secondary row actions.
- **Modals and Sheets:** Present focused tasks in centered sheets with generous corner radii (`20px` to `24px`), soft scrim backdrops (`rgba(0,0,0,0.32)`), clear header titles, and Cancel/Primary buttons placed predictably.

## 3. Mobile Applications (iOS / Android / Mobile Web)

- **Reachability and Safe Areas:** Respect top status bar and bottom home-indicator safe areas. Place primary navigation in a floating bottom tab bar (3 to 5 destinations max) that stays within thumb reach and recedes on scroll when viewing immersive content.
- **Large Collapsing Titles:** Start top-level screens with a bold Large Title (`34px`) that smoothly transitions into a compact centered `17px` Semibold navigation bar title upon scrolling.
- **Inset Grouped Lists:** Group settings and detail rows into rounded inset cards (`12px` to `16px` radius) with `16px` horizontal screen margins and `44px` minimum row height.
- **Sheets and Gestures:** Use bottom half-sheets (inset slightly with generous top corner radii) for quick actions and filters; transition smoothly to full-height opaque sheets when expanded. Support swipe-to-dismiss and intuitive back gestures.

## 4. Desktop Applications (macOS / Linux / Windows / Electron / Qt)

- **Multi-Column Architecture:** Use a 2-column (Sidebar + Content) or 3-column (Sidebar + List + Detail/Inspector) layout that resizes fluidly down to a sensible minimum window size.
- **Unified Toolbar:** Combine window controls, view switchers (segmented controls), search, and primary actions into a single calm top toolbar (`48px` to `52px`) rather than stacking multiple rows of buttons.
- **Information Density:** Desktop users sit closer to larger displays with precise pointer input. Step default body text down to `13px` to `15px` and tighten row heights to `32px` to `36px` while preserving clear alignment and padding.
- **Keyboard-First Polish:** Support standard shortcuts (`Cmd/Ctrl+K` for command/search, `Esc` to dismiss, arrow keys for list navigation), visible focus rings, and right-click context menus with clear icons and shortcut hints.
