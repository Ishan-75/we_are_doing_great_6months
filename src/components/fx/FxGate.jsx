import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { useEffectsTier } from '@/hooks/useEffectsTier';

const RANK = { off: 0, lite: 1, full: 2 };

class FxErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    // Gracefully fall back to static markup when WebGL/effects fail
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}

export default function FxGate({
  minTier = 'lite',
  fallback = null,
  rootMargin = '200px',
  className = '',
  pauseWhenHidden = true,
  eager = false,
  children,
}) {
  const tier = useEffectsTier();
  const ref = useRef(null);
  const [near, setNear] = useState(eager);
  const [hidden, setHidden] = useState(
    () => pauseWhenHidden && typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    if (eager) {
      setNear(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [eager, rootMargin]);

  useEffect(() => {
    if (!pauseWhenHidden || typeof document === 'undefined') return undefined;
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [pauseWhenHidden]);

  const allowed = RANK[tier] >= RANK[minTier];
  const shouldMount = allowed && near && !hidden;

  return (
    <div ref={ref} className={className}>
      {shouldMount ? (
        <FxErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>{children}</Suspense>
        </FxErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
