// Serves each post's pictures at the address the Hugo site gave them, beside the optimized copies
// its page uses. Links and social cards elsewhere point here.
import { readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';

const pictures = Object.keys(import.meta.glob('/content/post/*/*.{png,jpg,jpeg,gif,webp,svg}'));

export const getStaticPaths = () =>
  pictures.map((path) => {
    const [slug, file] = path.split('/').slice(-2);
    return { params: { slug, file }, props: { path } };
  });

export const GET: APIRoute = async ({ props }) => new Response(new Uint8Array(await readFile(`.${props.path}`)));
