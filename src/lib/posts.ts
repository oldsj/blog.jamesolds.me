import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'post'>;

export const site = {
  title: 'James Olds',
  subtitle: 'Tech, tools, and thoughts',
  resume: '/james-olds-resume.pdf',
  github: 'https://github.com/oldsj',
  linkedin: 'https://linkedin.com/in/jamesrolds',
};

export const url = (post: Post) => `/post/${post.id}/`;

export async function allPosts(): Promise<Post[]> {
  const posts = await getCollection('post');
  return posts.sort((a, b) => Date.parse(b.data.date) - Date.parse(a.data.date));
}

/** Tags and the posts under each, by name. */
export async function allTags(): Promise<Map<string, Post[]>> {
  const tags = new Map<string, Post[]>();
  for (const post of await allPosts())
    for (const tag of post.data.tags) tags.set(tag, [...(tags.get(tag) ?? []), post]);
  return new Map([...tags].sort(([a], [b]) => a.localeCompare(b)));
}

/** The day something was written where it was written, whatever zone the build runs in. */
export function day(date: string): string {
  const written = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  return written.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
}

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" };

/** The opening words of some HTML as plain text, cut at a word. */
export function opening(html: string, length: number): string {
  const text = html
    .replace(/<[^>]+>/g, '')
    .replace(/&(#?\w+);/g, (all, name) => entities[name] ?? all)
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= length) return text;
  const space = text.lastIndexOf(' ', length);
  return `${text.slice(0, space > 0 ? space : length)}…`; // a long address has no space
}

/** The post's own summary, or its opening paragraphs. */
export function summary(post: Post, length = 200): string {
  if (post.data.summary) return post.data.summary;
  const paragraphs = [...(post.rendered?.html ?? '').matchAll(/<p>(.*?)<\/p>/gs)].map(([, p]) => p);
  return opening(paragraphs.join(' '), length);
}
