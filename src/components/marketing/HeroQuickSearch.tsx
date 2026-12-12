'use client';

/* Interactive hero search and category filter shortcuts on the public landing page. */

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FILTERS } from '@/lib/content';
import { routes } from '@/lib/routes';
import { IconSearch } from '@/components/ui/Icon';
import styles from '@/app/landing/Landing.module.css';

export function HeroQuickSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `${routes.search}?q=${encodeURIComponent(q)}` : routes.search);
  }

  return (
    <div className={styles.quickBox}>
      <form className={styles.searchForm} onSubmit={onSubmit}>
        <div className={`input ${styles.searchField}`}>
          <IconSearch size={18} stroke="var(--color-neutral-500)" />
          <input
            className={styles.searchInput}
            placeholder="Where do you want to travel & help?"
            aria-label="Search destinations or causes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      <div className={styles.quickPills} aria-label="Browse by cause">
        {FILTERS.filter((f) => f.id !== 'all').map((f) => (
          <Link
            key={f.id}
            href={`${routes.discover}?cat=${encodeURIComponent(f.id)}`}
            className="chip"
          >
            {f.label}
          </Link>
        ))}
        <Link href={routes.explore} className="chip">
          Explore Atlas →
        </Link>
      </div>
    </div>
  );
}
