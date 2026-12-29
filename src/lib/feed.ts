import rss from '@astrojs/rss';
import { address, midnight, text, type Note } from './notes';
import { site, summary, url, type Post } from './posts';

// Where the feed began. A feed reader knows a post by its guid, so guids keep this address even if the site
// moves. With new ones, every old post would show up again as new.
const FIRST_HOME = 'https://blog.jamesolds.me';

/** A whole post or note, for reading away from the site: full addresses, the original pictures, and no script. */
function content(html: string, path: string, image?: string): string {
  const page = new URL(path, import.meta.env.SITE);
  const picture = (src: string, alt: string) => `<img src="${src}" alt="${alt}">`;
  return (
    html
      // Astro leaves a picture's file and text here as escaped JSON, for the page to fill in.
      .replace(/<img __ASTRO_IMAGE_="([^"]*)"[^>]*>/g, (_, json) => {
        const { src, alt = '' } = JSON.parse(json.replaceAll('&quot;', '"').replaceAll('&amp;', '&'));
        return picture(src, alt.replaceAll('&', '&amp;').replaceAll('"', '&quot;'));
      })
      // A diagram is drawn by a script on the page. The post's own picture stands in for it.
      .replace(/<pre[^>]*data-language="mermaid"[\s\S]*?<\/pre>/g, (source) =>
        image ? picture(image, '') : source,
      )
      .replace(/<(?:a|img)\s[^>]*>/g, (tag) =>
        tag.replace(/(href|src)="([^"]*)"/, (_, name, to) => `${name}="${new URL(to, page)}"`),
      )
  );
}

const guid = (path: string) => `<guid isPermaLink="false">${FIRST_HOME}${path}</guid>`;

/** An RSS feed of posts, each in full. */
export const feed = (posts: Post[], title = site.title) =>
  rss({
    title,
    description: site.subtitle,
    site: import.meta.env.SITE,
    items: posts.map((post) => ({
      title: post.data.title,
      link: url(post),
      pubDate: new Date(post.data.date),
      description: summary(post, 600),
      content: content(post.rendered?.html ?? '', url(post), post.data.image),
      categories: post.data.tags,
      customData: guid(url(post)),
    })),
    customData: '<language>en-us</language>',
  });

/** An RSS feed of notes, each in full. A note has no title, and RSS doesn't ask for one. */
export const noteFeed = (notes: Note[]) =>
  rss({
    title: `Notes by ${site.title}`,
    description: site.subtitle,
    site: import.meta.env.SITE,
    items: notes.map((note) => ({
      link: address(note),
      pubDate: midnight(note),
      description: text(note, 600),
      content: content(note.rendered?.html ?? '', address(note)),
      customData: guid(address(note)),
    })),
    customData: '<language>en-us</language>',
  });
