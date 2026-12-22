import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const outboundLinkSchema = z.object({
  label: z.string().min(1),
  labelEs: z.string().min(1).optional(),
  url: z.string().url(),
  kind: z.enum(['site', 'github', 'demo']).default('github'),
});

const gameLocalizationSchema = z.object({
  genre: z.string().min(1),
  releaseStatus: z.string().min(1),
  summary: z.string().min(1),
  spotlightSummary: z.string().min(1).optional(),
  mediaAlt: z.string().min(1),
  detailCta: z.string().min(1).optional(),
  highlights: z.array(z.string().min(1)).min(1),
  overview: z.string().min(1),
});

const games = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/games' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    genre: z.string().min(1),
    releaseStatus: z.string().min(1),
    summary: z.string().min(1),
    spotlightSummary: z.string().min(1).optional(),
    mediaAlt: z.string().min(1),
    detailCta: z.string().min(1).default('Game Page'),
    links: z.array(outboundLinkSchema).min(1),
    featured: z.boolean().default(false),
    spotlight: z.boolean().default(false),
    order: z.number().int().min(1),
    bannerTheme: z.enum(['punchball', 'quest', 'corozo', 'workshop', 'bootcamp', 'jam']),
    year: z.string().min(4),
    platforms: z.array(z.string().min(1)).min(1),
    highlights: z.array(z.string().min(1)).min(1),
    es: gameLocalizationSchema.optional(),
  }),
});

const newsLocalizationSchema = z.object({
  title: z.string().min(1),
  category: z.string().min(1),
  summary: z.string().min(1),
  mediaAlt: z.string().min(1),
  body: z.string().min(1),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    publishedAt: z.coerce.date(),
    category: z.string().min(1),
    summary: z.string().min(1),
    mediaAlt: z.string().min(1),
    relatedGameSlug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    links: z.array(outboundLinkSchema).default([]),
    es: newsLocalizationSchema.optional(),
  }),
});

export const collections = { games, news };
