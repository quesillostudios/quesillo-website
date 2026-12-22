export type Locale = 'es' | 'en';

export const DEFAULT_LOCALE: Locale = 'es';
export const LOCALES: readonly Locale[] = ['es', 'en'] as const;

export interface FactItem {
  label: string;
  value: string;
  detail: string;
}

export interface Translation {
  meta: {
    title: string;
    description: string;
    gamesTitle: string;
    gamesDescription: string;
    newsTitle: string;
    newsDescription: string;
    pressKitTitle: string;
    pressKitDescription: string;
  };
  skipNav: {
    navLabel: string;
    linkLabel: string;
  };
  nav: {
    ariaLabel: string;
    brandName: string;
    games: string;
    news: string;
    pressKit: string;
    contact: string;
    languageSwitcher: {
      label: string;
      targetLocale: Locale;
    };
  };
  hero: {
    eyebrow: string;
    title: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
    tertiaryCta: string;
    spotlightBadge: string;
    spotlightCta: string;
  };
  catalog: {
    kicker: string;
    heading: string;
    viewAllPrefix: string;
    viewAllSuffix: string;
    pageKicker: string;
    pageHeading: string;
    pageLead: string;
    backToHome: string;
  };
  gameDetail: {
    backToCatalog: string;
    yearLabel: string;
    statusLabel: string;
    platformsLabel: string;
    highlightsHeading: string;
    overviewHeading: string;
    linksHeading: string;
    pressKitCta: string;
    moreGamesHeading: string;
    viewAllGames: string;
  };
  news: {
    kicker: string;
    heading: string;
    viewAll: string;
    pageKicker: string;
    pageHeading: string;
    pageLead: string;
    readUpdate: string;
    relatedGameCta: string;
    backToHome: string;
  };
  pressKit: {
    kicker: string;
    heading: string;
    lead: string;
    factsKicker: string;
    factsHeading: string;
    facts: FactItem[];
    boilerplateKicker: string;
    boilerplateHeading: string;
    shortBioTitle: string;
    shortBio: string;
    mediumBioTitle: string;
    mediumBio: string;
    assetsKicker: string;
    assetsHeading: string;
    assetsLead: string;
    brandMarkTitle: string;
    brandMarkDescription: string;
    downloadSvgCta: string;
    ogCardTitle: string;
    ogCardDescription: string;
    downloadOgCta: string;
    projectsKicker: string;
    projectsHeading: string;
    contactKicker: string;
    contactHeading: string;
    contactLead: string;
    pressMailtoSubject: string;
    pressEmailCta: string;
    githubCta: string;
  };
  contact: {
    kicker: string;
    heading: string;
    lead: string;
    pressKitLink: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailHelperText: string;
    requiredText: string;
    notice: string;
    mailtoSubject: string;
    emailCta: string;
    resetCta: string;
    submitDisabledCta: string;
  };
  footer: {
    summary: string;
    linksAriaLabel: string;
    games: string;
    news: string;
    pressKit: string;
    github: string;
    backToTop: string;
  };
}

export const translations: Record<Locale, Translation> = {
  es: {
    meta: {
      title: 'Quesillo Studios — Estudio Independiente de Videojuegos',
      description:
        'Quesillo Studios crea videojuegos táctiles, sandboxes creativos y herramientas abiertas de modding para jugadores y creadores.',
      gamesTitle: 'Catálogo de Juegos y Proyectos — Quesillo Studios',
      gamesDescription:
        'Explora los seis videojuegos, prototipos y herramientas abiertas de Quesillo Studios, incluyendo Punchball Street, Quesillo Quest y Corozo Toolkit.',
      newsTitle: 'Noticias y Diarios de Desarrollo — Quesillo Studios',
      newsDescription:
        'Actualizaciones del estudio, diarios de desarrollo y lanzamientos de herramientas abiertas de Quesillo Studios.',
      pressKitTitle: 'Kit de Prensa — Quesillo Studios',
      pressKitDescription:
        'Hoja de datos, biografía del estudio, recursos visuales aprobados y contacto de prensa de Quesillo Studios.',
    },
    skipNav: {
      navLabel: 'Enlaces de salto',
      linkLabel: 'Saltar al contenido principal',
    },
    nav: {
      ariaLabel: 'Navegación principal',
      brandName: 'Quesillo Studios',
      games: 'Juegos',
      news: 'Noticias',
      pressKit: 'Kit de prensa',
      contact: 'Contacto',
      languageSwitcher: {
        label: 'English',
        targetLocale: 'en',
      },
    },
    hero: {
      eyebrow: 'Quesillo Studios · Estudio Independiente de Videojuegos',
      title: 'Mundos juguetones creados para jugadores curiosos.',
      lead: 'Creamos videojuegos táctiles, sandboxes creativos y herramientas abiertas de modding para jugadores y creadores.',
      primaryCta: 'Explorar juegos',
      secondaryCta: 'Kit de prensa',
      tertiaryCta: 'Noticias del estudio',
      spotlightBadge: 'Proyecto destacado',
      spotlightCta: 'Ver detalles del juego',
    },
    catalog: {
      kicker: 'Catálogo del estudio',
      heading: 'Juegos reales y herramientas de Quesillo Studios.',
      viewAllPrefix: 'Ver los',
      viewAllSuffix: 'proyectos',
      pageKicker: 'Catálogo completo',
      pageHeading: 'Todos los juegos y herramientas abiertas de Quesillo Studios.',
      pageLead:
        'Explora nuestros proyectos públicos: desde deportes arcade y aventuras 3D en Unity hasta herramientas abiertas para creadores y entregas de game jams.',
      backToHome: 'Volver al inicio',
    },
    gameDetail: {
      backToCatalog: 'Volver al catálogo de juegos',
      yearLabel: 'Año',
      statusLabel: 'Estado',
      platformsLabel: 'Plataformas',
      highlightsHeading: 'Aspectos destacados',
      overviewHeading: 'Acerca del proyecto',
      linksHeading: 'Enlaces del proyecto',
      pressKitCta: 'Kit de prensa',
      moreGamesHeading: 'Más proyectos del estudio',
      viewAllGames: 'Ver catálogo completo',
    },
    news: {
      kicker: 'Noticias del estudio',
      heading: 'Diarios de desarrollo y novedades.',
      viewAll: 'Todas las noticias',
      pageKicker: 'Archivo de noticias',
      pageHeading: 'Diarios de desarrollo y actualizaciones de Quesillo Studios.',
      pageLead:
        'Notas técnicas, hitos de nuestros juegos y reflexiones sobre herramientas abiertas publicadas directamente por el equipo.',
      readUpdate: 'Leer actualización',
      relatedGameCta: 'Ver página del juego',
      backToHome: 'Volver al inicio',
    },
    pressKit: {
      kicker: 'Prensa y medios',
      heading: 'Kit de prensa de Quesillo Studios.',
      lead: 'Datos verificados del estudio, resúmenes listos para cobertura, recursos visuales aprobados y contacto directo para periodistas y creadores.',
      factsKicker: 'Hoja de datos',
      factsHeading: 'Datos rápidos del estudio.',
      facts: [
        {
          label: 'Proyectos públicos',
          value: '6',
          detail: 'Videojuegos, prototipos de taller y herramientas abiertas en GitHub.',
        },
        {
          label: 'Activo desde',
          value: '2021',
          detail: 'Desde nuestra entrega en Global Game Jam 2021 hasta lanzamientos web.',
        },
        {
          label: 'Enfoque creativo',
          value: 'Arcade y 3D',
          detail: 'Juegos táctiles, dioramas en Unity y herramientas de modding abiertas.',
        },
        {
          label: 'Contacto de prensa',
          value: 'Directo',
          detail: 'dispatch@quesillostudios.com para entrevistas, claves y cobertura.',
        },
      ],
      boilerplateKicker: 'Biografía del estudio',
      boilerplateHeading: 'Textos listos para cobertura.',
      shortBioTitle: 'Resumen corto',
      shortBio:
        'Quesillo Studios es un estudio independiente de videojuegos que diseña juegos táctiles, sandboxes creativos y herramientas abiertas de modding para jugadores y creadores.',
      mediumBioTitle: 'Descripción para prensa',
      mediumBio:
        'Fundado alrededor de la experimentación jugable y el código abierto, Quesillo Studios desarrolla títulos expresivos como Punchball Street y Quesillo Quest junto con utilidades abiertas como Corozo Toolkit y materiales formativos en Unity. El estudio publica su catálogo y recursos de forma abierta para fomentar comunidades creativas.',
      assetsKicker: 'Identidad visual',
      assetsHeading: 'Marcas y recursos descargables.',
      assetsLead:
        'Usa el emblema vectorial oficial y la tarjeta social de alta resolución para artículos, reseñas y menciones de eventos.',
      brandMarkTitle: 'Emblema vectorial de Quesillo Studios (SVG)',
      brandMarkDescription:
        'Marca oficial en formato SVG escalable sobre fondo terracota institucional con el monograma Q.',
      downloadSvgCta: 'Abrir emblema SVG',
      ogCardTitle: 'Tarjeta social oficial (1200×630 PNG)',
      ogCardDescription:
        'Imagen editorial de cabecera lista para artículos, redes sociales y comunicados de prensa.',
      downloadOgCta: 'Abrir tarjeta PNG',
      projectsKicker: 'Catálogo destacado',
      projectsHeading: 'Proyectos cubiertos en este kit.',
      contactKicker: 'Contacto de prensa',
      contactHeading: '¿Preparando una nota o entrevista?',
      contactLead:
        'Escríbenos directamente para solicitar capturas adicionales, conversar con el equipo o coordinar cobertura de Punchball Street y nuestros próximos proyectos.',
      pressMailtoSubject: 'Solicitud de prensa — Quesillo Studios',
      pressEmailCta: 'Escribir a prensa',
      githubCta: 'Ver GitHub del estudio',
    },
    contact: {
      kicker: 'Prensa y contacto',
      heading: 'Mantente al tanto con Quesillo Studios.',
      lead: 'Escríbenos para invitaciones a pruebas de juego, cobertura de prensa o colaboraciones con el estudio.',
      pressKitLink: 'Consultar kit de prensa',
      nameLabel: 'Tu nombre',
      namePlaceholder: 'Alex Rivera',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'alex@estudio.ejemplo',
      emailHelperText: 'Sin rastreadores de terceros. Respuesta directa del estudio.',
      requiredText: '(obligatorio)',
      notice:
        'El registro en línea no está disponible actualmente en este sitio estático. Usa el enlace de correo de abajo para contactar directamente a Quesillo Studios sin enviar datos personales mediante un formulario.',
      mailtoSubject: 'Boletín de Quesillo Studios',
      emailCta: 'Enviar correo',
      resetCta: 'Limpiar formulario',
      submitDisabledCta: 'Registro no disponible',
    },
    footer: {
      summary: 'Quesillo Studios · Estudio independiente de videojuegos y herramientas abiertas',
      linksAriaLabel: 'Enlaces del estudio',
      games: 'Catálogo de juegos',
      news: 'Noticias',
      pressKit: 'Kit de prensa',
      github: 'GitHub',
      backToTop: 'Volver arriba',
    },
  },
  en: {
    meta: {
      title: 'Quesillo Studios — Independent Game Studio',
      description:
        'Quesillo Studios builds tactile videogames, creative sandboxes, and open modding tools for players and creators.',
      gamesTitle: 'Games & Projects Catalog — Quesillo Studios',
      gamesDescription:
        'Explore all six public videogames, prototypes, and open-source tools from Quesillo Studios, including Punchball Street, Quesillo Quest, and Corozo Toolkit.',
      newsTitle: 'Studio News & Devlogs — Quesillo Studios',
      newsDescription:
        'Devlogs, project milestones, and open-source creator tool updates from Quesillo Studios.',
      pressKitTitle: 'Press Kit — Quesillo Studios',
      pressKitDescription:
        'Studio fact sheet, press boilerplate, approved brand assets, and direct media contact for Quesillo Studios.',
    },
    skipNav: {
      navLabel: 'Skip links',
      linkLabel: 'Skip to main content',
    },
    nav: {
      ariaLabel: 'Primary navigation',
      brandName: 'Quesillo Studios',
      games: 'Games',
      news: 'News',
      pressKit: 'Press Kit',
      contact: 'Contact',
      languageSwitcher: {
        label: 'Español',
        targetLocale: 'es',
      },
    },
    hero: {
      eyebrow: 'Quesillo Studios · Independent Game Studio',
      title: 'Playful worlds crafted for curious players.',
      lead: 'We build tactile videogames, creative sandboxes, and open modding tools for players and creators.',
      primaryCta: 'Explore Games',
      secondaryCta: 'Press Kit',
      tertiaryCta: 'Studio News',
      spotlightBadge: 'Featured Spotlight',
      spotlightCta: 'View Game Details',
    },
    catalog: {
      kicker: 'Studio Catalog',
      heading: 'Real games and tools from Quesillo Studios.',
      viewAllPrefix: 'View all',
      viewAllSuffix: 'projects',
      pageKicker: 'Full Catalog',
      pageHeading: 'Every game and open tool from Quesillo Studios.',
      pageLead:
        'Browse all six public studio repositories—from street-court arcade sports and Unity 3D platforming to open modding pipelines and game jam archives.',
      backToHome: 'Back to Home',
    },
    gameDetail: {
      backToCatalog: 'Back to Games Catalog',
      yearLabel: 'Year',
      statusLabel: 'Status',
      platformsLabel: 'Platforms',
      highlightsHeading: 'Project Highlights',
      overviewHeading: 'About the Project',
      linksHeading: 'Project Links',
      pressKitCta: 'Press Kit',
      moreGamesHeading: 'More from Quesillo Studios',
      viewAllGames: 'View Full Catalog',
    },
    news: {
      kicker: 'Studio News',
      heading: 'Devlogs and studio updates.',
      viewAll: 'All studio news',
      pageKicker: 'News & Devlogs',
      pageHeading: 'Devlogs and milestones from Quesillo Studios.',
      pageLead:
        'Development notes, playable project showcases, and open-source tooling updates published directly by the studio team.',
      readUpdate: 'Read update',
      relatedGameCta: 'View Game Page',
      backToHome: 'Back to Home',
    },
    pressKit: {
      kicker: 'Press & Media',
      heading: 'Quesillo Studios Press Kit.',
      lead: 'Verified studio facts, ready-to-use boilerplate, approved brand assets, and direct contact details for journalists and creators.',
      factsKicker: 'Fact Sheet',
      factsHeading: 'Studio at a glance.',
      facts: [
        {
          label: 'Public Projects',
          value: '6',
          detail: 'Games, workshop prototypes, and open-source tools on GitHub.',
        },
        {
          label: 'Active Since',
          value: '2021',
          detail: 'From our Global Game Jam 2021 submission to live web showcases.',
        },
        {
          label: 'Creative Focus',
          value: 'Arcade & 3D',
          detail: 'Tactile games, Unity dioramas, and open modding workflows.',
        },
        {
          label: 'Press Contact',
          value: 'Direct',
          detail: 'dispatch@quesillostudios.com for coverage, keys, and interviews.',
        },
      ],
      boilerplateKicker: 'Studio Boilerplate',
      boilerplateHeading: 'Ready-to-use studio copy.',
      shortBioTitle: 'Short Bio',
      shortBio:
        'Quesillo Studios is an independent game studio crafting tactile videogames, creative sandboxes, and open modding tools for players and creators.',
      mediumBioTitle: 'Press Boilerplate',
      mediumBio:
        'Built around playful experimentation and open workflows, Quesillo Studios develops expressive titles like Punchball Street and Quesillo Quest alongside open-source utilities such as Corozo Toolkit and Unity learning resources. The studio shares its projects openly to invite curious players and creators into the craft.',
      assetsKicker: 'Brand Assets',
      assetsHeading: 'Approved marks and media.',
      assetsLead:
        'Use our official scalable studio mark and high-resolution editorial card for articles, reviews, and event listings.',
      brandMarkTitle: 'Quesillo Studios Vector Mark (SVG)',
      brandMarkDescription:
        'Official scalable SVG emblem featuring the Quesillo Studios Q monogram on our terracotta brand mark container.',
      downloadSvgCta: 'Open SVG Mark',
      ogCardTitle: 'Official Editorial Social Card (1200×630 PNG)',
      ogCardDescription:
        'High-resolution editorial banner ready for press coverage, social posts, and showcase directories.',
      downloadOgCta: 'Open PNG Card',
      projectsKicker: 'Featured Projects',
      projectsHeading: 'Projects included in this press kit.',
      contactKicker: 'Media Inquiries',
      contactHeading: 'Preparing coverage or an interview?',
      contactLead:
        'Reach out directly for additional screenshots, playtest builds, or interviews about Punchball Street and our open-source creator tools.',
      pressMailtoSubject: 'Press Inquiry — Quesillo Studios',
      pressEmailCta: 'Email Press Contact',
      githubCta: 'Browse Studio GitHub',
    },
    contact: {
      kicker: 'Press & Contact',
      heading: 'Stay in the loop with Quesillo Studios.',
      lead: 'Reach out for playtest invitations, press coverage, or studio collaborations.',
      pressKitLink: 'Open Press Kit',
      nameLabel: 'Your Name',
      namePlaceholder: 'Alex Rivera',
      emailLabel: 'Email Address',
      emailPlaceholder: 'alex@studio.example',
      emailHelperText: 'Zero third-party trackers. Direct studio response.',
      requiredText: '(required)',
      notice:
        'Online dispatch signup is currently unavailable on this static site. Use the email link below to reach Quesillo Studios directly without submitting personal details through a form.',
      mailtoSubject: 'Quesillo Studios Dispatch',
      emailCta: 'Email Dispatch',
      resetCta: 'Clear Form',
      submitDisabledCta: 'Signup Unavailable',
    },
    footer: {
      summary: 'Quesillo Studios · Independent game studio & open creator tools',
      linksAriaLabel: 'Studio links',
      games: 'Games Catalog',
      news: 'News',
      pressKit: 'Press Kit',
      github: 'GitHub',
      backToTop: 'Back to top',
    },
  },
};

export function getTranslations(locale: Locale): Translation {
  return translations[locale];
}
