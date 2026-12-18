import fs from 'node:fs/promises';
import path from 'node:path';
import {
  inferMemoryId,
  inferPhotoDate,
  inferPhotoId,
  MONTH_NAMES,
} from './content-utils.mjs';

const root = process.cwd();
const imgRoot = path.join(root, 'img');
const contentRoot = path.join(root, 'content');

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(fullPath)));
    else if (/\.(jpe?g|png|webp|avif)$/i.test(entry.name)) files.push(fullPath);
  }
  return files;
}

function yamlString(value) {
  return JSON.stringify(value);
}

async function ensureDir(directory) {
  await fs.mkdir(directory, { recursive: true });
}

const photoFiles = (await walk(imgRoot)).sort();
const byMonth = new Map();

for (const file of photoFiles) {
  const date = inferPhotoDate(file);
  const month = date.slice(0, 7);
  const photos = byMonth.get(month) ?? [];
  photos.push({ file, date });
  byMonth.set(month, photos);
}

await ensureDir(path.join(contentRoot, 'months'));
await ensureDir(path.join(contentRoot, 'memories'));
await ensureDir(path.join(contentRoot, 'songs'));
await ensureDir(path.join(contentRoot, 'surprises'));

const site = `---
anniversaryDate: null
hero:
  label: "A PRIVATE COLLECTION"
  headline: "Our memories"
  emphasis: "together"
  support: "A private world of our memories."
journey:
  intro: ""
  note: ""
epilogue:
  headline: ""
  note: ""
  closingLine: "Our story continues."
nav:
  memories: "Memories"
  journey: "Our Journey"
  epilogue: "Epilogue"
---
`;

await fs.writeFile(path.join(contentRoot, 'site.md'), site);

for (const [month, photos] of [...byMonth.entries()].sort()) {
  const monthNumber = Number(month.slice(5, 7));
  const title = `${MONTH_NAMES[monthNumber - 1]} 2026`;
  const cover = inferPhotoId(photos[0].file);
  const monthFile = `---
month: ${yamlString(month)}
published: true
title: ${yamlString(title)}
intro: ""
cover: ${yamlString(cover)}
---
`;
  await fs.writeFile(path.join(contentRoot, 'months', `${month}.md`), monthFile);

  photos.sort((a, b) => a.date.localeCompare(b.date));
  for (let index = 0; index < photos.length; index += 1) {
    const { file, date } = photos[index];
    const id = inferMemoryId(file);
    const photoId = inferPhotoId(file);
    const alt = `Photograph taken on ${date}`;
    const memoryFile = `---
id: ${yamlString(id)}
published: true
date: ${yamlString(date)}
order: ${index + 1}
title: ""
caption: ""
photos:
  - id: ${yamlString(photoId)}
    alt: ${yamlString(alt)}
    focus: { x: 50, y: 40 }
    lens: false
    layoutHint: auto
---
`;
    await fs.writeFile(
      path.join(contentRoot, 'memories', `${id}.md`),
      memoryFile,
    );
  }
}

console.log(`Seeded ${photoFiles.length} memories across ${byMonth.size} months.`);
