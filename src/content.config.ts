import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const games = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/games' }),
  schema: ({ image }) =>
    z.object({
      locale: z.enum(['en', 'es']),
      translationKey: z.string().min(1),
      slugKey: z.string().min(1),
      title: z.string().min(1),
      tagline: z.string().min(1),
      summary: z.string().min(1),
      genre: z.enum(['action', 'adventure', 'puzzle', 'tools']),
      platforms: z.array(z.enum(['Android', 'PC', 'Web', 'Unity'])).min(1),
      status: z.enum(['released', 'in-development', 'prototype', 'open-source']),
      releaseYear: z.number().int().min(2015).max(2035),
      featured: z.boolean().default(false),
      coverImage: image(),
      coverAlt: z.string().min(1),
      repoUrl: z.string().url().optional(),
      playUrl: z.string().url().optional(),
      pressKitHighlights: z.array(z.string()).default([]),
    }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      locale: z.enum(['en', 'es']),
      translationKey: z.string().min(1),
      slugKey: z.string().min(1),
      title: z.string().min(1),
      excerpt: z.string().min(1),
      publishedAt: z.coerce.date(),
      author: z.string().min(1),
      category: z.enum(['release', 'devlog', 'studio', 'press']),
      coverImage: image(),
      coverAlt: z.string().min(1),
    }),
});

const press = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/press' }),
  schema: z.object({
    locale: z.enum(['en', 'es']),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    mission: z.string().min(1),
    boilerplate: z.string().min(1),
    factSheet: z.array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      }),
    ),
    brandAssets: z.array(
      z.object({
        name: z.string().min(1),
        format: z.string().min(1),
        notes: z.string().min(1),
      }),
    ),
  }),
});

export const collections = { games, news, press };
