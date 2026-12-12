'use client';

import Link from 'next/link';
import { routes } from '@/lib/routes';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isAuth = /authoris|unauthorised|forbidden/i.test(error.message);

  return (
    <main
      className="st-fade"
      style={{
        maxWidth: 520,
        margin: '80px auto',
        padding: '0 20px',
        textAlign: 'center',
      }}
    >
      <div className="card" style={{ padding: 36 }}>
        <span className="tag tag-accent" style={{ marginBottom: 14, display: 'inline-block' }}>
          {isAuth ? 'Access restricted' : 'Something went wrong'}
        </span>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, margin: '0 0 10px' }}>
          {isAuth ? 'You don’t have access to this space' : 'We hit an unexpected snag'}
        </h1>
        <p style={{ color: 'var(--color-neutral-600)', fontSize: 15, margin: '0 0 24px', lineHeight: 1.5 }}>
          {isAuth
            ? 'This area is reserved for confirmed group members, organizers, or administrators.'
            : 'Please try again, or head back to Discover while we sort things out.'}
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {!isAuth && (
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Try again
            </button>
          )}
          <Link href={routes.discover} className="btn btn-primary">
            Back to Discover
          </Link>
        </div>
      </div>
    </main>
  );
}
