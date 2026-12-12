/* The shape the group page hands its tabs. */

import type {
  getExpenses,
  getGroupMedia,
  getGroupMessages,
  getGroupUpdates,
  getMembers,
  getPendingRequests,
  getRouteComments,
  getRouteProposals,
  getRouteVotes,
} from '@/lib/dal/groups';
import type {
  getItinerary,
  getPackingTemplate,
  getRoutes,
  getStops,
  getTripDocs,
} from '@/lib/dal/trips';

type Resolved<T extends (...args: never[]) => Promise<unknown>> = Awaited<ReturnType<T>>;

export interface GroupData {
  tripId: string;
  viewerInitials: string;
  orgName: string;
  organizerFirstName: string;
  datesLabel: string;
  tripPlace: string;
  aboutText: string;
  costLabel: string;
  effortLabel: string;
  isMember: boolean;
  isOrganizer: boolean;
  messages: Resolved<typeof getGroupMessages>;
  updates: Resolved<typeof getGroupUpdates>;
  pendingRequests: Resolved<typeof getPendingRequests>;
  members: Resolved<typeof getMembers>;
  routes: Resolved<typeof getRoutes>;
  routeVotes: Resolved<typeof getRouteVotes>;
  routeProposals: Resolved<typeof getRouteProposals>;
  /** The route whose discussion opens by default — confirmed, else the first. */
  discussionRouteId: string | null;
  confirmedRouteId: string | null;
  commentsByRoute: Record<string, Resolved<typeof getRouteComments>>;
  stops: Resolved<typeof getStops>;
  itinerary: Resolved<typeof getItinerary>;
  packingTemplate: Resolved<typeof getPackingTemplate>;
  /** itemId → ticked, for this viewer only. */
  packingProgress: Record<string, boolean>;
  docs: Resolved<typeof getTripDocs>;
  expenses: Resolved<typeof getExpenses>;
  media: Resolved<typeof getGroupMedia>;
}
