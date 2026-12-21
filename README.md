# Quesillo Studios Website

Static Astro website for Quesillo Studios powered by a canonical W3C Design Tokens Community Group (DTCG) token pipeline with build-time WCAG 2.2 AA contrast enforcement and self-hosted variable typography.

## Token Pipeline

- **Canonical source**: `tokens/quesillo-brand.tokens.json` (W3C DTCG format)
- **Compiler & WCAG 2.2 linter**: `scripts/build-tokens.mjs` (zero runtime JS)
- **Generated Astro CSS custom properties**: `src/styles/tokens.css`
- **Generated Stitch documentation token tables**: `docs/quesillo-brand-tokens.md`

### Key Accessibility Decisions

- **Solid Primary CTA**: `#131022` (`onPrimary`) on `#ede0af` (`primary`) — **14.12:1** (hover `#f6edd0` — **15.95:1**, WCAG 2.2 SC 1.4.3 / G18).
- **High-Emphasis Accent CTA**: `#e9eced` (`onPrimaryContainer`) on `#733a34` (`primaryContainer`) — **7.42:1** (hover `#8c4740` — **5.72:1**, WCAG 2.2 SC 1.4.3 / G18).
- **Interactive Control Borders**: `border.interactive` (`#8a8594`) — **5.21:1** on `#131022`, **4.39:1** on `#232038`, **3.89:1** on `#2d2942`, **3.31:1** on `#38344e` (WCAG 2.2 SC 1.4.11).
- **Keyboard Focus Ring**: `2px solid #76bad7` (`focus.ring`) — **8.69:1** on `#131022`, **7.32:1** on `#232038`, **6.48:1** on `#2d2942` (WCAG 2.2 SC 1.4.11, SC 2.4.7, G195).
- **Forced Colors**: Shared primitives (`Button`, `Input`, `Card`, `Link`) honor `@media (forced-colors: active)` using `ButtonText` and `Highlight`.
- **Self-Hosted Variable Fonts**: Latin-subset WOFF2 files from `@fontsource-variable/outfit` (headings) and `@fontsource-variable/inter` (body/labels) with `font-display: swap` and zero external font CDN requests.

## Commands

```bash
npm run tokens:lint   # Validate all WCAG 2.2 contrast pairs (exits non-zero on failure)
npm run tokens:build  # Validate and regenerate src/styles/tokens.css & docs/quesillo-brand-tokens.md
npm test              # Run automated token, contrast, and component guardrail tests
npm run build         # Compile tokens and build static Astro site into dist/
npm run dev           # Compile tokens and start local Astro dev server
```
