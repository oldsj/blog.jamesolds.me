# blog.jamesolds.me

My blog. A static site built with [Astro](https://astro.build), with no JavaScript except on a page that holds a diagram.

## Run it

Needs Node 24 (`.nvmrc`).

```sh
npm ci
npm run dev      # http://localhost:4321
npm run check    # types
npm run build    # writes dist/
```

## Add a post

One folder per post, with its pictures beside it: `content/post/<slug>/index.md`. The folder's name is the address and the
feed's ID, so it never changes once the post is out.

```yaml
---
title: "The title"
date: "2026-01-31T20:00:00-05:00" # quoted, with its offset
summary: "One or two sentences, shown at the top of the post." # optional
tags: [kubernetes, home-lab] # optional: lowercase letters, digits and hyphens
image: diagram.png # optional: the card's picture, from the same folder
---
```

An unknown field stops the build. There are no drafts: this repository is public, so a draft stays out of it.

## Release

Two kinds of merges to `main` ask for a release (`.github/workflows/release.yml`):

- a change to a post, in `content/post/`
- a line in `.github/batch.md`, which says that a batch of other work is finished: one plain line for each batch, the newest on top.
  The first batch makes the file

Either one builds all of `main` and sends it to a release Worker. That makes a version which isn't live, and asks me. One tap puts
it live, and one more takes it back. Any other merge waits for the next of these two, so unfinished work stays off `main`.

A pull request only checks that the site builds. A post with a mistake stops the build, and the site stays as it was. There is no
key in this repository or in its settings.

The site is on the Cloudflare Worker `blog`. A release brings only pages: settings, such as `not_found_handling`, stay as they are on
the live Worker, and `wrangler.jsonc` doesn't change them.

### The feed

`/index.xml` holds every post in full, and people subscribe to `https://blog.jamesolds.me/index.xml`. That address has to go on
answering, also if the site moves to another domain. The posts' IDs in the feed stay as they are (`src/lib/feed.ts`), so nobody sees
an old post twice.

### The old posts

The site was built with Hugo until December 2026. `npm run frozen` builds that version from git and this one, and shows that no post,
address or feed ID changed. It needs `hugo`.
