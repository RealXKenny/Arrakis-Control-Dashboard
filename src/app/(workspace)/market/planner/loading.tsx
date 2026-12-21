import { Skeleton } from '../../../../components/ui/skeleton';

export default function MarketPlannerLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading market planner">
      <Skeleton className="mb-10 h-16 w-64" />
      <Skeleton className="h-48 rounded-xl border border-sand-200/10" />
    </div>
  );
}
