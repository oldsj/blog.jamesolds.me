import { feed } from '../../lib/feed';
import { allPosts } from '../../lib/posts';

export const GET = async () => feed(await allPosts());
