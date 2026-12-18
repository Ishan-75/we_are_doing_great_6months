import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';

const root = process.cwd();
const contentRoot = path.join(root, 'content');
const manifestPath = path.join(root, 'src', 'data', 'images.manifest.json');
const errors = [];

const SAMPLE_STRINGS = [
  'Morning light at the corner table',
  'Golden hour walk',
  'Between the shelves',
  'Rain on the glass',
  'A Lovely Shopping',
  'Quiet mornings, unhurried walks',
  'La Vie En Rose',
  'Clair de Lune',
  'FOUND MOMENT',
  'Just for the two of us.',
  'A PRIVATE NOTE',
];

const SECRET_PATTERN =
  /\b(sk-[a-z0-9]{16,}|ghp_[a-z0-9]{20,}|AKIA[0-9A-Z]{16}|secret[_ -]?key|api[_ -]?key|private[_ -]?key)\b/i;
const PLACEHOLDER_PATTERN = /\[\s+[^\]]*\]|\bLorem\s+ipsum\b|\bLorem\b/i;
const COUNTDOWN_PATTERN = /\b(days left|countdown|days until|days to go)\b/i;

async function walk(directory) {
  let entries = [];
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name === '_samples') continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(fullPath)));
    else if (entry.name.endsWith('.md')) files.push(fullPath);
  }
  return files;
}

let manifest = null;
try {
  manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
} catch {
  manifest = null;
}

const files = await walk(contentRoot);
const parsed = [];

for (const file of files) {
  const source = await fs.readFile(file, 'utf8');
  const document = matter(source);
  const rel = path.relative(root, file);
  parsed.push({ file, rel, data: document.data, body: document.content });

  if (SECRET_PATTERN.test(source)) {
    errors.push(`${rel} contains secret-like token text.`);
  }
  if (PLACEHOLDER_PATTERN.test(document.content) || PLACEHOLDER_PATTERN.test(JSON.stringify(document.data))) {
    errors.push(`${rel} contains placeholder bracket or Lorem text.`);
  }
  for (const sample of SAMPLE_STRINGS) {
    if (source.includes(sample)) {
      errors.push(`${rel} contains sample mock copy: "${sample}".`);
    }
  }
}

const siteDoc = parsed.find(({ rel }) => rel === path.join('content', 'site.md'));
const memories = parsed.filter(({ file }) => file.includes(`${path.sep}memories${path.sep}`));
const months = parsed.filter(({ file }) => file.includes(`${path.sep}months${path.sep}`));
const songs = parsed.filter(({ file }) => file.includes(`${path.sep}songs${path.sep}`));
const surprises = parsed.filter(({ file }) => file.includes(`${path.sep}surprises${path.sep}`));

if (siteDoc && !siteDoc.data.anniversaryDate) {
  const siteText = JSON.stringify(siteDoc.data) + ' ' + siteDoc.body;
  if (COUNTDOWN_PATTERN.test(siteText)) {
    errors.push('content/site.md references a countdown while anniversaryDate is null.');
  }
}

const songIds = new Set(songs.map(({ data }) => data.id).filter(Boolean));
const surpriseSlugs = new Set();

for (const { rel, data } of surprises) {
  if (!data.slug) continue;
  if (surpriseSlugs.has(data.slug)) {
    errors.push(`${rel} duplicates surprise slug "${data.slug}".`);
  }
  if (/^(memory|song|photo|letter)-\d+$/i.test(data.slug)) {
    errors.push(`${rel} uses a guessable surprise slug "${data.slug}".`);
  }
  surpriseSlugs.add(data.slug);
}

for (const { rel, data, body } of memories) {
  if (!data.published) continue;
  const hasPhotos = Array.isArray(data.photos) && data.photos.length > 0;
  const hasText = Boolean(body?.trim() || data.caption?.trim() || data.title?.trim());
  if (!hasPhotos && !hasText) {
    errors.push(`${rel} has neither photos nor text.`);
  }
  for (const photo of data.photos ?? []) {
    if (!photo.alt?.trim()) {
      errors.push(`${rel} has a photo without alt text.`);
    }
    if (manifest && photo.id && !manifest[photo.id]) {
      errors.push(`${rel} references missing photo id "${photo.id}".`);
    }
  }
  if (data.song && !songIds.has(data.song)) {
    errors.push(`${rel} references a missing song "${data.song}".`);
  }
  if (data.surprise?.slug && !surpriseSlugs.has(data.surprise.slug)) {
    errors.push(`${rel} references a missing surprise "${data.surprise.slug}".`);
  }
}

for (const { rel, data } of months) {
  if (!data.published) continue;
  const hasMemory = memories.some(
    ({ data: memory }) =>
      memory.published && String(memory.date ?? '').slice(0, 7) === data.month,
  );
  if (!hasMemory) {
    errors.push(`${rel} is published but has no published memories.`);
  }
}

if (errors.length) {
  console.error('Content lint failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Content lint passed (${files.length} files).`);
