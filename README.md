# Quesillo Studios Website (`Cobalt Kinetic`)

Static Astro website for Quesillo Studios powered by a canonical W3C Design Tokens Community Group (DTCG) token pipeline with build-time WCAG 2.2 AA contrast enforcement and self-hosted variable typography.

## Token Pipeline

- **Canonical source**: `tokens/cobalt-kinetic.tokens.json` (W3C DTCG format)
- **Compiler & WCAG 2.2 linter**: `scripts/build-tokens.mjs` (zero runtime JS)
- **Generated Astro CSS custom properties**: `src/styles/tokens.css`
- **Generated Stitch documentation token tables**: `docs/cobalt-kinetic-tokens.md`

### Key Accessibility Decisions

- **Solid Primary CTA**: `#131022` (`onPrimary`) on `#e6ca86` (`primary`) — **11.70:1** (WCAG 2.2 SC 1.4.3 / G18).
- **High-Emphasis Accent CTA**: `#e9eced` (`onPrimaryContainer`) on `#9e2521` (`primaryContainer`) — **6.45:1** (hover `#bb2b25` — **5.07:1**, WCAG 2.2 SC 1.4.3 / G18).
- **Interactive Control Borders**: `border.interactive` (`#8f8c9a`) — **5.68:1** on `#131022`, **5.26:1** on `#1b182c`, **4.85:1** on `#221f35`, **4.33:1** on `#2b283d` (WCAG 2.2 SC 1.4.11).
- **Keyboard Focus Ring**: `2px solid #e6ca86` (`focus.ring`) — **11.70:1** on `#131022`, **8.93:1** on `#2b283d` (WCAG 2.2 SC 1.4.11, SC 2.4.7, G195).
- **Forced Colors**: Shared primitives (`Button`, `Input`, `Card`, `Link`) honor `@media (forced-colors: active)` using `ButtonText` and `Highlight`.
- **Self-Hosted Variable Fonts**: Latin-subset WOFF2 files from `@fontsource-variable/outfit` (headings) and `@fontsource-variable/inter` (body/labels) with `font-display: swap` and zero external font CDN requests.

## Commands

```bash
npm run tokens:lint   # Validate all WCAG 2.2 contrast pairs (exits non-zero on failure)
npm run tokens:build  # Validate and regenerate src/styles/tokens.css & docs/cobalt-kinetic-tokens.md
npm test              # Run automated token, contrast, and component guardrail tests
npm run build         # Compile tokens and build static Astro site into dist/
npm run dev           # Compile tokens and start local Astro dev server
```
