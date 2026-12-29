import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const post = defineCollection({
  loader: glob({ base: './content/post', pattern: '*/index.md' }),
  // Strict, so a misspelled field or a draft flag stops the build instead of being published unnoticed.
  // There are no drafts here: the repository is public.
  schema: z.strictObject({
    title: z.string(),
    // Quoted in the front matter, with its offset. YAML would turn a bare one into UTC and move
    // a post written in the evening to the next day.
    date: z.iso.datetime({ offset: true }),
    summary: z.string().optional(),
    // A tag is part of an address, so only what needs no escaping there or in the sitemap.
    tags: z.array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)).default([]),
    image: z.string().optional(),
  }),
});

export const collections = { post };
