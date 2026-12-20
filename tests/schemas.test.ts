import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  createGameSchema,
  createNewsSchema,
  createPressKitSchema,
} from '../src/lib/schemas';

const imagePathSchema = z.string().min(1, 'Image path is required');
const gameSchema = createGameSchema(z, imagePathSchema);
const newsSchema = createNewsSchema(z, imagePathSchema);
const pressKitSchema = createPressKitSchema(z, imagePathSchema);

const validGame = {
  title: 'Punchball Street',
  tagline: 'Fast-paced neighborhood arcade sports brawler.',
  seoDescription:
    'Discover Punchball Street by Quesillo Studios — an energetic neighborhood arcade sports brawler.',
  releaseStatus: 'in-development',
  releaseWindow: '2026',
  genre: 'Arcade Sports',
  platforms: ['Windows', 'Linux'],
  featured: true,
  sortOrder: 1,
  coverImage: '../../assets/images/punchball-street-cover.png',
  coverImageAlt: 'Punchball Street arcade cover artwork.',
  highlights: ['Crisp hitstop and responsive controls.'],
  links: {
    github: 'https://github.com/quesillostudios/punchballstreet-website',
  },
};

const validNews = {
  title: 'Punchball Street Devlog #01',
  summary: 'How we tuned hitstop and court collisions for Punchball Street.',
  seoDescription:
    'Read Punchball Street Devlog #01 to see how Quesillo Studios tuned hitstop and court collisions.',
  publishDate: '2026-12-10',
  author: 'Quesillo Studios Team',
  category: 'devlog',
  tags: ['punchball-street', 'devlog'],
  coverImage: '../../assets/images/news-punchball-devlog.png',
  coverImageAlt: 'Diagram showing ball bounce physics on an indigo court.',
  draft: false,
};

const validPressKit = {
  studioName: 'Quesillo Studios',
  tagline: 'Learn, teach, and produce videogames.',
  seoDescription:
    'Official Quesillo Studios press kit with studio fact sheet, approved copy, logos, and media assets.',
  founded: '2023',
  location: 'Latin America & Remote',
  website: 'https://quesillostudios.com',
  pressContactEmail: 'press@quesillostudios.com',
  githubUrl: 'https://github.com/quesillostudios',
  mission: 'We exist to learn, teach, and produce videogames for players everywhere.',
  shortBio:
    'Quesillo Studios is an independent game studio crafting arcade games and open-source tools.',
  heroImage: '../../assets/images/press-studio-banner.png',
  heroImageAlt: 'Quesillo Studios official press kit banner.',
  facts: [{ label: 'Studio Name', value: 'Quesillo Studios' }],
  downloadableAssets: [
    {
      title: 'Studio Logo',
      description: 'Vector logo for light backgrounds.',
      format: 'SVG',
      fileUrl: '/press-downloads/quesillo-studios-logo-light.svg',
      previewImage: '../../assets/images/press-logo-pack.png',
      previewImageAlt: 'Preview of the Quesillo Studios light logo.',
    },
  ],
  lastUpdated: '2026-12-20',
};

describe('Content Collection Zod Schemas', () => {
  it('accepts valid game, news, and press kit entries', () => {
    expect(gameSchema.safeParse(validGame).success).toBe(true);
    expect(newsSchema.safeParse(validNews).success).toBe(true);
    expect(pressKitSchema.safeParse(validPressKit).success).toBe(true);
  });

  it('rejects a game missing coverImageAlt (WCAG accessibility requirement)', () => {
    const { coverImageAlt: _, ...missingAlt } = validGame;
    const result = gameSchema.safeParse(missingAlt);
    expect(result.success).toBe(false);
  });

  it('rejects a game with missing or invalid releaseStatus', () => {
    const { releaseStatus: _, ...missingStatus } = validGame;
    expect(gameSchema.safeParse(missingStatus).success).toBe(false);
    expect(gameSchema.safeParse({ ...validGame, releaseStatus: 'unknown-status' }).success).toBe(
      false
    );
  });

  it('rejects a game or news post with missing or too-short seoDescription', () => {
    const { seoDescription: _, ...gameNoSeo } = validGame;
    expect(gameSchema.safeParse(gameNoSeo).success).toBe(false);
    expect(newsSchema.safeParse({ ...validNews, seoDescription: 'Too short' }).success).toBe(false);
    expect(
      newsSchema.safeParse({ ...validNews, seoDescription: 'x'.repeat(161) }).success
    ).toBe(false);
  });

  it('rejects a news post missing coverImageAlt', () => {
    const result = newsSchema.safeParse({ ...validNews, coverImageAlt: '' });
    expect(result.success).toBe(false);
  });

  it('rejects a press kit asset missing previewImageAlt', () => {
    const invalidPress = {
      ...validPressKit,
      downloadableAssets: [
        {
          ...validPressKit.downloadableAssets[0],
          previewImageAlt: '',
        },
      ],
    };
    expect(pressKitSchema.safeParse(invalidPress).success).toBe(false);
  });
});
