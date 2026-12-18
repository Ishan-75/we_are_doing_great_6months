import { useNavigate } from 'react-router';
import { QRCodeSVG } from 'qrcode.react';

const SITE_URL = (import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');

export default function HiddenQR({ slug, plateLabel = '', size = 128, className = '' }) {
  const navigate = useNavigate();
  if (!slug) return null;

  const url = `${SITE_URL}/surprise/${slug}`;

  // Plan B (Part 9.1): double-tap / double-click opens the same route so a single-phone reader is never stuck.
  const openSurprise = () => navigate(`/surprise/${slug}`);

  return (
    <figure
      onDoubleClick={openSurprise}
      className={`inline-flex flex-col items-start gap-2 border border-light-outline-variant bg-warm-ivory p-2.5 text-light-on-surface ${className}`}
    >
      <div style={{ background: '#EDE3D4', padding: 8 }}>
        <QRCodeSVG
          value={url}
          size={Math.max(112, size)}
          level="M"
          bgColor="#EDE3D4"
          fgColor="#160E12"
          marginSize={0}
        />
      </div>
      {plateLabel ? (
        <figcaption className="font-label text-label-sm uppercase text-light-secondary">
          {plateLabel}
        </figcaption>
      ) : null}
    </figure>
  );
}
