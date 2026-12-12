import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/dal/auth';
import { getNavSummary } from '@/lib/dal/social';

export async function GET() {
  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({ unreadCount: 0, primaryGroupId: null, avatarUrl: null });
  }
  const summary = await getNavSummary(actor.id);
  return NextResponse.json({
    unreadCount: summary.unreadCount,
    primaryGroupId: summary.primaryGroupId,
    avatarUrl: actor.avatarUrl ?? null,
  });
}
