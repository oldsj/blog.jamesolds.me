import type { APIRoute } from 'astro';
import { feed } from '../../../lib/feed';
import { allTags, site } from '../../../lib/posts';

export const getStaticPaths = async () =>
  [...(await allTags())].map(([tag, posts]) => ({ params: { tag }, props: { posts } }));

export const GET: APIRoute = ({ params, props }) => feed(props.posts, `${params.tag} on ${site.title}`);
