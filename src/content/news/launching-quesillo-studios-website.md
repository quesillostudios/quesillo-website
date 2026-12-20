---
title: Launching the New Quesillo Studios Static Website & Editorial Workflow
summary: We have launched a blazing-fast static Astro site backed by an isolated Git-based CMS so our team can publish devlogs, game pages, and press kit updates effortlessly.
seoDescription: Quesillo Studios launches its new static Astro website with AVIF/WebP image optimization and an isolated Git-backed CMS for fast devlog publishing.
publishDate: 2026-12-18
author: Quesillo Studios Team
category: announcement
tags:
  - studio
  - web-performance
  - open-source
coverImage: ../../assets/images/news-website-launch.png
coverImageAlt: Illustration of a clean website layout in warm charcoal and amber tones announcing the new Quesillo Studios static Astro site.
draft: false
---

We are excited to unveil the official home of **Quesillo Studios** at `quesillostudios.com`.

### Why Static Astro + Git-Backed CMS?

Earlier studio web pages relied on heavy third-party scripts and unoptimized media. For our main studio site, we wanted an architecture that respects every player's bandwidth while making publishing easy for non-technical teammates:

1. **100% Static Public Pages**: Every public route ships pure semantic HTML and CSS with zero runtime database queries and zero CMS JavaScript on visitor pages.
2. **Automatic AVIF & WebP Optimization**: Every screenshot and banner committed to the repository is compiled at build time into responsive AVIF and WebP variants with explicit dimensions to eliminate layout shift.
3. **Structured Editorial Workflow**: Team members can draft devlogs, update game release statuses, and refresh press kit assets from our isolated `/admin/` editor. Every draft opens a GitHub Pull Request that runs automated schema validation and Lighthouse CI checks before going live.

Stay tuned for upcoming devlogs on **Punchball Street**, **Quesillo Quest**, and **Corozo Toolkit**!
