import rawContent from '@/data/content.generated.json';
import manifest from '@/data/images.manifest.json';
import { formatMonthLabel, formatMonthName, formatMonthShort } from '@/lib/dates';

export const site = rawContent.site ?? {};
export const songs = rawContent.songs ?? [];

const songById = new Map(songs.map((song) => [song.id, song]));

export const allMemories = (rawContent.memories ?? []).filter((m) => m.published !== false);

// Build chapters only for months that contain at least one published memory
export const chapters = (rawContent.months ?? [])
  .map((month) => {
    const items = allMemories
      .filter((m) => String(m.date).startsWith(month.month))
      .sort(
        (a, b) =>
          (a.order ?? 0) - (b.order ?? 0) ||
          String(a.date).localeCompare(String(b.date)) ||
          String(a.id).localeCompare(String(b.id)),
      );
    return {
      ...month,
      title: month.title?.trim() || formatMonthLabel(month.month),
      name: formatMonthName(month.month),
      shortLabel: formatMonthShort(month.month),
      memories: items,
      count: items.length,
      photoCount: items.reduce((sum, m) => sum + (m.photos?.length ?? 0), 0),
      storyCount: items.filter((m) => Boolean(m.body?.trim())).length,
      cover:
        month.cover && manifest[month.cover]
          ? month.cover
          : items.find((m) => m.photos?.[0]?.id && manifest[m.photos[0].id])?.photos?.[0]?.id ?? null,
    };
  })
  .filter((chapter) => chapter.count > 0)
  .map((chapter, index) => ({
    ...chapter,
    number: String(index + 1).padStart(2, '0'),
  }));

export const chaptersByKey = new Map(chapters.map((c) => [c.month, c]));

export function getChapter(monthKey) {
  return chaptersByKey.get(monthKey) ?? null;
}

export function getMemory(monthKey, memoryId) {
  const chapter = getChapter(monthKey);
  if (!chapter) return null;
  const index = chapter.memories.findIndex((m) => m.id === memoryId);
  if (index === -1) return null;
  const memory = chapter.memories[index];
  return {
    memory,
    chapter,
    index,
    total: chapter.memories.length,
    prev: index > 0 ? chapter.memories[index - 1] : null,
    next: index < chapter.memories.length - 1 ? chapter.memories[index + 1] : null,
    song: memory.song ? songById.get(memory.song) ?? null : null,
  };
}

export function getMemoryById(memoryId) {
  for (const chapter of chapters) {
    const memory = chapter.memories.find((m) => m.id === memoryId);
    if (memory) return { memory, chapter };
  }
  return null;
}

export function getSong(songId) {
  return songId ? songById.get(songId) ?? null : null;
}

export function getImageMeta(photoId) {
  return photoId ? manifest[photoId] ?? null : null;
}

export function getPhotoSrc(photoId, width = '960', format = 'webp') {
  const meta = getImageMeta(photoId);
  if (!meta) return '';
  return (
    meta.files?.[width]?.[format] ??
    meta.files?.['960']?.[format] ??
    meta.files?.['480']?.webp ??
    ''
  );
}

export function getChapterGalleryPhotos(chapter) {
  if (!chapter) return [];
  const photos = [];
  for (const memory of chapter.memories) {
    (memory.photos ?? []).forEach((photo, idx) => {
      const meta = getImageMeta(photo.id);
      if (!meta) return;
      photos.push({
        ...photo,
        key: `${memory.id}-${idx}`,
        memoryId: memory.id,
        monthKey: chapter.month,
        date: memory.date,
        title: memory.title || '',
        caption: memory.caption || '',
        hasStory: Boolean(memory.body?.trim()),
        hasSong: Boolean(memory.song),
        surprise: idx === 0 ? memory.surprise ?? null : null,
        width: meta.width,
        height: meta.height,
        dominant: meta.dominant,
        lqip: meta.lqip,
      });
    });
  }
  return photos;
}

export function getChapterTextMemories(chapter) {
  if (!chapter) return [];
  return chapter.memories.filter(
    (memory) =>
      (!memory.photos || memory.photos.length === 0) &&
      Boolean(memory.body?.trim() || memory.caption?.trim() || memory.title?.trim()),
  );
}

export function getWallTiles(limit = 18) {
  const tiles = [];
  // Spread picks evenly across chapters so the wall represents the full year
  const maxPerMonth = Math.max(1, Math.ceil(limit / Math.max(1, chapters.length)));
  for (let round = 0; round < maxPerMonth && tiles.length < limit; round += 1) {
    for (const chapter of chapters) {
      if (tiles.length >= limit) break;
      const memory = chapter.memories[round];
      const photo = memory?.photos?.[0];
      if (!memory || !photo) continue;
      const src = getPhotoSrc(photo.id, '480', 'webp');
      if (!src) continue;
      tiles.push({
        id: memory.id,
        photoId: photo.id,
        image: src,
        alt: photo.alt,
        title: memory.title || chapter.title,
        href: `/memories/${chapter.month}/${memory.id}`,
      });
    }
  }
  return tiles;
}

export const stats = {
  months: chapters.length,
  moments: allMemories.length,
  songs: (rawContent.songs ?? []).length,
};
