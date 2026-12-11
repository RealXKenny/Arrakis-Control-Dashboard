import { Skeleton, SkeletonCard } from '../../../components/ui/skeleton';

/**
 * The Portal's own loading outline: the hero band, the five glance tiles and the widget grid in their real places,
 * so the page fills in where it will appear instead of jumping from a generic grid. Purely presentational.
 */
export default function PortalLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading portal" data-workspace-loading="">
      <div className="portal-hero-skeleton" aria-hidden="true">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-3 h-10 w-80 max-w-full" />
      </div>
      <div className="portal-glance portal-glance-overlap" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className={`portal-glance-tile ${index === 0 ? 'portal-glance-character' : ''}`}>
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-12">
        <SkeletonCard lines={6} className="min-h-[22rem] md:col-span-2 xl:col-span-8" />
        <SkeletonCard lines={5} className="min-h-[22rem] xl:col-span-4" />
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonCard key={index} lines={2} className="xl:col-span-3" />
        ))}
        <SkeletonCard lines={6} className="min-h-72 md:col-span-2 xl:col-span-7" />
        <SkeletonCard lines={4} className="min-h-72 md:col-span-2 xl:col-span-5" />
      </div>
    </div>
  );
}
