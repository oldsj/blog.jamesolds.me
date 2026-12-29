// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://blog.jamesolds.me',
  trailingSlash: 'always',
  markdown: { shikiConfig: { theme: 'github-light' } },
  // Addresses the Hugo site served. Each becomes a small page that forwards, so any host can serve it.
  redirects: {
    '/tutorial/gns3-hyper-v': '/post/gns3-hyper-v/',
    '/tutorial/bash-ubuntu-windows': '/post/bash-ubuntu-windows/',
    '/authors': '/',
    '/authors/jamesolds': '/',
    '/talk': '/',
    '/categories': '/',
    '/categories/development': '/', // it held two posts, and only one has the tag
  },
});
