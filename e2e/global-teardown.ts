import { loadEnvConfig } from '@next/env';
import postgres from 'postgres';

/* The E2E suite writes to the same database the unit tests and the seed use, so
   anything it creates has to go. Everything it writes carries the E2E_MARKER,
   which makes cleanup precise rather than a blunt delete-by-kind — that mistake
   already cost a seeded notification once.

   Packing is the exception: a tick is an update to a *seeded* aggregate, not a
   new marked row, so it cannot be found by marker and cleanup has to be a
   restore. Running this as both globalSetup and globalTeardown means a run
   killed mid-toggle repairs itself on the next one instead of leaving 5 / 10
   behind for the unit test that asserts exactly four ticks. */

export const E2E_MARKER = '[e2e]';

/** The four ticks the seed authors for Sam — "4 / 10 packed". */
const SEEDED_TICKS = ['p0', 'p1', 'p4', 'p6'];

export default async function resetE2eState() {
  loadEnvConfig(process.cwd());
  const url = process.env.DATABASE_URL;
  if (!url) return;

  const sql = postgres(url, { onnotice: () => {} });
  try {
    await sql`delete from join_requests where note like ${'%' + E2E_MARKER + '%'}`;
    await sql`delete from group_messages where body like ${'%' + E2E_MARKER + '%'}`;
    await sql`delete from route_comments where body like ${'%' + E2E_MARKER + '%'}`;
    await sql`delete from dm_messages where body like ${'%' + E2E_MARKER + '%'}`;
    await sql`delete from group_updates where body like ${'%' + E2E_MARKER + '%'}`;
    /* Remove any draft trips or [e2e]-marked trips created during test runs. */
    await sql`delete from trips where org_id = 'seawatch-ngo' and status = 'draft'`;
    await sql`delete from trips where name like ${'%' + E2E_MARKER + '%'}`;
    await sql`delete from bookings where trip_id in ('annapurna', 'mekong', 'patagonia', 'lisbon')`;
    /* Requests too: every request an E2E test makes carries the marker, but a
       run killed mid-flight can leave one behind, and the "one open request per
       trip" constraint would then reject the next run's first submission. */
    await sql`delete from join_requests where trip_id in ('annapurna', 'mekong', 'patagonia', 'lisbon')`;

    await sql`
      delete from packing_progress
      where item_id in (select id from packing_items where trip_id = 'turtle')`;
    await sql`
      insert into packing_progress (user_id, item_id, checked)
      select u.id, t.item_id, true
      from users u
      cross join unnest(${sql.array(SEEDED_TICKS)}::text[]) as t(item_id)
      where u.email = 'sam@rivera.co'`;

    /* The planner and favourites are Sam's own rows and start empty in the seed;
       the explore/planner specs add to them, and the "empty planner" assertion
       depends on that baseline. Same reasoning as packing — the state is shared
       because every actor still resolves to Sam — so restore rather than
       marker-delete. */
    await sql`
      delete from planner_items
      where user_id = (select id from users where email = 'sam@rivera.co')`;
    await sql`
      delete from favorites
      where user_id = (select id from users where email = 'sam@rivera.co')`;

    /* Notification switches back to the seed defaults (all on except marketing).
       The settings spec toggles one and restores it itself, but a run killed
       mid-toggle would otherwise leave Sam's preferences flipped. */
    await sql`
      update user_preferences set
        notify_requests = true,
        notify_messages = true,
        notify_route = true,
        notify_marketing = false
      where user_id = (select id from users where email = 'sam@rivera.co')`;
  } finally {
    await sql.end();
  }
}
