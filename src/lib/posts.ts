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

/** The day the post was written where it was written, whatever zone the build runs in. */
export function day(post: Post): string {
  const written = new Date(`${post.data.date.slice(0, 10)}T00:00:00Z`);
  return written.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
}

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" };

/** The post's own summary, or its opening paragraphs cut at a word. */
export function summary(post: Post, length = 200): string {
  if (post.data.summary) return post.data.summary;
  const text = [...(post.rendered?.html ?? '').matchAll(/<p>(.*?)<\/p>/gs)]
    .map(([, p]) => p.replace(/<[^>]+>/g, ''))
    .join(' ')
    .replace(/&(#?\w+);/g, (all, name) => entities[name] ?? all)
    .replace(/\s+/g, ' ')
    .trim();
  return text.length <= length ? text : `${text.slice(0, text.lastIndexOf(' ', length))}…`;
}
