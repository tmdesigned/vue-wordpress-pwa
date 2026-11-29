// Reads markdown from content/, writes the card catalog to src/content/card-catalog.json,
// and copies non-draft markdown into public/content/ so Vite serves it at /content/...
// Run automatically before the build (see package.json "prebuild"/"serve").
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const ROOT = path.join(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const PUBLIC_CONTENT_DIR = path.join(ROOT, 'public', 'content');
const OUT_FILE = path.join(ROOT, 'src', 'content', 'card-catalog.json');

function readMarkdownDir(dir) {
  const full = path.join(CONTENT_DIR, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = fs.readFileSync(path.join(full, f), 'utf8');
      const { data } = matter(raw);
      return { file: f, data, raw };
    });
}

function formatDate(value) {
  const d = new Date(value);
  return isNaN(d.getTime()) ? '' : d.toISOString();
}

function slugFor({ file, data }) {
  return data.slug || file.replace(/\.md$/, '');
}

// Metadata for one post. `file` is the URL the client fetches the full markdown from.
function toCard(entry, dir) {
  const { data } = entry;
  const slug = slugFor(entry);
  return {
    slug,
    title: data.title || slug,
    date: formatDate(data.date),
    excerpt: data.excerpt || '',
    featured_image: data.image || '',
    tags: data.tags || [],
    file: `/content/${dir}/${entry.file}`,
  };
}

function toPage(entry) {
  const slug = slugFor(entry);
  return { slug, title: entry.data.title || slug, file: `/content/pages/${entry.file}` };
}

function buildCards(entries) {
  return entries
    .filter((e) => !e.data.draft)
    .map((e) => toCard(e, 'posts'))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

function buildPages(entries) {
  return entries.filter((e) => !e.data.draft).map(toPage);
}

// Copy each published markdown file into public/content/<dir>/ so it ships in dist.
function copyMarkdown(entries, dir) {
  const out = path.join(PUBLIC_CONTENT_DIR, dir);
  fs.mkdirSync(out, { recursive: true });
  entries
    .filter((e) => !e.data.draft)
    .forEach((e) => fs.writeFileSync(path.join(out, e.file), e.raw));
}

function build() {
  const postEntries = readMarkdownDir('posts');
  const pageEntries = readMarkdownDir('pages');

  const cards = buildCards(postEntries);
  const pages = buildPages(pageEntries);

  fs.rmSync(PUBLIC_CONTENT_DIR, { recursive: true, force: true });
  copyMarkdown(postEntries, 'posts');
  copyMarkdown(pageEntries, 'pages');

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify({ posts: cards, pages }, null, 2));
  console.log(`card catalog: ${cards.length} posts, ${pages.length} pages -> src/content/card-catalog.json`);
}

if (require.main === module) {
  build();
}

module.exports = { formatDate, toCard, toPage, buildCards, buildPages, readMarkdownDir };
