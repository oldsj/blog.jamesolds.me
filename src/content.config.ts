import { readdir } from 'node:fs/promises';
import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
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

const noteFiles = glob({ base: './content/note', pattern: '*.md' });

/** The notes. The file's name is all that says when a note was written, so a wrong one stops the build. */
const notes: Loader = {
  name: 'notes',
  async load(context) {
    for (const file of await readdir('content/note')) {
      if (file.startsWith('.')) continue; // .gitkeep
      const [, date] = /^(\d{4}-\d\d-\d\d)(-([2-9]|[1-9]\d+))?\.md$/.exec(file) ?? [];
      if (!date || !z.iso.date().safeParse(date).success)
        throw new Error(
          `content/note/${file}: rename it to its date, like 2026-01-31.md. A second note that day is 2026-01-31-2.md, then -3.`,
        );
    }
    await noteFiles.load(context);
    for (const [id, { body }] of context.store.entries())
      if (!body?.trim()) throw new Error(`content/note/${id}.md: the note is empty. Write its text, or delete the file.`);
  },
};

const note = defineCollection({
  loader: notes,
  schema: z.strictObject({}, { error: 'A note has no front matter. Delete the lines from --- to ---, and keep only the text.' }),
});

export const collections = { post, note };
