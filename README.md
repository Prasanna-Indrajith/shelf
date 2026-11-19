# Shelf — Self-Hosted URL Store

An ultra-light, self-hosted, Apple Human Interface Guidelines (HIG)-inspired Websites Collection & URL Store built with **SvelteKit 2 (Svelte 5 Runes)**, **Tailwind CSS v4**, and **PocketBase**.

## Features

- **Apple HIG Design System:** Light & Dark Mode with semantic elevation (lighter dark grays in Dark Mode, no heavy shadows), Liquid Glass strictly on functional controls (toolbar, toast capsule, command palette), concentric corner radii, and `prefers-reduced-motion` / `prefers-reduced-transparency` accessibility fallbacks.
- **Automatic Server-Side Metadata Scraping:** Pasting a URL in the Add Website modal calls `/api/scrape` (SSRF-protected, `cheerio`-powered) to auto-fill Title, Description, and Favicon.
- **Instant Navigation & Search:** 2-column collapsible Split View, Grid & Inset Grouped List views, tag filter pills, sorting, and `⌘K` / `Ctrl+K` Command Palette.
- **Persistent SQLite Storage:** Backed by PocketBase with automatic schema migrations (`pb_migrations/`), optimistic UI updates, 5-second undoable deletion, and JSON Export/Import.

## Quick Start (Podman / Docker Compose)

```bash
podman-compose up -d --build
# or
docker compose up -d --build
```

- **Shelf Web App:** http://localhost:3000
- **PocketBase Admin / API:** http://localhost:8090/_/

## Local Development

```bash
npm install
npm run dev
```

Make sure PocketBase is running on `http://127.0.0.1:8090` (or set `PUBLIC_PB_URL` in `.env`).
