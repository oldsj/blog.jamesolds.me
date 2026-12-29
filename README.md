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

## Add a note

A note is a few lines of text, without a title. It works from a phone:

1. Open https://github.com/oldsj/blog.jamesolds.me/new/main/content/note
2. Name the file after the day: `2026-01-31.md`. A second note that day is `2026-01-31-2.md`, then `-3`.
3. Type the text, in Markdown. There is no front matter: the file is only the text.
4. Tap **Commit changes**, straight to `main`. That asks for a release, like a post.

This repository is public, so a note can be read there as soon as it is committed, before it is on the site. The file's name is
the address, `/note/2026-01-31/`, and the feed's ID, so it never changes once the note is out. A wrong name, any front matter or an
empty file stops the build.

The front page shows the newest three, `/note/` all of them, and `/note/index.xml` is their feed. Without a note, none of these show.

## Release

Three kinds of merges to `main` ask for a release (`.github/workflows/release.yml`):

- a change to a post, in `content/post/`
- a change to a note, `content/note/*.md`
- a line in `.github/batch.md`, which says that a batch of other work is finished: one plain line for each batch, the newest on top.
  The first batch makes the file

Each one builds all of `main` and sends it to a release Worker. That makes a version which isn't live, and asks me. One tap puts
it live, and one more takes it back. Any other merge waits for the next of these three, so unfinished work stays off `main`.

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
