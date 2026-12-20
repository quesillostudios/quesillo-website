import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  createGameSchema,
  createNewsSchema,
  createPressKitSchema,
} from './lib/schemas';

const games = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/games' }),
  schema: ({ image }) => createGameSchema(z, image()),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) => createNewsSchema(z, image()),
});

const press = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/press' }),
  schema: ({ image }) => createPressKitSchema(z, image()),
});

export const collections = { games, news, press };
