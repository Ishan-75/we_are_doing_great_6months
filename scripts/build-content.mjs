import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';

const root = process.cwd();
const contentRoot = path.join(root, 'content');
const outputMain = path.join(root, 'src', 'data', 'content.generated.json');
const outputSurprises = path.join(root, 'src', 'data', 'surprises.generated.json');

function parseSpotifyInput(song) {
  const raw = String(song.spotifyCode || song.spotifyTrackId || '').trim();
  if (!raw) return { spotifyType: 'track', spotifyTrackId: '' };

  // Matches embed iframe src or regular open.spotify.com URLs (track / album / playlist)
  const urlMatch = raw.match(
    /open\.spotify\.com\/(?:embed\/)?(track|album|playlist)\/([A-Za-z0-9]+)/i,
  );
  if (urlMatch) {
    return {
      spotifyType: urlMatch[1].toLowerCase(),
      spotifyTrackId: urlMatch[2],
    };
  }

  // Matches spotify:track:<id> URI
  const uriMatch = raw.match(/spotify:(track|album|playlist):([A-Za-z0-9]+)/i);
  if (uriMatch) {
    return {
      spotifyType: uriMatch[1].toLowerCase(),
      spotifyTrackId: uriMatch[2],
    };
  }

  // Plain alphanumeric Spotify ID
  const idMatch = raw.match(/^[A-Za-z0-9]{15,30}$/);
  if (idMatch) {
    return {
      spotifyType: song.spotifyType || 'track',
      spotifyTrackId: raw,
    };
  }

  return { spotifyType: 'track', spotifyTrackId: '' };
}

async function readMarkdown(relativePath) {
  const source = await fs.readFile(path.join(contentRoot, relativePath), 'utf8');
  const parsed = matter(source);
  return { ...parsed.data, body: parsed.content.trim() };
}

async function readCollection(name) {
  const directory = path.join(contentRoot, name);
  let entries = [];
  try {
    entries = await fs.readdir(directory);
  } catch {
    return [];
  }
  const items = [];
  for (const entry of entries) {
    if (!entry.endsWith('.md')) continue;
    items.push(await readMarkdown(path.join(name, entry)));
  }
  return items;
}

const site = await readMarkdown('site.md');
const months = await readCollection('months');
const memories = await readCollection('memories');
const rawSongs = await readCollection('songs');
const surprises = await readCollection('surprises');

const songs = rawSongs.map((song) => {
  const parsed = parseSpotifyInput(song);
  return {
    id: song.id,
    title: song.title || '',
    artist: song.artist || '',
    spotifyType: parsed.spotifyType,
    spotifyTrackId: parsed.spotifyTrackId,
  };
});

const publishedMemories = memories
  .filter((memory) => memory.published)
  .sort(
    (a, b) =>
      String(a.date).localeCompare(String(b.date)) ||
      (a.order ?? 0) - (b.order ?? 0) ||
      String(a.id).localeCompare(String(b.id)),
  );

// Only months that are published AND actually have at least one published memory
const publishedMonths = months
  .filter(
    (month) =>
      month.published &&
      publishedMemories.some((memory) => String(memory.date).startsWith(month.month)),
  )
  .sort((a, b) => String(a.month).localeCompare(String(b.month)));

// Surprises are kept out of the main bundle so hidden routes are not listed there.
const generatedMain = {
  site,
  months: publishedMonths,
  memories: publishedMemories,
  songs,
};

const generatedSurprises = {
  surprises: surprises.filter((surprise) => surprise.published),
  songs,
};

await fs.mkdir(path.dirname(outputMain), { recursive: true });
await fs.writeFile(outputMain, `${JSON.stringify(generatedMain, null, 2)}\n`);
await fs.writeFile(outputSurprises, `${JSON.stringify(generatedSurprises, null, 2)}\n`);

console.log(
  `Generated content: ${generatedMain.months.length} months, ${generatedMain.memories.length} memories, ${generatedMain.songs.length} songs, ${generatedSurprises.surprises.length} surprises (split chunk).`,
);
