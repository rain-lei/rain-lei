import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { isCoverPreset, isCustomCover } from './lib/covers';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: '../content/posts' }),
  schema: z.object({
    id: z.string().optional(),
    title: z.string().min(1),
    excerpt: z.string().min(1),
    category: z.enum(['study', 'life', 'entertainment']),
    cover: z.union([
      z.literal(false),
      z.string().trim().refine(
        value => !value || value === 'auto' || value === 'none' || isCoverPreset(value) || isCustomCover(value),
        '封面应为 auto、Loopy 预设名、站内图片路径、HTTPS 图片地址或 false',
      ),
    ]).nullish(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    status: z.enum(['draft', 'published']).default('published'),
    contentType: z.enum(['article', 'game']).default('article'),
    htmlDocument: z.string().regex(/^[a-z0-9][a-z0-9-]*\.html$/).optional(),
    playUrl: z.string().url().optional(),
    repository: z.string().url().optional(),
    tech: z.array(z.string()).default([]),
  }),
});

export const collections = { posts };
