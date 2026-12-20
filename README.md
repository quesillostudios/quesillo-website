# Quesillo Studios Website (`quesillostudios.com`)

Official static website for **Quesillo Studios** — *Learn, teach, and produce videogames.*

Built with **Astro 5**, **Astro Content Collections**, **Sharp** build-time AVIF/WebP image optimization, and an isolated **Decap CMS** Git-backed headless CMS at `/admin/`.

## Architecture Highlights

- **100% Static Public Output**: Home (`/`), Games Catalog (`/games/`), Individual Game Pages (`/games/[slug]/`), News & Devlogs (`/news/`, `/news/[slug]/`), and Press Kit (`/press-kit/`) compile to pure semantic HTML & CSS with **0 KB** of client JavaScript and zero runtime database queries.
- **Isolated Git-Backed CMS (`/admin/`)**: Decap CMS loads strictly inside `public/admin/index.html` and never leaks onto public routes. Configured with `publish_mode: editorial_workflow` so every content edit opens a GitHub Pull Request that runs automated schema validation, production build, and Lighthouse CI before merging.
- **Strict Content Schemas**: Shared Zod schemas in `src/lib/schemas.ts` validate `games`, `news`, and `press` collections and reject missing accessibility (`alt` text), release status, or SEO descriptions before deployment.
- **Optimized Media Pipeline**: Images in `src/assets/images/` are compiled at build time into responsive AVIF and WebP `<picture>` elements with explicit dimensions (`width`/`height`) and `srcset`.
- **SEO & WCAG 2.2 AA**: Canonical URLs, Open Graph & Twitter Cards, XML sitemap (excluding `/admin/`), `robots.txt`, JSON-LD structured data, skip links, semantic landmarks, and AA+ contrast ratios.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Astro dev server at `http://localhost:4321` |
| `npm run check` | Run Astro TypeScript & Content Collection schema validation |
| `npm run test` | Run Vitest schema validation & CMS config parity tests |
| `npm run build` | Build static site into `./dist` with AVIF/WebP image optimization |
| `npm run validate:build` | Audit `./dist` for SEO, AVIF/WebP, zero CMS leakage, and JS budget |
| `npm run lhci:mobile` | Run Lighthouse CI mobile audit against `./dist` |
| `npm run lhci:desktop` | Run Lighthouse CI desktop audit against `./dist` |

## CMS & OAuth Configuration

See [`docs/cms-oauth-setup.md`](docs/cms-oauth-setup.md) and [`.env.example`](.env.example) for configuring GitHub OAuth secrets outside of Git.
