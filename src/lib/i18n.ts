export type Locale = 'en' | 'es';

export const DEFAULT_LOCALE: Locale = 'en';
export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'es'];
export const SITE_ORIGIN = 'https://quesillostudios.com';

export interface RouteAlternates {
  en: string;
  es: string;
}

export function getHomePath(locale: Locale): string {
  return locale === 'es' ? '/es/' : '/';
}

export function getGamesIndexPath(locale: Locale): string {
  return locale === 'es' ? '/es/juegos/' : '/games/';
}

export function getGameDetailPath(locale: Locale, slugKey: string): string {
  return locale === 'es' ? `/es/juegos/${slugKey}/` : `/games/${slugKey}/`;
}

export function getNewsIndexPath(locale: Locale): string {
  return locale === 'es' ? '/es/noticias/' : '/news/';
}

export function getNewsDetailPath(locale: Locale, slugKey: string): string {
  return locale === 'es' ? `/es/noticias/${slugKey}/` : `/news/${slugKey}/`;
}

export function getPressPath(locale: Locale): string {
  return locale === 'es' ? '/es/prensa/' : '/press/';
}

export function toAbsoluteUrl(pathname: string, site: string = SITE_ORIGIN): string {
  return new URL(pathname, site).toString();
}

export const UI_COPY = {
  en: {
    siteName: 'Quesillo Studios',
    tagline: 'Learn, teach, and produce videogames.',
    nav: {
      primaryLabel: 'Primary navigation',
      home: 'Home',
      games: 'Games',
      news: 'News',
      press: 'Press Kit',
      switchLanguageLabel: 'Switch language',
      otherLocaleName: 'Español',
      currentLocaleName: 'English',
    },
    skipLink: {
      navLabel: 'Skip links',
      text: 'Skip to main content',
    },
    genres: {
      action: 'Action',
      adventure: 'Adventure',
      puzzle: 'Puzzle',
      tools: 'Developer Tools',
    },
    statuses: {
      released: 'Released',
      'in-development': 'In Development',
      prototype: 'Prototype',
      'open-source': 'Open Source',
    },
    newsCategories: {
      release: 'Release',
      devlog: 'Devlog',
      studio: 'Studio',
      press: 'Press',
    },
    footer: {
      note: 'Quesillo Studios · Hybrid Astro Edge Architecture · Self-hosted Outfit & Inter WOFF2',
      backToTop: 'Back to top',
    },
  },
  es: {
    siteName: 'Quesillo Studios',
    tagline: 'Aprender, enseñar y producir videojuegos.',
    nav: {
      primaryLabel: 'Navegación principal',
      home: 'Inicio',
      games: 'Juegos',
      news: 'Noticias',
      press: 'Prensa',
      switchLanguageLabel: 'Cambiar idioma',
      otherLocaleName: 'English',
      currentLocaleName: 'Español',
    },
    skipLink: {
      navLabel: 'Enlaces de salto',
      text: 'Ir al contenido principal',
    },
    genres: {
      action: 'Acción',
      adventure: 'Aventura',
      puzzle: 'Puzle',
      tools: 'Herramientas',
    },
    statuses: {
      released: 'Publicado',
      'in-development': 'En desarrollo',
      prototype: 'Prototipo',
      'open-source': 'Código abierto',
    },
    newsCategories: {
      release: 'Lanzamiento',
      devlog: 'Devlog',
      studio: 'Estudio',
      press: 'Prensa',
    },
    footer: {
      note: 'Quesillo Studios · Arquitectura Híbrida Astro en el Borde · Fuentes Outfit e Inter autoalojadas',
      backToTop: 'Volver arriba',
    },
  },
} as const;
