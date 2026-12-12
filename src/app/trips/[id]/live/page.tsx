import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/dal/auth';
import { getCheckin, getDayCheckins, getMembers } from '@/lib/dal/groups';
import { getSchedule, getTrip, getTripMeta } from '@/lib/dal/trips';
import { LiveScreen } from './LiveScreen';

export const metadata: Metadata = { title: 'Live now — Camino' };

function computeCurrentDay(starts: Date | null, totalDays: number): number {
  const now = Date.now();
  if (!starts || now < starts.getTime()) return 3;
  return Math.min(totalDays, Math.max(1, Math.ceil((now - starts.getTime()) / 86_400_000)));
}

export default async function LivePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const actor = await getCurrentUser();
  const [trip, meta, schedule, members] = await Promise.all([
    getTrip(id),
    getTripMeta(id),
    getSchedule(),
    getMembers(id),
  ]);
  if (!trip) notFound();

  const starts = meta?.startsOn ? new Date(meta.startsOn) : null;
  const ends = meta?.endsOn ? new Date(meta.endsOn) : null;
  const totalDays =
    starts && ends
      ? Math.max(1, Math.round((ends.getTime() - starts.getTime()) / 86_400_000))
      : 14;
  const day = computeCurrentDay(starts, totalDays);

  const [checkin, checkedUserIds] = await Promise.all([
    getCheckin(actor.id, id, day),
    getDayCheckins(id, day),
  ]);

  const onsite = members.map((m) => ({
    initials: m.initials,
    name: m.name,
    checkedIn: checkedUserIds.includes(m.id),
    sage: m.org,
  }));

  return (
    <LiveScreen
      trip={trip}
      schedule={schedule}
      day={day}
      totalDays={totalDays}
      checkedIn={checkin !== null}
      onsite={onsite}
    />
  );
}

export { tripStaticParams as generateStaticParams } from '@/lib/route-params';
