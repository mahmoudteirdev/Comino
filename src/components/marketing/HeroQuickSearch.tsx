'use client';

/* Hero search on the public landing page. */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
    <form className={styles.searchForm} onSubmit={onSubmit}>
      <div className={`input ${styles.searchField}`}>
        <IconSearch size={18} color="var(--color-neutral-700)" />
        <input
          className={styles.searchInput}
          placeholder="Search destinations or causes"
          aria-label="Search destinations or causes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary">
        Search
      </button>
    </form>
  );
}
