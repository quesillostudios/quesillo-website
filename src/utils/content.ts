import type { CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/translations';

export interface LocalizedOutboundLink {
  label: string;
  url: string;
  kind: 'site' | 'github' | 'demo';
}

export interface LocalizedGame {
  slug: string;
  title: string;
  genre: string;
  releaseStatus: string;
  kicker: string;
  summary: string;
  spotlightSummary: string;
  mediaAlt: string;
  detailCta: string;
  links: LocalizedOutboundLink[];
  primaryExternalLink: LocalizedOutboundLink;
  featured: boolean;
  spotlight: boolean;
  order: number;
  bannerTheme: CollectionEntry<'games'>['data']['bannerTheme'];
  year: string;
  platforms: string[];
  highlights: string[];
  overview: string | null;
}

export interface LocalizedNewsItem {
  slug: string;
  title: string;
  publishedAt: Date;
  formattedDate: string;
  isoDate: string;
  category: string;
  summary: string;
  mediaAlt: string;
  relatedGameSlug?: string;
  links: LocalizedOutboundLink[];
  localizedBody: string | null;
}

export function localizeGame(entry: CollectionEntry<'games'>, locale: Locale): LocalizedGame {
  const { data } = entry;
  const es = locale === 'es' ? data.es : undefined;
  const genre = es?.genre ?? data.genre;
  const releaseStatus = es?.releaseStatus ?? data.releaseStatus;
  const links: LocalizedOutboundLink[] = data.links.map((link) => ({
    label: locale === 'es' ? (link.labelEs ?? link.label) : link.label,
    url: link.url,
    kind: link.kind,
  }));

  return {
    slug: data.slug,
    title: data.title,
    genre,
    releaseStatus,
    kicker: `${genre} · ${releaseStatus}`,
    summary: es?.summary ?? data.summary,
    spotlightSummary: es?.spotlightSummary ?? data.spotlightSummary ?? es?.summary ?? data.summary,
    mediaAlt: es?.mediaAlt ?? data.mediaAlt,
    detailCta: es?.detailCta ?? data.detailCta,
    links,
    primaryExternalLink: links[0],
    featured: data.featured,
    spotlight: data.spotlight,
    order: data.order,
    bannerTheme: data.bannerTheme,
    year: data.year,
    platforms: data.platforms,
    highlights: es?.highlights ?? data.highlights,
    overview: es?.overview ?? null,
  };
}

export function localizeNews(entry: CollectionEntry<'news'>, locale: Locale): LocalizedNewsItem {
  const { data } = entry;
  const es = locale === 'es' ? data.es : undefined;
  const formatter = new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

  return {
    slug: data.slug,
    title: es?.title ?? data.title,
    publishedAt: data.publishedAt,
    formattedDate: formatter.format(data.publishedAt),
    isoDate: data.publishedAt.toISOString().slice(0, 10),
    category: es?.category ?? data.category,
    summary: es?.summary ?? data.summary,
    mediaAlt: es?.mediaAlt ?? data.mediaAlt,
    relatedGameSlug: data.relatedGameSlug,
    links: data.links.map((link) => ({
      label: locale === 'es' ? (link.labelEs ?? link.label) : link.label,
      url: link.url,
      kind: link.kind,
    })),
    localizedBody: es?.body ?? null,
  };
}
