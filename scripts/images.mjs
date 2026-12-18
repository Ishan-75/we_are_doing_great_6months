import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { inferPhotoId } from './content-utils.mjs';

const root = process.cwd();
const sourceRoot = path.join(root, 'img');
const outputRoot = path.join(root, 'public', 'img');
const manifestPath = path.join(root, 'src', 'data', 'images.manifest.json');

const WIDTHS = [480, 960, 1600];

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

function hash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 8);
}

async function dominantColor(buffer) {
  const { data, info } = await sharp(buffer)
    .rotate()
    .resize(1, 1, { fit: 'cover' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return `#${Buffer.from(data).toString('hex', 0, info.channels)}`;
}

async function lqip(buffer) {
  const output = await sharp(buffer)
    .rotate()
    .resize(16, 16, { fit: 'inside' })
    .blur(1)
    .webp({ quality: 35 })
    .toBuffer();
  return `data:image/webp;base64,${output.toString('base64')}`;
}

async function writeVariants(buffer, stem, hashValue) {
  const files = {};
  let displayWidth = 0;
  let displayHeight = 0;

  for (const width of WIDTHS) {
    const resize = { width, withoutEnlargement: true };
    const avifName = `${stem}.${hashValue}-${width}.avif`;
    const webpName = `${stem}.${hashValue}-${width}.webp`;

    // sharp strips EXIF/GPS by default when withMetadata() is not called
    const avifInfo = await sharp(buffer)
      .rotate()
      .resize(resize)
      .avif({ quality: 58, effort: 4 })
      .toFile(path.join(outputRoot, avifName));

    await sharp(buffer)
      .rotate()
      .resize(resize)
      .webp({ quality: 78 })
      .toFile(path.join(outputRoot, webpName));

    if (width === 1600) {
      displayWidth = avifInfo.width;
      displayHeight = avifInfo.height;
    }

    files[String(width)] = {
      avif: `/img/${avifName}`,
      webp: `/img/${webpName}`,
    };
  }

  return { files, displayWidth, displayHeight };
}

await fs.mkdir(outputRoot, { recursive: true });
await fs.mkdir(path.dirname(manifestPath), { recursive: true });

let previous = {};
try {
  previous = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
} catch {
  previous = {};
}

const manifest = {};
const files = (await walk(sourceRoot)).sort();
let processed = 0;
let skipped = 0;

for (const file of files) {
  const buffer = await fs.readFile(file);
  const masterHash = hash(buffer);
  const id = inferPhotoId(file);
  const existing = previous[id];

  if (existing?.masterHash === masterHash) {
    // Also verify the referenced files still exist on disk
    const firstFile = existing.files?.['960']?.webp;
    let exists = false;
    if (firstFile) {
      try {
        await fs.access(path.join(root, 'public', firstFile.replace(/^\//, '')));
        exists = true;
      } catch {
        exists = false;
      }
    }
    if (exists) {
      manifest[id] = existing;
      skipped += 1;
      continue;
    }
  }

  const stem = path
    .basename(file, path.extname(file))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const { files: variants, displayWidth, displayHeight } = await writeVariants(
    buffer,
    stem,
    masterHash,
  );

  manifest[id] = {
    masterHash,
    width: displayWidth,
    height: displayHeight,
    dominant: await dominantColor(buffer),
    lqip: await lqip(buffer),
    files: variants,
  };
  processed += 1;
  console.log(`Processed ${id} (${displayWidth}x${displayHeight})`);
}

await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `Images manifest ready: ${files.length} total (${processed} processed, ${skipped} unchanged).`,
);
