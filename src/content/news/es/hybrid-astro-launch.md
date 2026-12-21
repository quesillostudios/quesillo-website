---
locale: es
translationKey: hybrid-astro-launch
slugKey: hybrid-astro-launch
title: Lanzamiento del Nuevo Sitio Web Híbrido de Quesillo Studios
excerpt: Cómo reemplazamos scripts bloqueantes por páginas Astro prerrenderizadas, islas Preact selectivas y endpoints de prensa en el borde.
publishedAt: 2026-12-15
author: Ingeniería de Quesillo Studios
category: studio
coverImage: ../../../assets/images/news-hybrid-web.png
coverAlt: Gráfico que ilustra la arquitectura web híbrida en el borde de Quesillo Studios en azul cielo y crema caramelo
---

Hoy lanzamos la plataforma web oficial de Quesillo Studios en **quesillostudios.com**.

## ¿Por qué una arquitectura híbrida en el borde?

Páginas anteriores dependían de scripts de terceros bloqueantes y archivos multimedia sin optimizar. Para nuestro sitio oficial queríamos carga instantánea en móviles junto con filtrado interactivo de catálogo y un formulario de prensa confiable.

- **Prerrenderizado por defecto**: Las páginas de inicio, detalle de juegos y noticias se compilan en HTML estático con cero bytes de runtime de Preact.
- **Islas diferidas selectivas**: Solo el filtro de catálogo, el formulario de prensa y el selector de idioma interactivo se hidratan, únicamente al ser visibles (`client:visible`) o en inactividad (`client:idle`).
- **Endpoint de prensa en el borde**: Periodistas pueden solicitar claves de reseña y entrevistas con validación en servidor, protección antispam y límite de tasa sin un backend monolítico.
