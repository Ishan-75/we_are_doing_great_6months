// Clean, balanced gallery block layout engine
// Ensures aligned rows (no awkward single-side staggers or mismatched aspect pairs).
// Input photos must already be sorted by `order`.
export function buildBlocks(photos) {
  const blocks = [];

  for (let i = 0; i < photos.length; ) {
    const p = photos[i];
    const ratio = p.height ? p.width / p.height : 0.75;
    const isLandscape = ratio >= 1.15;
    const next = photos[i + 1];
    const nextRatio = next?.height ? next.width / next.height : 0.75;
    const nextIsLandscape = next ? nextRatio >= 1.15 : false;

    if (p.layoutHint && p.layoutHint !== 'auto') {
      if (p.layoutHint === 'pair' && next) {
        blocks.push({
          kind: isLandscape ? 'landscape-pair' : 'portrait-pair',
          items: [p, next],
        });
        i += 2;
      } else {
        const mapped = p.layoutHint === 'offset' ? 'wide' : p.layoutHint;
        blocks.push({ kind: mapped, items: [p] });
        i += 1;
      }
    } else if (next && isLandscape && nextIsLandscape) {
      blocks.push({ kind: 'landscape-pair', items: [p, next] });
      i += 2;
    } else if (next && !isLandscape && !nextIsLandscape) {
      blocks.push({ kind: 'portrait-pair', items: [p, next] });
      i += 2;
    } else if (isLandscape) {
      blocks.push({ kind: 'wide', items: [p] });
      i += 1;
    } else {
      blocks.push({ kind: 'full', items: [p] });
      i += 1;
    }
  }

  return blocks;
}
