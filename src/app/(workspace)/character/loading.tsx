import { Skeleton, SkeletonCard } from '../../../components/ui/skeleton';

/** The character page's loading outline: the name, then its two columns of stat cards. Purely presentational. */
export default function CharacterLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading character" data-workspace-loading="">
      <Skeleton className="mb-3 h-4 w-28" />
      <Skeleton className="mb-8 h-10 w-72 max-w-full" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid content-start gap-6">
          <SkeletonCard lines={6} className="min-h-72" />
          <SkeletonCard lines={4} />
          <SkeletonCard lines={6} className="min-h-72" />
        </div>
        <div className="grid content-start gap-6">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={2} />
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      </div>
    </div>
  );
}
