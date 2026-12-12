import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/dal/auth';
import { getNavSummary } from '@/lib/dal/social';

export async function GET() {
  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({
      authenticated: false,
      role: null,
      name: null,
      initials: '··',
      unreadCount: 0,
      primaryGroupId: null,
      avatarUrl: null,
    });
  }
  const summary = await getNavSummary(actor.id);
  return NextResponse.json({
    authenticated: true,
    role: actor.role,
    name: actor.name,
    initials: actor.initials,
    unreadCount: summary.unreadCount,
    primaryGroupId: summary.primaryGroupId,
    avatarUrl: actor.avatarUrl ?? null,
  });
}
