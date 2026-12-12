/* The shape the console page hands its shell and sections.

   Derived from the DAL aggregator rather than restated, so a change to a reader
   is a compile error here instead of a silent mismatch. */

import type { getConsoleData } from '@/lib/dal/organizer';

export type ConsoleData = Awaited<ReturnType<typeof getConsoleData>>;
