import type { z as ZodNamespace } from 'zod';

type ZodLike = typeof ZodNamespace;

export const RELEASE_STATUSES = [
  'released',
  'in-development',
  'open-source-tool',
  'prototype',
] as const;

export const NEWS_CATEGORIES = [
  'devlog',
  'announcement',
  'release',
  'press',
] as const;

export const RELEASE_STATUS_LABELS: Record<(typeof RELEASE_STATUSES)[number], string> = {
  released: 'Released',
  'in-development': 'In Development',
  'open-source-tool': 'Open Source Tool',
  prototype: 'Prototype',
};

export const NEWS_CATEGORY_LABELS: Record<(typeof NEWS_CATEGORIES)[number], string> = {
  devlog: 'Devlog',
  announcement: 'Announcement',
  release: 'Release',
  press: 'Press',
};

const optionalUrl = (z: ZodLike) =>
  z
    .union([z.string().url(), z.literal('')])
    .optional()
    .transform((val) => (val === '' ? undefined : val));

export function createGameSchema<TImage extends ZodNamespace.ZodTypeAny>(
  z: ZodLike,
  imageField: TImage
) {
  return z.object({
    title: z.string().trim().min(1, 'Game title is required'),
    tagline: z.string().trim().min(1, 'Game tagline is required'),
    seoDescription: z
      .string()
      .trim()
      .min(20, 'SEO description must be at least 20 characters')
      .max(160, 'SEO description must be at most 160 characters'),
    releaseStatus: z.enum(RELEASE_STATUSES, {
      errorMap: () => ({
        message: `Release status must be one of: ${RELEASE_STATUSES.join(', ')}`,
      }),
    }),
    releaseWindow: z.string().trim().min(1, 'Release window or year is required'),
    genre: z.string().trim().min(1, 'Genre is required'),
    platforms: z.array(z.string().trim().min(1)).min(1, 'At least one platform is required'),
    featured: z.boolean().default(false),
    sortOrder: z.number().int().default(100),
    coverImage: imageField,
    coverImageAlt: z
      .string()
      .trim()
      .min(5, 'Descriptive alt text (at least 5 characters) is required for coverImage'),
    highlights: z.array(z.string().trim().min(1)).min(1, 'At least one highlight is required'),
    links: z
      .object({
        website: optionalUrl(z),
        github: optionalUrl(z),
        itchio: optionalUrl(z),
        steam: optionalUrl(z),
      })
      .optional()
      .default({}),
  });
}

export function createNewsSchema<TImage extends ZodNamespace.ZodTypeAny>(
  z: ZodLike,
  imageField: TImage
) {
  return z.object({
    title: z.string().trim().min(1, 'Post title is required'),
    summary: z.string().trim().min(10, 'Post summary is required'),
    seoDescription: z
      .string()
      .trim()
      .min(20, 'SEO description must be at least 20 characters')
      .max(160, 'SEO description must be at most 160 characters'),
    publishDate: z.coerce.date(),
    author: z.string().trim().min(1, 'Author is required'),
    category: z.enum(NEWS_CATEGORIES),
    tags: z.array(z.string().trim().min(1)).min(1, 'At least one tag is required'),
    coverImage: imageField,
    coverImageAlt: z
      .string()
      .trim()
      .min(5, 'Descriptive alt text (at least 5 characters) is required for coverImage'),
    relatedGame: z.string().trim().optional(),
    draft: z.boolean().default(false),
  });
}

export function createPressKitSchema<TImage extends ZodNamespace.ZodTypeAny>(
  z: ZodLike,
  imageField: TImage
) {
  return z.object({
    studioName: z.string().trim().min(1, 'Studio name is required'),
    tagline: z.string().trim().min(1, 'Studio tagline is required'),
    seoDescription: z
      .string()
      .trim()
      .min(20, 'SEO description must be at least 20 characters')
      .max(160, 'SEO description must be at most 160 characters'),
    founded: z.string().trim().min(1, 'Founded year is required'),
    location: z.string().trim().min(1, 'Location is required'),
    website: z.string().url('Valid website URL is required'),
    pressContactEmail: z.string().email('Valid press contact email is required'),
    githubUrl: z.string().url('Valid GitHub URL is required'),
    mission: z.string().trim().min(10, 'Studio mission is required'),
    shortBio: z.string().trim().min(20, 'Short studio bio is required'),
    heroImage: imageField,
    heroImageAlt: z
      .string()
      .trim()
      .min(5, 'Descriptive alt text (at least 5 characters) is required for heroImage'),
    facts: z
      .array(
        z.object({
          label: z.string().trim().min(1),
          value: z.string().trim().min(1),
        })
      )
      .min(1, 'At least one studio fact is required'),
    downloadableAssets: z
      .array(
        z.object({
          title: z.string().trim().min(1),
          description: z.string().trim().min(1),
          format: z.string().trim().min(1),
          fileUrl: z.string().trim().min(1),
          previewImage: imageField,
          previewImageAlt: z
            .string()
            .trim()
            .min(5, 'Descriptive alt text is required for every press asset preview'),
        })
      )
      .min(1, 'At least one downloadable press asset is required'),
    lastUpdated: z.coerce.date(),
  });
}
