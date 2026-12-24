'use client';

/* Interactive 3D Atlas showcase on the landing page. Lets visitors spin the
   globe and jump straight into any trip or city without signing in first. */

import { useRouter } from 'next/navigation';
import { routes } from '@/lib/routes';
import { CaminoGlobeLazy } from '@/components/three/CaminoGlobeLazy';
import styles from '@/app/landing/Landing.module.css';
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
    <div className={styles.globe}>
      <p className={styles.globeNote}>
        <b>Interactive 3D World Atlas</b>
        <br />
        {cityCount} cities and {tripCount} volunteer trips. Select a pin to open it.
      </p>

      <CaminoGlobeLazy pins={pins} height={340} compact onSelectPin={handleSelectPin} />
    </div>
  );
}
