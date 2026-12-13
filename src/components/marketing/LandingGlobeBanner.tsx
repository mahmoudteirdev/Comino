'use client';

/* Interactive 3D Atlas showcase on the landing page. Lets visitors spin the
   globe and jump straight into any trip or city without signing in first. */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { routes } from '@/lib/routes';
import { CaminoGlobeLazy } from '@/components/three/CaminoGlobeLazy';
import type { GlobePin } from '@/components/three/CaminoGlobe3D';

export function LandingGlobeBanner({
  pins,
  cityCount,
  tripCount,
}: {
  pins: GlobePin[];
  cityCount: number;
  tripCount: number;
}) {
  const router = useRouter();

  function handleSelectPin(pin: GlobePin) {
    if (pin.kind === 'trip' && pin.tripId) {
      router.push(routes.trip(pin.tripId));
      return;
    }
    if (pin.continentId && pin.countryId && pin.cityId) {
      router.push(
        `${routes.explore}?level=places&cont=${encodeURIComponent(pin.continentId)}&country=${encodeURIComponent(pin.countryId)}&city=${encodeURIComponent(pin.cityId)}`,
      );
      return;
    }
    router.push(`${routes.explore}?globe=1`);
  }

  return (
    <div
      className="card"
      style={{
        padding: 16,
        marginBottom: 22,
        background: 'var(--color-surface)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 19,
              fontWeight: 700,
              color: 'var(--color-neutral-900)',
            }}
          >
            Interactive 3D World Atlas
          </div>
          <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>
            {cityCount} cities and {tripCount} active volunteer routes — drag to orbit, click any pin to explore.
          </div>
        </div>
        <Link href={`${routes.explore}?globe=1`} className="btn btn-secondary" style={{ fontSize: 13, padding: '7px 14px' }}>
          Full 3D Atlas →
        </Link>
      </div>

      <CaminoGlobeLazy pins={pins} height={340} compact onSelectPin={handleSelectPin} />
    </div>
  );
}
