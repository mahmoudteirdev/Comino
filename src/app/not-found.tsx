import Link from 'next/link';
import { routes } from '@/lib/routes';

export default function NotFoundPage() {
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
        <span className="tag tag-neutral" style={{ marginBottom: 14, display: 'inline-block' }}>
          404 · Not found
        </span>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, margin: '0 0 10px' }}>
          We couldn’t find that page
        </h1>
        <p style={{ color: 'var(--color-neutral-700)', fontSize: 15, margin: '0 0 24px', lineHeight: 1.5 }}>
          The trip, destination, or conversation you’re looking for may have moved or no longer exists.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href={routes.discover} className="btn btn-primary">
            Explore trips
          </Link>
          <Link href={routes.explore} className="btn btn-secondary">
            Browse the Atlas
          </Link>
        </div>
      </div>
    </main>
  );
}
