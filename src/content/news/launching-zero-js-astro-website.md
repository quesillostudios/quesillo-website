---
title: "Launching Our Zero-JS Static Astro Website"
description: "How Quesillo Studios rebuilt quesillostudios.com on Astro 5 with typed Content Collections, AVIF/WebP image optimization, and strict Core Web Vitals budgets."
pubDate: 2026-12-20
author: "Quesillo Studios"
category: "Engineering"
tags:
  - "Astro"
  - "Performance"
  - "Accessibility"
  - "Static Site"
heroImage: "../../assets/images/news-astro-launch.png"
heroAlt: "Zero-JS Astro architecture graphic featuring modular geometric blocks"
relatedGame: "punchball-street"
---

## Why We Replaced Legacy Render-Blocking Scripts

Our earlier promotional pages relied on synchronous third-party CDN scripts—including jQuery, Semantic UI, and GSAP—paired with autoplay hero videos and unoptimized image assets. That stack delayed first paint on mobile devices and made updating game pages harder than it needed to be.

For the official **Quesillo Studios** site, we chose a strict static-first architecture powered by **Astro 5**:

1. **Zero Default Client JavaScript**: Every core route—Home, Games, Game Detail, News, and Press Kit—ships pure semantic HTML and inlined CSS with zero runtime JS overhead.
2. **Typed Content Collections**: Games, devlogs, and press kit facts are validated at build time with strict Zod schemas. Adding a new devlog or game update is a single Markdown pull request.
3. **Responsive AVIF & WebP Media**: Local artwork is compiled into responsive `<picture>` elements with explicit `width` and `height` dimensions to eliminate Cumulative Layout Shift.
4. **Build-Time Accessibility & Performance Budgets**: Every pull request runs WCAG 2.2 AA contrast linting, TypeScript checks via `astro check`, and automated Lighthouse CI budgets.

### What Comes Next

With this foundation live, publishing playtest announcements for *Punchball Street*, milestone notes for *QuesilloQuest*, and releases for *Corozo Toolkit* takes minutes—and players on any connection get an instant, accessible experience.
