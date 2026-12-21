import { toAbsoluteUrl } from './urls';

export interface JsonLdObject {
  '@context': 'https://schema.org';
  '@type': string;
  [key: string]: unknown;
}

export function buildOrganizationJsonLd(site: URL | undefined): JsonLdObject {
  const homeUrl = toAbsoluteUrl('/', site);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Quesillo Studios',
    url: homeUrl,
    logo: toAbsoluteUrl('/press/quesillo-studios-mark.svg', site),
    description:
      'Quesillo Studios is an independent game studio on a mission to learn, teach, and produce videogames.',
    email: 'press@quesillostudios.com',
    sameAs: [
      'https://github.com/quesillostudios',
      'https://quesillostudios.com',
    ],
  };
}

export interface VideoGameSeoInput {
  title: string;
  description: string;
  genre: string;
  platforms: string[];
  releaseDate: Date;
  url: string;
  imageUrl: string;
  storeUrl?: string;
}

export function buildVideoGameJsonLd(input: VideoGameSeoInput): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: input.title,
    description: input.description,
    genre: input.genre,
    gamePlatform: input.platforms,
    datePublished: input.releaseDate.toISOString().slice(0, 10),
    url: input.url,
    image: input.imageUrl,
    author: {
      '@type': 'Organization',
      name: 'Quesillo Studios',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Quesillo Studios',
    },
    ...(input.storeUrl ? { sameAs: [input.storeUrl] } : {}),
  };
}

export interface ArticleSeoInput {
  title: string;
  description: string;
  author: string;
  pubDate: Date;
  updatedDate?: Date;
  url: string;
  imageUrl: string;
  tags: string[];
}

export function buildArticleJsonLd(input: ArticleSeoInput): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    author: {
      '@type': 'Organization',
      name: input.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Quesillo Studios',
    },
    datePublished: input.pubDate.toISOString(),
    dateModified: (input.updatedDate ?? input.pubDate).toISOString(),
    mainEntityOfPage: input.url,
    image: input.imageUrl,
    keywords: input.tags.join(', '),
  };
}
