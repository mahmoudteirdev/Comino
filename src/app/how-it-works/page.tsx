import type { Metadata } from 'next';
import Link from 'next/link';
import { routes } from '@/lib/routes';
import styles from './HowItWorks.module.css';

export const metadata: Metadata = {
  title: 'How it works — Camino',
  description:
    'See how Camino connects small volunteer and adventure groups with verified local partners in three simple steps.',
  alternates: { canonical: '/how-it-works' },
  openGraph: {
    title: 'How it works — Camino',
    description:
      'See how Camino connects small volunteer and adventure groups with verified local partners in three simple steps.',
    url: '/how-it-works',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How it works — Camino',
    description:
      'See how Camino connects small volunteer and adventure groups with verified local partners in three simple steps.',
  },
};

const STEPS = [
  {
    title: 'Find a group',
    body: 'Browse volunteer and adventure trips by cause, place, and dates. Every group shows who’s going and how many spots are left.',
  },
  {
    title: 'Get approved',
    body: 'Tell the organiser about yourself. They review every request, then you pay a deposit to lock your spot, fully refundable.',
  },
  {
    title: 'Travel together',
    body: 'Plan the route as a group, chat before you go, and use live trip mode on the ground — schedule, check-ins, and support.',
  },
];

/* Static marketing copy — renders with public or authenticated header. */
export default function HowItWorksPage() {
  return (
    <main className={`st-fade ${styles.main}`}>
      <div className={styles.head}>
        <h1 className={styles.h1}>
          Three steps to a trip
          <br />
          that means something
        </h1>
        <p className={styles.lede}>
          Every group is small, organiser-led, and run with a verified local partner.
        </p>
      </div>

      <ol className={`rows ${styles.steps}`}>
        {STEPS.map((s) => (
          <li key={s.title} className={styles.step}>
            <h2 className={styles.stepTitle}>{s.title}</h2>
            <p className={styles.stepBody}>{s.body}</p>
          </li>
        ))}
      </ol>

      <Link href={routes.discover} className="btn btn-primary">
        Explore trips
      </Link>
    </main>
  );
}
