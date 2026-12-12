import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/dal/auth';
import {
  getExpenses,
  getGroupMedia,
  getGroupMessages,
  getGroupUpdates,
  getMembers,
  getMyTripStandings,
  getPackingProgress,
  getPendingRequests,
  getRouteComments,
  getRouteDecision,
  getRouteProposals,
  getRouteVotes,
} from '@/lib/dal/groups';
import {
  getItinerary,
  getPackingTemplate,
  getRoutes,
  getStops,
  getTrip,
  getTripDetail,
  getTripDocs,
  getTripMeta,
} from '@/lib/dal/trips';
import { routes } from '@/lib/routes';
import { GroupScreen } from './GroupScreen';

export const metadata: Metadata = {
  title: 'Your group — Camino',
  description: 'Chat, route, itinerary, packing and shared expenses for your trip.',
};

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const trip = await getTrip(id);
  if (!trip) notFound();

  const actor = await getCurrentUser();
  const standings = await getMyTripStandings(actor.id);
  const isMember = standings[id] === 'member';

  /* Group chat, shared expenses, documents, and member lists are private to
     confirmed participants and platform admins. */
  if (!isMember && actor.role !== 'admin') {
    return (
      <main className="st-fade" style={{ maxWidth: 520, margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
        <div className="card" style={{ padding: 36 }}>
          <span className="tag tag-neutral" style={{ marginBottom: 14, display: 'inline-block' }}>
            Members only
          </span>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, margin: '0 0 10px' }}>
            Join {trip.name} to access the group
          </h1>
          <p style={{ color: 'var(--color-neutral-600)', fontSize: 15, margin: '0 0 22px', lineHeight: 1.5 }}>
            Group chat, route voting, packing lists, and shared expenses unlock once the organizer approves your request.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={routes.tripRequest(id)} className="btn btn-primary">
              {standings[id] === 'pending' ? 'View request status' : 'Request to join'}
            </Link>
            <Link href={routes.trip(id)} className="btn btn-secondary">
              Back to trip
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const [
    detail,
    meta,
    messages,
    updates,
    pendingRequests,
    members,
    tripRoutes,
    routeVotes,
    routeProposals,
    decision,
    stops,
    itinerary,
    packingTemplate,
    packingProgress,
    docs,
    expenses,
    media,
  ] = await Promise.all([
    getTripDetail(id),
    getTripMeta(id),
    getGroupMessages(id, actor.id),
    getGroupUpdates(id),
    getPendingRequests(id),
    getMembers(id),
    getRoutes(id),
    getRouteVotes(id, actor.id),
    getRouteProposals(id),
    getRouteDecision(id),
    getStops(id),
    getItinerary(id),
    getPackingTemplate(id),
    getPackingProgress(actor.id, id),
    getTripDocs(id),
    getExpenses(id, actor.id),
    getGroupMedia(id),
  ]);

  const isOrganizer = members.some((m) => m.id === actor.id && m.org) || actor.role === 'admin';
  const discussionRoute = tripRoutes.find((r) => r.id === decision?.routeId) ?? tripRoutes[0];

  const commentsEntries = await Promise.all(
    tripRoutes.map(async (r) => [r.id, await getRouteComments(r.id, actor.id)] as const)
  );
  const commentsByRoute = Object.fromEntries(commentsEntries);

  return (
    <GroupScreen
      trip={trip}
      tripId={trip.id}
      viewerInitials={actor.initials}
      orgName={meta?.orgName ?? 'Camino Partner'}
      organizerFirstName={meta?.organizerName.split(' ')[0] ?? 'The organizer'}
      datesLabel={detail?.dates ?? meta?.datesLabel ?? 'Dates TBC'}
      tripPlace={trip.place}
      aboutText={detail?.about1 ?? trip.blurb}
      costLabel={detail?.cost ?? '—'}
      effortLabel={detail?.effort ?? 'Moderate'}
      isMember={isMember}
      isOrganizer={isOrganizer}
      messages={messages}
      updates={updates}
      pendingRequests={isOrganizer ? pendingRequests : []}
      members={members}
      routes={tripRoutes}
      routeVotes={routeVotes}
      routeProposals={routeProposals}
      discussionRouteId={discussionRoute?.id ?? null}
      confirmedRouteId={decision?.routeId ?? null}
      commentsByRoute={commentsByRoute}
      stops={stops}
      itinerary={itinerary}
      packingTemplate={packingTemplate}
      packingProgress={packingProgress}
      docs={docs}
      expenses={expenses}
      media={media}
    />
  );
}

export { tripStaticParams as generateStaticParams } from '@/lib/route-params';
