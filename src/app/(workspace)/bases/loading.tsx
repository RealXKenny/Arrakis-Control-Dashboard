import { Skeleton } from '../../../components/ui/skeleton';

export default function BasesLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading bases">
      <Skeleton className="mb-10 h-16 w-72" />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index}>
            <Skeleton className="h-72 rounded-xl border border-sand-200/10" />
          </li>
        ))}
      </ul>
    </div>
  );
}
