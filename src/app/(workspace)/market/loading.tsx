import { Skeleton } from '../../../components/ui/skeleton';

export default function MarketLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading market">
      <Skeleton className="mb-10 h-16 w-64" />
      <div className="market-table-wrap">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-sand-200/10 px-3.5 py-2.5 last:border-0">
            <Skeleton className="size-12 shrink-0 rounded-md" />
            <Skeleton className="h-4 w-1/3 rounded" />
            <Skeleton className="ml-auto h-4 w-24 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
