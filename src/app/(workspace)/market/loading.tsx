export default function MarketLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading market">
      <div className="mb-10 h-16 w-64 animate-pulse bg-sand-100/5" />
      <div className="market-table-wrap">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-sand-200/10 px-3.5 py-2.5 last:border-0">
            <span className="size-12 shrink-0 animate-pulse rounded-md bg-sand-100/[0.05]" />
            <span className="h-4 w-1/3 animate-pulse rounded bg-sand-100/[0.05]" />
            <span className="ml-auto h-4 w-24 animate-pulse rounded bg-sand-100/[0.05]" />
          </div>
        ))}
      </div>
    </div>
  );
}
