export type Locale = 'es' | 'en';

export const DEFAULT_LOCALE: Locale = 'es';
export const LOCALES: readonly Locale[] = ['es', 'en'] as const;

export interface ProjectCardCopy {
  kicker: string;
  title: string;
  description: string;
  secondaryCta: string;
  tertiaryCta?: string;
  mediaAlt?: string;
}

export interface MetricCardCopy {
  label: string;
  value: string;
  description: string;
}

export interface Translation {
  meta: {
    title: string;
    description: string;
    ogImage: string;
    ogImageAlt: string;
    ogLocale: string;
    ogLocaleAlternate: string;
  };
  skipNav: {
    navLabel: string;
    linkLabel: string;
  };
  nav: {
    ariaLabel: string;
    brandName: string;
    games: string;
    craft: string;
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
    showcaseAlt: string;
    showcaseCaption: string;
  };
  games: {
    kicker: string;
    heading: string;
    cards: {
      orbitalDrift: ProjectCardCopy & { tertiaryCta: string; mediaAlt: string };
      glassMeridian: ProjectCardCopy & { tertiaryCta: string };
      brandTokens: ProjectCardCopy;
    };
  };
  craft: {
    kicker: string;
    heading: string;
    metrics: {
      primaryCta: MetricCardCopy;
      secondaryCta: MetricCardCopy;
      interactiveBorders: MetricCardCopy;
      focusIndicator: MetricCardCopy;
    };
  };
  contact: {
    kicker: string;
    heading: string;
    lead: string;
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
    backToTop: string;
  };
}

export const translations: Record<Locale, Translation> = {
  es: {
    meta: {
      title: 'Quesillo Studios — Sistema de Diseño Institucional',
      description:
        'Quesillo Studios — Estudio independiente de videojuegos que crea mundos interactivos táctiles y experiencias web accesibles.',
      ogImage: 'og-card-es.png',
      ogImageAlt: 'Quesillo Studios — Mundos editoriales diseñados para el juego táctil.',
      ogLocale: 'es_ES',
      ogLocaleAlternate: 'en_US',
    },
    skipNav: {
      navLabel: 'Enlaces de salto',
      linkLabel: 'Saltar al contenido principal',
    },
    nav: {
      ariaLabel: 'Navegación principal',
      brandName: 'Quesillo Studios',
      games: 'Juegos',
      craft: 'Sistema de diseño',
      contact: 'Contacto',
      languageSwitcher: {
        label: 'English',
        targetLocale: 'en',
      },
    },
    hero: {
      eyebrow: 'Quesillo Studios · Paleta Institucional',
      title: 'Mundos editoriales diseñados para el juego táctil.',
      lead: 'Quesillo Studios crea videojuegos independientes responsivos y experiencias web interactivas impulsadas por un flujo de tokens W3C DTCG de fuente única, tipografía variable autohospedada y verificación de contraste WCAG 2.2 AA en tiempo de compilación.',
      primaryCta: 'Jugar última demo',
      secondaryCta: 'Prensa y boletín',
      tertiaryCta: 'Explorar tokens',
      showcaseAlt:
        'Vista previa atmosférica de Orbital Drift con megaestructuras orbitales azul medianoche y haces de luz crema cálido.',
      showcaseCaption: 'Orbital Drift · Demo 2026 · 60 FPS',
    },
    games: {
      kicker: 'Proyectos destacados',
      heading: 'Construido sobre profundidad tonal, no ruido visual.',
      cards: {
        orbitalDrift: {
          kicker: 'Plataformas de acción · 2026',
          title: 'Orbital Drift',
          description:
            'Plataformas de impulso a alta velocidad a través de megaestructuras luminosas en el espacio profundo con respuesta de entrada sin latencia.',
          secondaryCta: 'Solicitar clave',
          tertiaryCta: 'Diario de desarrollo',
          mediaAlt:
            'Escena de recorrido a alta velocidad en Orbital Drift con plataformas escalonadas, anillos de impulso azul cielo y una nave trazando una estela crema cálido.',
        },
        glassMeridian: {
          kicker: 'Rompecabezas táctico · Prototipo',
          title: 'Glass Meridian',
          description:
            'Refracta haces de luz a través de planos arquitectónicos superpuestos usando precisión temporal y ritmo espacial.',
          secondaryCta: 'Unirse a la prueba',
          tertiaryCta: 'Notas de diseño',
        },
        brandTokens: {
          kicker: 'Arquitectura abierta · Design Ops',
          title: 'Tokens de marca de Quesillo',
          description:
            'JSON W3C DTCG compilado en tiempo de construcción en propiedades CSS estáticas sin JS y tablas de documentación auditadas WCAG 2.2 AA.',
          secondaryCta: 'Leer especificación',
        },
      },
    },
    craft: {
      kicker: 'Garantías de accesibilidad',
      heading: 'Contraste verificado integrado en cada compilación.',
      metrics: {
        primaryCta: {
          label: 'Contraste CTA primario',
          value: '14.12 : 1',
          description:
            'Superficie primaria crema pastel con texto azul medianoche profundo (WCAG SC 1.4.3 / G18).',
        },
        secondaryCta: {
          label: 'Contraste CTA secundario',
          value: '13.25 : 1',
          description:
            'Fondo secundario azul profundo elevado con etiqueta gris claro nítida (WCAG SC 1.4.3).',
        },
        interactiveBorders: {
          label: 'Bordes interactivos',
          value: '4.39–5.21 : 1',
          description:
            'El token dedicado border.interactive supera SC 1.4.11 sobre el lienzo y superficies tonales.',
        },
        focusIndicator: {
          label: 'Indicador de foco',
          value: '8.69 : 1',
          description:
            'Anillo de foco sólido de 2px azul cielo con respaldo Highlight en colores forzados (SC 2.4.7).',
        },
      },
    },
    contact: {
      kicker: 'Boletín y kit de prensa',
      heading: 'Mantente al tanto con Quesillo Studios.',
      lead: 'Suscríbete para recibir invitaciones a pruebas de juego, hitos de lanzamiento y recursos de prensa. Cada control del formulario utiliza el token de borde interactivo compatible con WCAG 2.2 SC 1.4.11 y un anillo de foco de teclado sólido de 2px.',
      nameLabel: 'Tu nombre',
      namePlaceholder: 'Alex Rivera',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'alex@estudio.ejemplo',
      emailHelperText: 'Sin rastreadores de terceros. Cancela tu suscripción en cualquier momento.',
      requiredText: '(obligatorio)',
      notice:
        'El registro en línea para el boletín no está disponible actualmente en este sitio estático. Usa el enlace de correo de abajo para contactar directamente a Quesillo Studios sin enviar datos personales mediante un formulario.',
      mailtoSubject: 'Boletín de Quesillo Studios',
      emailCta: 'Enviar correo',
      resetCta: 'Limpiar formulario',
      submitDisabledCta: 'Registro no disponible',
    },
    footer: {
      summary:
        'Quesillo Studios · Fuentes variables Outfit e Inter autohospedadas WOFF2 · Cero JS en ejecución',
      backToTop: 'Volver arriba',
    },
  },
  en: {
    meta: {
      title: 'Quesillo Studios — Institutional Design System',
      description:
        'Quesillo Studios — Independent game studio crafting tactile interactive worlds and accessible web experiences.',
      ogImage: 'og-card-en.png',
      ogImageAlt: 'Quesillo Studios — Editorial worlds engineered for tactile play.',
      ogLocale: 'en_US',
      ogLocaleAlternate: 'es_ES',
    },
    skipNav: {
      navLabel: 'Skip links',
      linkLabel: 'Skip to main content',
    },
    nav: {
      ariaLabel: 'Primary navigation',
      brandName: 'Quesillo Studios',
      games: 'Games',
      craft: 'Design System',
      contact: 'Contact',
      languageSwitcher: {
        label: 'Español',
        targetLocale: 'es',
      },
    },
    hero: {
      eyebrow: 'Quesillo Studios · Institutional Palette',
      title: 'Editorial worlds engineered for tactile play.',
      lead: 'Quesillo Studios crafts responsive indie games and interactive web experiences powered by a single-source W3C DTCG token pipeline, self-hosted variable typography, and build-time WCAG 2.2 AA contrast enforcement.',
      primaryCta: 'Play Latest Demo',
      secondaryCta: 'Press & Newsletter',
      tertiaryCta: 'Inspect Tokens',
      showcaseAlt:
        'Atmospheric Orbital Drift studio preview featuring deep midnight-indigo orbital megastructures and warm cream light beams.',
      showcaseCaption: 'Orbital Drift · Demo 2026 · 60 FPS',
    },
    games: {
      kicker: 'Featured Projects',
      heading: 'Built on tonal depth, not visual clutter.',
      cards: {
        orbitalDrift: {
          kicker: 'Action Platformer · 2026',
          title: 'Orbital Drift',
          description:
            'High-velocity momentum platforming across luminous dark-space megastructures with zero-latency input handling.',
          secondaryCta: 'Request Key',
          tertiaryCta: 'Devlog',
          mediaAlt:
            'High-velocity Orbital Drift traversal scene showing stepped megastructure platforms, sky-blue momentum rings, and a drifter craft leaving a warm cream slipstream.',
        },
        glassMeridian: {
          kicker: 'Tactical Puzzle · Prototype',
          title: 'Glass Meridian',
          description:
            'Refract light beams across layered architectural planes using precision timing and spatial rhythm.',
          secondaryCta: 'Join Playtest',
          tertiaryCta: 'Design Notes',
        },
        brandTokens: {
          kicker: 'Open Architecture · Design Ops',
          title: 'Quesillo Brand Tokens',
          description:
            'W3C DTCG JSON compiled at build time into zero-JS static CSS custom properties and audited WCAG 2.2 AA documentation tables.',
          secondaryCta: 'Read Spec',
        },
      },
    },
    craft: {
      kicker: 'Accessibility Guardrails',
      heading: 'Verified contrast baked into every build.',
      metrics: {
        primaryCta: {
          label: 'Primary CTA Contrast',
          value: '14.12 : 1',
          description:
            'Pastel-cream primary surface with deep midnight-blue text (WCAG SC 1.4.3 / G18).',
        },
        secondaryCta: {
          label: 'Secondary CTA Contrast',
          value: '13.25 : 1',
          description:
            'Elevated deep-blue secondary fill with crisp light-slate label (WCAG SC 1.4.3).',
        },
        interactiveBorders: {
          label: 'Interactive Borders',
          value: '4.39–5.21 : 1',
          description:
            'Dedicated border.interactive token clears SC 1.4.11 across canvas and tonal surfaces.',
        },
        focusIndicator: {
          label: 'Focus Indicator',
          value: '8.69 : 1',
          description:
            'Solid 2px sky-blue focus ring with forced-colors Highlight fallback (SC 2.4.7).',
        },
      },
    },
    contact: {
      kicker: 'Dispatch & Press Kit',
      heading: 'Stay in the loop with Quesillo Studios.',
      lead: 'Subscribe for playtest invitations, release milestones, and press assets. Every form control uses the WCAG 2.2 SC 1.4.11 compliant interactive border token and a solid 2px keyboard focus ring.',
      nameLabel: 'Your Name',
      namePlaceholder: 'Alex Rivera',
      emailLabel: 'Email Address',
      emailPlaceholder: 'alex@studio.example',
      emailHelperText: 'Zero third-party trackers. Unsubscribe anytime.',
      requiredText: '(required)',
      notice:
        'Online dispatch signup is currently unavailable on this static site. Use the email link below to reach Quesillo Studios directly without submitting personal details through a form.',
      mailtoSubject: 'Quesillo Studios Dispatch',
      emailCta: 'Email Dispatch',
      resetCta: 'Clear Form',
      submitDisabledCta: 'Signup Unavailable',
    },
    footer: {
      summary: 'Quesillo Studios · Self-hosted Outfit & Inter variable WOFF2 · Zero runtime JS',
      backToTop: 'Back to top',
    },
  },
};

export function getTranslations(locale: Locale): Translation {
  return translations[locale];
}
