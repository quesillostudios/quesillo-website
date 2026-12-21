import { SITE_ORIGIN, type Locale } from './i18n';

export function buildOrganizationJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Quesillo Studios',
    url: SITE_ORIGIN,
    description:
      locale === 'es'
        ? 'Estudio independiente enfocado en aprender, enseñar y producir videojuegos.'
        : 'Independent game studio focused on learning, teaching, and producing videogames.',
    sameAs: ['https://github.com/quesillostudios'],
  };
}

export function buildWebSiteJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Quesillo Studios',
    url: locale === 'es' ? `${SITE_ORIGIN}/es/` : `${SITE_ORIGIN}/`,
    inLanguage: locale,
    publisher: {
      '@type': 'Organization',
      name: 'Quesillo Studios',
      url: SITE_ORIGIN,
    },
  };
}

export function buildVideoGameJsonLd(params: {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  locale: Locale;
  genre: string;
  platforms: string[];
  releaseYear: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: params.title,
    description: params.description,
    url: params.url,
    ...(params.imageUrl ? { image: params.imageUrl } : {}),
    inLanguage: params.locale,
    genre: params.genre,
    gamePlatform: params.platforms,
    datePublished: `${params.releaseYear}-01-01`,
    author: {
      '@type': 'Organization',
      name: 'Quesillo Studios',
      url: SITE_ORIGIN,
    },
  };
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  locale: Locale;
  publishedAt: Date;
  author: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    url: params.url,
    ...(params.imageUrl ? { image: params.imageUrl } : {}),
    inLanguage: params.locale,
    datePublished: params.publishedAt.toISOString(),
    author: {
      '@type': 'Organization',
      name: params.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Quesillo Studios',
      url: SITE_ORIGIN,
    },
  };
}

export function buildContactPageJsonLd(locale: Locale, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: locale === 'es' ? 'Kit de Prensa y Consultas — Quesillo Studios' : 'Press Kit & Inquiries — Quesillo Studios',
    url,
    inLanguage: locale,
    mainEntity: {
      '@type': 'Organization',
      name: 'Quesillo Studios',
      url: SITE_ORIGIN,
    },
  };
}
