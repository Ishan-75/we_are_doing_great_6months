import { useParams } from 'react-router';
import SurpriseTemplate from '@/components/surprises/SurpriseTemplate';
import NotFound from '@/pages/NotFound';
import surpriseData from '@/data/surprises.generated.json';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const surpriseMap = new Map((surpriseData.surprises ?? []).map((item) => [item.slug, item]));
const songMap = new Map((surpriseData.songs ?? []).map((song) => [song.id, song]));

export default function Surprise() {
  const { slug } = useParams();
  // Neutral title (no spoilers in browser history / link previews)
  useDocumentTitle('');

  const surprise = slug ? surpriseMap.get(slug) : null;
  if (!surprise) return <NotFound />;

  const song = surprise.song ? songMap.get(surprise.song) ?? null : null;

  return (
    <main id="main-content" className="min-h-svh bg-midnight text-warm-ivory">
      <SurpriseTemplate surprise={surprise} song={song} />
    </main>
  );
}
