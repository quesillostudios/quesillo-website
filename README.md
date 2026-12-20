# Quesillo Studios Website (`Cobalt Kinetic`)

Static Astro website for Quesillo Studios powered by a canonical W3C Design Tokens Community Group (DTCG) token pipeline with build-time WCAG 2.2 AA contrast enforcement and self-hosted variable typography.

## Token Pipeline

- **Canonical source**: `tokens/cobalt-kinetic.tokens.json` (W3C DTCG format)
- **Compiler & WCAG 2.2 linter**: `scripts/build-tokens.mjs` (zero runtime JS)
- **Generated Astro CSS custom properties**: `src/styles/tokens.css`
- **Generated Stitch documentation token tables**: `docs/cobalt-kinetic-tokens.md`

### Key Accessibility Decisions

- **Solid Primary CTA**: `#001998` (`onPrimary`) on `#bcc2ff` (`primary`) — **7.72:1** (WCAG 2.2 SC 1.4.3 / G18).
- **High-Emphasis Cobalt CTA**: `#dfe0ff` (`primaryFixed`) on `#0332ff` (`primaryContainer`) — **5.59:1** (WCAG 2.2 SC 1.4.3 / G18).
- **Interactive Control Borders**: `border.interactive` (`#7c7e93`) — **4.66:1** on `#10131a`, **4.28:1** on `#191c22`, **4.09:1** on `#1d2026`, **3.60:1** on `#272a31` (WCAG 2.2 SC 1.4.11).
- **Keyboard Focus Ring**: `2px solid #bcc2ff` (`focus.ring`) — **10.88:1** on `#10131a`, **8.41:1** on `#272a31` (WCAG 2.2 SC 1.4.11, SC 2.4.7, G195).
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
