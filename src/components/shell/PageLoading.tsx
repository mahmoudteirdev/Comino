/* The Suspense fallback for a route's dynamic body under Cache Components.

   Every authenticated screen reads the session (getCurrentUser → cookies), which
   is request-time data. The layout chrome — header and tab bar — is the static
   shell and paints instantly; this fills the content area while the per-viewer
   read streams in. A route drops it in via its `loading.tsx`, so the page's own
   data flow is untouched. */
export function PageLoading() {
  return (
    <main className="st-fade page-loading" aria-busy="true" aria-label="Loading">
      <span className="wf-skel page-loading-bar" style={{ width: '38%' }} />
      <span className="wf-skel page-loading-bar" style={{ width: '72%' }} />
      <span className="wf-skel page-loading-bar" style={{ width: '56%' }} />
    </main>
  );
}
