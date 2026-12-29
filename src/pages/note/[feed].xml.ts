// /note/index.xml. The name is a parameter so that with no notes there is no feed.
import { noteFeed } from '../../lib/feed';
import { allNotes } from '../../lib/notes';

export const getStaticPaths = async () => ((await allNotes()).length ? [{ params: { feed: 'index' } }] : []);

export const GET = async () => noteFeed(await allNotes());
