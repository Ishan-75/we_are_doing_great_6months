import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';

const siteUrl = process.env.VITE_SITE_URL ?? 'http://localhost:5173';
const surpriseRoot = path.join(process.cwd(), 'content', 'surprises');
const outputRoot = path.join(process.cwd(), 'public', 'qr');

await fs.mkdir(outputRoot, { recursive: true });
const entries = await fs.readdir(surpriseRoot);

for (const entry of entries) {
  if (!entry.endsWith('.md')) continue;
  const source = await fs.readFile(path.join(surpriseRoot, entry), 'utf8');
  const { data } = matter(source);
  if (!data.published || !data.slug) continue;
  const url = `${siteUrl.replace(/\/$/, '')}/surprise/${data.slug}`;
  const svg = renderToStaticMarkup(
    React.createElement(QRCodeSVG, {
      value: url,
      level: 'M',
      size: 512,
      bgColor: '#EDE3D4',
      fgColor: '#160E12',
      marginSize: 4,
    }),
  );
  await fs.writeFile(path.join(outputRoot, `${data.slug}.svg`), svg);
}

console.log(`Generated QR SVG files in ${outputRoot}.`);
