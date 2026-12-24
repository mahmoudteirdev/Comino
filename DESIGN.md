---
version: alpha
name: Camino Organic
description: Warm editorial volunteer & group travel design system pairing parchment grounds, terracotta and sage accents, Caprasimo display headings, and Figtree body typography.
colors:
  bg: "#f5ead8"
  surface: "#ebddc5"
  text: "#201e1d"
  accent: "#c67139"
  accent-2: "#7a8a5e"
  neutral-100: "#f9f4ed"
  neutral-200: "#eee7db"
  neutral-300: "#dcd3c4"
  neutral-400: "#c0b6a5"
  neutral-500: "#a19786"
  neutral-600: "#82796a"
  neutral-700: "#645c50"
  neutral-800: "#474238"
  neutral-900: "#2e2b25"
  accent-100: "#fff2eb"
  accent-200: "#ffe1d0"
  accent-300: "#ffc6a5"
  accent-500: "#d67f48"
  accent-600: "#b2622d"
  accent-700: "#8c491a"
  accent-800: "#643312"
  accent-2-100: "#f0fae1"
  accent-2-200: "#e1eecc"
  accent-2-300: "#ccdbb2"
  accent-2-700: "#56633f"
  accent-2-800: "#3d472b"
  danger-500: "oklch(0.6 0.2 25)"
  danger-600: "oklch(0.55 0.2 25)"
  danger-700: "oklch(0.48 0.2 25)"
typography:
  heading:
    fontFamily: Caprasimo
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: -0.015em
  body:
    fontFamily: Figtree
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  h1:
    fontFamily: Caprasimo
    fontSize: 40px
    fontWeight: 400
    lineHeight: 1.12
  h2:
    fontFamily: Caprasimo
    fontSize: 28px
    fontWeight: 400
    lineHeight: 1.12
rounded:
  sm: 10px
  md: 12px
  lg: 16px
spacing:
  space-1: 4.4px
  space-2: 8.8px
  space-3: 13.2px
  space-4: 17.6px
  space-6: 26.4px
  space-8: 35.2px
---

## Overview

Camino uses the **Organic** design language for a volunteer and small-group travel platform: sunlit cream grounds, tactile clay and sage highlights, and friendly display serif headings across public discovery, collaborative trip planning, and organizer consoles.

## Colors

- Use `{colors.bg}` as a flat page canvas (no gradients or glows), and `{colors.surface}` for cards and form inputs.
- Reserve `{colors.accent}` (`terracotta`) for primary CTAs, active tabs, and interactive highlights; keep `{colors.accent-2}` (`sage`) for volunteer status tags, group readiness, and verification badges.
- Muted text is `{colors.neutral-700}`; accent text is `{colors.accent-700}`, sage text `{colors.accent-2-700}`. White text only sits on `--color-accent-fill` or `{colors.accent-2-700}`, never on the lighter base accents.
- Reserve `{colors.danger-500}`..`{colors.danger-700}` strictly for SOS alerts, irreversible destructive console controls, and validation errors.

## Typography

- One scale: `12 / 14 / 16 / 20 / 28 / 40 / 60px`.
- **Caprasimo** is for text at `20px` and up; anything smaller, buttons included, is Figtree `600`.
- Headings (`h1`–`h6`) use **Caprasimo** at regular weight (`400`) with tight negative tracking (`-0.015em`) and `text-wrap: balance`.
- Body text, metadata, forms, tables, and navigation links use **Figtree** at `16px` base (`14px` in inputs/tables) with `tabular-nums` on statistics, prices, and countdowns.

## Layout

- Centered reading and catalog containers max out around `1120px` with responsive multi-column grids (`minmax(0, 1fr)` to prevent horizontal overflow) and a sticky mobile bottom tabbar below `760px`.
- Lists are hairline-separated rows (`.rows`), and statistics are one strip (`.figures`). Keep `.card` for a form, a choice, or the single panel that carries the page action; never nest cards.
- Trip and atlas items are a photo with text directly on the page.
- Media frames keep consistent `16:10` or `4:3` cropped media frames (`object-fit: cover`) and push item footers to the bottom edge via flex column spacing (`margin-top: auto`).

## Elevation & Depth

- Elevation relies on warm ink-tinted shadows anchored in `{colors.neutral-900}` (`--shadow-sm`, `--shadow-md`, `--shadow-lg`) over `--color-surface` cards rather than heavy drop borders.

## Shapes

- Buttons and inputs use `rounded.sm`, tags `6px`, and containers the `organic` corner profile (`rounded.md` / `rounded.lg`). Full pills are for filter chips and avatars only.

## Do's and Don'ts

- Do pull every color, font, spacing step, radius, and shadow from the CSS custom properties defined in `src/styles/organic.css` and `src/styles/shell.css`.
- Don't override `a.btn-primary` text contrast with generic anchor hover rules (`a:not(.btn):hover`).
- Don't add eyebrow labels, badge pills above headings, decorative icons beside list items, or a description that repeats its heading.
- Don't place raw hex literals when an Organic tonal ramp token exists.
- Don't animate layout properties (`width`, `height`, `top`, `left`); stick to compositor `transform` and `opacity` transitions under `200ms` with `prefers-reduced-motion` support.
