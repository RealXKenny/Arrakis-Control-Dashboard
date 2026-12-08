/**
 * Shown the moment a sidebar link or page tab is clicked, while the page reads the Console on the server. Without it
 * the browser kept the old page on screen with no sign anything was happening until every read had finished.
 */
export default function WorkspaceLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading page">
      <div className="mb-3 h-4 w-32 animate-pulse rounded-md bg-sand-100/5" />
      <div className="mb-10 h-10 w-72 max-w-full animate-pulse rounded-md bg-sand-100/5" />
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index} className="h-48 animate-pulse rounded-xl border border-sand-200/10 bg-sand-100/[0.03]" />
        ))}
      </ul>
    </div>
  );
}
