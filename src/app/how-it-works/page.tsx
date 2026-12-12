import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getSessionUser } from '@/lib/dal/auth';
import { ChromeOff } from '@/components/shell/ChromeOff';
import { routes } from '@/lib/routes';
import styles from './HowItWorks.module.css';

export const metadata: Metadata = {
  title: 'How it works — Camino',
  description: 'Three steps to a trip that means something.',
};

const STEPS = [
  {
    n: '1',
    title: 'Find a group',
    body: 'Browse volunteer and adventure trips by cause, place, and dates. Every group shows who’s going and how many spots are left.',
  },
  {
    n: '2',
    title: 'Request & get approved',
    body: 'Tell the organiser about yourself. They review every request, then you pay a deposit to lock your spot — fully refundable.',
  },
  {
    n: '3',
    title: 'Travel together',
    body: 'Plan the route as a group, chat before you go, and use live trip mode on the ground — schedule, check-ins, and support.',
  },
];

async function PublicChromeGate() {
  const user = await getSessionUser();
  return user ? null : <ChromeOff />;
}

/* Static marketing copy — a server component, no client bundle. */
export default function HowItWorksPage() {
  return (
    <main className={`st-fade ${styles.main}`}>
      <Suspense fallback={null}>
        <PublicChromeGate />
      </Suspense>
      <div className={styles.head}>
        <span className="tag tag-accent-2" style={{ marginBottom: 14, display: 'inline-block' }}>
          How Camino works
        </span>
        <h1 className={styles.h1}>
          Three steps to a trip
          <br />
          that means something
        </h1>
        <p className={styles.lede}>
          Every group is small, organiser-led, and run with a verified local partner.
        </p>
      </div>

      <div className={styles.steps}>
        {STEPS.map((s) => (
          <div key={s.n} className="card" style={{ padding: 26 }}>
            <div className={styles.num}>{s.n}</div>
            <h2 className={styles.stepTitle}>{s.title}</h2>
            <p className={styles.stepBody}>{s.body}</p>
          </div>
        ))}
      </div>

      <div className={`card ${styles.cta}`}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <div className={styles.ctaTitle}>Ready to find your trip?</div>
          <p style={{ opacity: 0.9, margin: 0, fontSize: 15 }}>
            Join 12,000 travellers who’ve given back on the road.
          </p>
        </div>
        <Link href={routes.discover} className={`btn ${styles.ctaBtn}`}>
          Explore trips
        </Link>
      </div>
    </main>
  );
}
