/* Long lists show their newest PAGE_SIZE rows and grow by that much each time
   "Load older" raises `?show=`. A growing count rather than a cursor, so the
   chat's periodic refresh keeps everything already on screen. */
export const PAGE_SIZE = 50;

/** Reads `?show=`, rounded up to whole pages so stray values share a cache entry. */
export function shownCount(param: string | string[] | undefined): number {
  const n = Number(param);
  if (!(n > PAGE_SIZE)) return PAGE_SIZE;
  return Math.ceil(Math.min(n, 10_000) / PAGE_SIZE) * PAGE_SIZE;
}
