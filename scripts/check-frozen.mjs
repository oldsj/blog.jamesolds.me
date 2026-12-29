// Shows that the rewrite changed no post. Builds the last Hugo version of the site from git, builds this
// one, and compares them. Needs hugo. Run: npm run frozen
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HUGO = '5b7c421'; // the last commit of the Hugo site
// Old addresses let go on purpose, each with nothing behind it.
const DROPPED = [
  /^\/admin\//, // the Netlify editor, long unused
  /^\/css\//,
  /^\/media\//,
  /^\/authors\/jamesolds\/avatar\.jpg$/, // no page showed it
  /^\/(authors|authors\/jamesolds|talk|categories|categories\/development|tags)\/index\.xml$/, // feeds of lists, and one of two posts that are also in the main feed
];

const old = mkdtempSync(join(tmpdir(), 'hugo-'));
const failures = [];
const same = (what, a, b) => {
  if (a === b) return;
  let i = 0;
  while (a[i] === b[i]) i++;
  const near = (s) => JSON.stringify(s.slice(Math.max(0, i - 40), i + 60));
  failures.push(`${what}\n    was ${near(a)}\n    now ${near(b)}`);
};

const files = (dir, at = '/') =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name), `${at}${e.name}/`) : [`${at}${e.name}`],
  );
const page = (root, slug) => readFileSync(join(root, 'post', slug, 'index.html'), 'utf8');
const body = (raw) => raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n))
    .replace(/&(lt|gt|quot|nbsp|rsquo|lsquo|rdquo|ldquo|hellip|ndash|mdash);/g, (_, n) =>
      ({ lt: '<', gt: '>', quot: '"', nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', ndash: '–', mdash: '—' })[n],
    )
    .replaceAll('&amp;', '&');
/** What a reader sees of a post: its text, with runs of space as one and Hugo's code line numbers left out. */
const text = (html) =>
  decode(
    html
      .match(/<div class="post-content"[^>]*>([\s\S]*)<\/article>/)[1]
      .replace(/<span style="[^"]*user-select:none[^"]*">[^<]*<\/span>/g, '')
      .replace(/<[^>]+>/g, (tag) => (/^<\/?(span|a|code|em|strong)\b/.test(tag) ? '' : ' ')),
  )
    .replace(/\s+/g, ' ')
    .trim();
const all = (html, re) => [...html.matchAll(re)].map((m) => decode(m[1])).join('\n');
const article = (html) => html.match(/<article[\s\S]*<\/article>/)[0];

try {
  execFileSync('sh', ['-c', `git archive ${HUGO} | tar -x -C "$0"`, old]);
  execFileSync('hugo', ['--quiet', '-s', old, '-d', join(old, 'public')], { stdio: 'inherit' });
  execFileSync('npx', ['astro', 'build', '--silent'], { stdio: 'inherit' });
  const was = join(old, 'public');

  const slugs = readdirSync(join(was, 'post'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  for (const slug of slugs) {
    const at = `content/post/${slug}/index.md`;
    same(`${slug}: the body's bytes`, body(readFileSync(join(old, at), 'latin1')), body(readFileSync(at, 'latin1')));
    if (!existsSync(join('dist/post', slug, 'index.html'))) {
      failures.push(`${slug}: no page`);
      continue;
    }
    const [a, b] = [article(page(was, slug)), article(page('dist', slug))];
    same(`${slug}: the text`, text(a), text(b));
    same(`${slug}: the title`, all(a, /<h1[^>]*>([^<]*)/g), all(b, /<h1[^>]*>([^<]*)/g));
    const date = /([A-Z][a-z]+ \d{1,2}, \d{4})/;
    same(`${slug}: the date shown`, a.match(date)[1], b.match(date)[1]);
    same(`${slug}: the headings' anchors`, all(a, /<h[2-6] id="([^"]*)/g), all(b, /<h[2-6] id="([^"]*)/g));
    const links = (html) =>
      all(html, /<a href="([^"]*)/g).split('\n').map((l) => new URL(l, `https://blog.jamesolds.me/post/${slug}/`).href).join('\n');
    same(`${slug}: the links`, links(a), links(b));
    same(`${slug}: the pictures' count`, `${a.split('<img').length - 1}`, `${b.split('<img').length - 1}`);
  }

  const now = new Set(files('dist'));
  const addresses = files(was);
  for (const f of addresses) if (!now.has(f) && !DROPPED.some((re) => re.test(f))) failures.push(`${f}: gone`);
  for (const f of addresses.filter((f) => /\.(png|jpg|pdf)$/.test(f) && now.has(f)))
    if (!readFileSync(join(was, f)).equals(readFileSync(join('dist', f)))) failures.push(`${f}: a different file`);

  const [feedWas, feedNow] = [was, 'dist'].map((r) => readFileSync(join(r, 'index.xml'), 'utf8'));
  same("the feed's ids", all(feedWas, /<guid[^>]*>([^<]*)/g), all(feedNow, /<guid[^>]*>([^<]*)/g));
  const times = (x) => [...x.matchAll(/<pubDate>([^<]*)/g)].map((m) => Date.parse(m[1])).join('\n');
  same("the feed's times", times(feedWas), times(feedNow));

  if (failures.length) {
    console.error(`${failures.length} changed:\n  ${failures.join('\n  ')}`);
    process.exitCode = 1;
  } else console.log(`${slugs.length} posts unchanged, ${addresses.length} old addresses accounted for`);
} finally {
  rmSync(old, { recursive: true, force: true });
}
