import { address, allNotes } from '../lib/notes';
import { allPosts, allTags, url } from '../lib/posts';

export const GET = async () => {
  const tags = [...(await allTags()).keys()].map((tag) => `/tags/${tag}/`);
  const notes = (await allNotes()).map(address);
  if (notes.length) notes.unshift('/note/');
  const pages = ['/', '/post/', ...(await allPosts()).map(url), '/tags/', ...tags, ...notes];
  const entries = pages.map((page) => `<url><loc>${new URL(page, import.meta.env.SITE)}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
