import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(300),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    // 제휴 링크가 들어간 글은 true로 — 글 상단에 제휴 고지 문구가 표시됩니다.
    affiliate: z.boolean().default(false),
  }),
});

export const collections = { posts };
