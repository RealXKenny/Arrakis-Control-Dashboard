/**
 * Shown the moment a sidebar link or page tab is clicked, while the page reads the Console on the server. Without it
 * the browser kept the old page on screen with no sign anything was happening until every read had finished.
 * Without JavaScript the streamed page never replaces this outline, so a <noscript> style hides the outline and shows
 * the streamed page (React leaves it in hidden `S:` segments at the end of the body). Tailwind's `[hidden]` rule is an
 * !important rule in its `base` layer, so this one sits in the earlier `theme` layer, where !important wins.
 */
const NO_SCRIPT_STYLE =
  '@layer theme{[data-workspace-loading]{display:none!important}div[hidden][id^="S:"]{display:block!important}}';

export default function WorkspaceLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading page" data-workspace-loading="">
      <noscript>
        <style>{NO_SCRIPT_STYLE}</style>
      </noscript>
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
