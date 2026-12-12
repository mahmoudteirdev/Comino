import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/dal/auth';
import { getDmConversation } from '@/lib/dal/social';
import { DmScreen } from './DmScreen';
import styles from './DmScreen.module.css';

export const metadata: Metadata = { title: 'Message — Camino' };

/* Per-viewer and keyed by the correspondent's name, so it reads on demand; the
   Suspense boundary shows the skeleton while that read resolves on navigation. */

export default function DmPage({ params }: { params: Promise<{ name: string }> }) {
  return (
    <Suspense fallback={<DmFallback />}>
      <DmThread params={params} />
    </Suspense>
  );
}

async function DmThread({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const actor = await getCurrentUser();
  const convo = await getDmConversation(actor.id, decodeURIComponent(name));
  if (!convo) notFound();

  return (
    <DmScreen
      name={convo.name}
      initials={convo.initials}
      otherId={convo.otherId}
      threadId={convo.threadId}
      messages={convo.messages}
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
