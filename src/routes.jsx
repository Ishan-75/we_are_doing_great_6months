import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';

const Chapters = lazy(() => import('@/pages/Chapters'));
const Month = lazy(() => import('@/pages/Month'));
const Memory = lazy(() => import('@/pages/Memory'));
const Epilogue = lazy(() => import('@/pages/Epilogue'));
const Surprise = lazy(() => import('@/pages/Surprise'));

function RouteFallback() {
  return (
    <div
      className="flex min-h-svh items-center justify-center bg-midnight text-dusty-neutral"
      role="status"
      aria-live="polite"
    >
      <span className="font-label text-label-sm uppercase">Loading</span>
    </div>
  );
}

export default function AppRoutes() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="route-fade">
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/memories" element={<Chapters />} />
          <Route path="/memories/:month" element={<Month />} />
          <Route path="/memories/:month/:id" element={<Memory />} />
          <Route path="/epilogue" element={<Epilogue />} />
          <Route path="/surprise/:slug" element={<Surprise />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
}
