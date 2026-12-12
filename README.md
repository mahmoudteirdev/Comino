# Camino

A volunteer & group travel app: find a small group trip, get approved by the
organiser, plan the route together, and see the impact afterwards.

This is a Next.js implementation of the 33-screen interactive prototype in
[`design/Social/Social Travel.dc.html`](design/Social/Social%20Travel.dc.html),
authored in Claude Design.

```bash
npm run dev
```

Then open http://localhost:3000. There is a **Play demo** button in the corner
that walks the app screen by screen.

## How the port maps to the prototype

The prototype is a single `DCLogic` component: one `state` object, one big
`renderVals()` view model, and `<sc-if>` blocks switching the whole UI off a
`state.screen` string. Three things changed in the port, and nothing else did.

| Prototype | Here |
| --- | --- |
| `state.screen` switches the view | Real App Router routes — see [`src/lib/routes.ts`](src/lib/routes.ts) |
| `renderVals()` returns 293 bindings | Each screen derives what it needs from the store |
| One `setState` tree | Context + reducer in [`src/lib/state/store.tsx`](src/lib/state/store.tsx) |

Handler bodies, mock data, and copy are carried over unchanged. Where a
prototype handler set `screen`, the port applies the same state change and then
navigates.

## Layout

```
src/
  app/          one directory per screen: page.tsx + <Name>Screen.tsx + CSS module
  components/   shell chrome (nav, tab bar, toast, tour), trip cards, map, UI atoms
  data/         the prototype's 54 data constants, typed — generated, do not hand-edit
  lib/
    atlas.ts    ATLAS_MORE merged into the country/city/place tables
    routes.ts   every screen's URL
    state/      store, actions, initial state, types
  styles/
    organic.css the design system, ported verbatim
    shell.css   app-shell styles from the prototype's <head>
```

### The data layer is generated

`src/data/*.ts` was produced by evaluating the prototype's class and serialising
its constants, so the data is identical to the source rather than
hand-transcribed. If the design changes, re-extract rather than editing those
files by hand — they carry a header saying so.

### Styling: the Organic design system, no Tailwind

[`src/styles/organic.css`](src/styles/organic.css) is the design system copied
verbatim from the Claude Design project — the token sheet (`--color-*`,
`--font-*`, `--space-*`, `--radius-*`, `--shadow-*`) plus its component layer
(`.btn`, `.card`, `.tag`, `.seg`, `.input`, `.nav`, `.table`, `.dialog`).

Build with those classes and tokens; per-screen layout goes in a CSS module
beside the component. Don't hard-code a hex, a font, or a px value the tokens
already carry. Tailwind is deliberately absent: the system is already a complete
plain-CSS layer and its own guide asks consumers to use these classes rather
than a parallel set.

The one deliberate exception to the palette is an alarm red
(`oklch(.55 .2 25)`) on the SOS screen and destructive console actions, which
the prototype specified outside the Organic ramps.

## Notes on the screens

- **Maps** (group route, search results, explore) use Leaflet, loaded through
  `next/dynamic` with `ssr: false` because Leaflet touches `window` on import.
- **Persistence** lives entirely in Postgres now. Every screen reads through the
  server-only DAL and writes through authorized Server Actions; nothing is
  mirrored to `localStorage`. The client store keeps only ephemeral in-session UI
  state (open tab, draft filters, the tour position, a toast).
- **Sign-in is real.** Login authenticates through Auth.js v5 (credentials +
  bcrypt against `users.password_hash`, JWT sessions) and the DAL gates every
  read by role. **Sign-up and the booking card fields are still front-end only** —
  they submit nothing and store nothing. Before wiring payments, hand the card
  fields to a hosted element (Stripe Elements or equivalent) so card data never
  reaches this origin.

## Checks

```bash
npx tsc --noEmit && npx eslint src --max-warnings=0 && npx next build
```
