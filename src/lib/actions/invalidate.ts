import 'server-only';

import { revalidateTag, updateTag } from 'next/cache';

/* Cache invalidation, behind one module.

   Next 16 has two on-demand APIs with different semantics:

   - `updateTag(tag)` expires an entry immediately and makes the next request wait
     for fresh data — read-your-own-writes. It requires cacheComponents and only
     works inside a Server Action, which is exactly where these are called.
   - `revalidateTag(tag, 'max')` is stale-while-revalidate: the next reader gets
     stale content while fresh content loads behind it.

   The distinction matters: posting a chat message or approving a request must be
   visible to its author on the very next render, not eventually. Those call
   `expire`. The trip catalogue can lag a moment and calls `refresh`. Every reader
   tags its data with the matching `cacheTag` (see src/lib/cache-tags.ts), so a
   write here is what makes that reader recompute. */

/** Read-your-own-writes: the actor must see this change immediately. */
export function expire(...tags: string[]): void {
  for (const tag of tags) updateTag(tag);
}

/** Stale-while-revalidate: a brief lag is acceptable. */
export function refresh(...tags: string[]): void {
  for (const tag of tags) revalidateTag(tag, 'max');
}
