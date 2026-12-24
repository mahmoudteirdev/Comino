import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/dal/auth';
import { getDmConversation } from '@/lib/dal/social';
import { shownCount } from '@/lib/paging';
import { DmScreen } from './DmScreen';
import styles from './DmScreen.module.css';

export const metadata: Metadata = { title: 'Message — Camino' };

/* Per-viewer and keyed by the correspondent's name, so it reads on demand; the
   Suspense boundary shows the skeleton while that read resolves on navigation. */

interface DmPageProps {
  params: Promise<{ name: string }>;
  searchParams: Promise<{ show?: string | string[] }>;
}

export default function DmPage(props: DmPageProps) {
  return (
    <Suspense fallback={<DmFallback />}>
      <DmThread {...props} />
    </Suspense>
  );
}

async function DmThread({ params, searchParams }: DmPageProps) {
  const { name } = await params;
  const { show } = await searchParams;
  const actor = await getCurrentUser();
  const convo = await getDmConversation(actor.id, decodeURIComponent(name), shownCount(show));
  if (!convo) notFound();

  return (
    <DmScreen
      name={convo.name}
      initials={convo.initials}
      otherId={convo.otherId}
      threadId={convo.threadId}
      messages={convo.messages}
      hasOlder={convo.hasOlder}
    />
  );
}

function DmFallback() {
  return (
    <main className={styles.main}>
      <div className={`card wf-skel ${styles.panel}`} aria-label="Loading conversation" />
    </main>
  );
}

export { userNameStaticParams as generateStaticParams } from '@/lib/route-params';
