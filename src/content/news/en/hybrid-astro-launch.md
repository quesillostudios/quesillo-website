---
locale: en
translationKey: hybrid-astro-launch
slugKey: hybrid-astro-launch
title: Launching the New Quesillo Studios Hybrid Edge Website
excerpt: How we replaced legacy render-blocking scripts with pre-rendered Astro pages, selective Preact islands, and edge press endpoints.
publishedAt: 2026-12-15
author: Quesillo Studios Engineering
category: studio
coverImage: ../../../assets/images/news-hybrid-web.png
coverAlt: Graphic illustrating Quesillo Studios hybrid edge web architecture in sky-cyan and caramel-cream on deep blue
---

Today we are launching the official Quesillo Studios web platform at **quesillostudios.com**.

## Why a Hybrid Edge Architecture?

Earlier project pages relied on heavy render-blocking third-party scripts and unoptimized hero media. For our studio home, we wanted pages that load instantaneously on mobile connections while still offering interactive catalog filtering and reliable press inquiry routing.

- **Pre-rendered by default**: Marketing, game detail, and news pages compile to static HTML with zero Preact runtime bytes.
- **Selective deferred islands**: Only the catalog filter, press inquiry form, and interactive language switcher hydrate — and only when visible (`client:visible`) or idle (`client:idle`).
- **Edge press endpoint**: Journalists can request review keys and interviews directly with server-side validation, spam protection, and rate limiting — no monolithic backend required.
