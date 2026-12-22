import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const localeSchema = z.enum(['es', 'en']).default('es');

const games = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/games' }),
  schema: ({ image }) =>
    z.object({
      locale: localeSchema,
      title: z.string().min(1),
      tagline: z.string().min(1),
      description: z.string().min(10),
      releaseDate: z.coerce.date(),
      status: z.enum(['Released', 'In Development', 'Open Source', 'Prototype']),
      genre: z.string().min(1),
      platforms: z.array(z.string().min(1)).min(1),
      featured: z.boolean().default(false),
      order: z.number().int().nonnegative().default(0),
      coverImage: image(),
      coverAlt: z.string().min(1),
      screenshots: z
        .array(
          z.object({
            image: image(),
            alt: z.string().min(1),
            caption: z.string().min(1),
          }),
        )
        .default([]),
      storeUrl: z.string().url().optional(),
      repoUrl: z.string().url().optional(),
      discordUrl: z.string().url().optional(),
      highlights: z.array(z.string().min(1)).min(1),
    }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      locale: localeSchema,
      title: z.string().min(1),
      description: z.string().min(10),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      author: z.string().min(1),
      category: z.enum(['Devlog', 'Release', 'Studio', 'Engineering']),
      tags: z.array(z.string().min(1)).min(1),
      heroImage: image(),
      heroAlt: z.string().min(1),
      relatedGame: z.string().min(1).optional(),
      draft: z.boolean().default(false),
    }),
});

const press = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/press' }),
  schema: ({ image }) =>
    z.object({
      locale: localeSchema,
      title: z.string().min(1),
      description: z.string().min(10),
      studioName: z.string().min(1),
      mission: z.string().min(1),
      website: z.string().url(),
      pressEmail: z.string().email(),
      discordUrl: z.string().url(),
      githubUrl: z.string().url(),
      founded: z.string().min(1),
      location: z.string().min(1),
      lastUpdated: z.coerce.date(),
      platforms: z.array(z.string().min(1)).min(1),
      heroImage: image(),
      heroAlt: z.string().min(1),
      brandAssets: z
        .array(
          z.object({
            name: z.string().min(1),
            format: z.string().min(1),
            description: z.string().min(1),
            filePath: z.string().startsWith('/'),
          }),
        )
        .min(1),
      facts: z
        .array(
          z.object({
            label: z.string().min(1),
            value: z.string().min(1),
          }),
        )
        .min(1),
    }),
});

export const collections = { games, news, press };
