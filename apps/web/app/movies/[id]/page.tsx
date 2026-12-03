import { Suspense } from 'react';
import { SEED_MOVIES } from '@cine-hub/api';
import { MovieDetailClient } from '@/components/movies/MovieDetailClient';

export function generateStaticParams() {
  return SEED_MOVIES.slice(0, 10).map((m) => ({ id: m.id }));
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="h-44 rounded-2xl ch-card animate-pulse" />}>
      <MovieDetailClient movieId={id} />
    </Suspense>
  );
}
