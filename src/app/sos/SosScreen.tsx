'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { triggerSos } from '@/lib/actions/groups';
import { useCaminoActions } from '@/lib/state/actions';
import { routes } from '@/lib/routes';
import { IconChevronLeft, IconMapPin, IconPhone } from '@/components/ui/Icon';
import styles from './SosScreen.module.css';

const HOLD_MS = 1500;

export function SosScreen({
  tripId,
  coordinatorName,
  coordinatorInitials,
  coordinatorPhone,
}: {
  tripId: string;
  coordinatorName: string;
  coordinatorInitials: string;
  coordinatorPhone: string;
}) {
  const { showToast } = useCaminoActions();
  const router = useRouter();
  const [holding, setHolding] = useState(false);
  const [sent, setSent] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
    return () => clearTimeout(timer.current);
  }, []);

  const fireSos = useCallback(async () => {
    const res = await triggerSos({
      tripId,
      lat: coords?.lat,
      lng: coords?.lng,
    });
    if (res.ok) {
      setSent(true);
      showToast(`SOS sent — ${coordinatorName.split(' ')[0]} and Camino support have been alerted`);
    } else {
      showToast(res.error);
    }
  }, [tripId, coords, coordinatorName, showToast]);

  const start = useCallback(() => {
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      void fireSos();
    }, HOLD_MS);
  }, [fireSos]);

  const cancel = useCallback(() => {
    setHolding(false);
    clearTimeout(timer.current);
  }, []);

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.tripLive(tripId))}
      >
        <IconChevronLeft size={18} /> Back
      </button>

      <div style={{ marginBottom: 24 }}>
        <h1 className={styles.h1}>Emergency help</h1>
        <p style={{ color: 'var(--color-neutral-700)', margin: 0 }}>
          Hold the button to alert your coordinator and share your live location.
        </p>
      </div>

      <button
        type="button"
        className={holding ? styles.sosHolding : styles.sos}
        style={{ '--hold': `${HOLD_MS}ms` } as React.CSSProperties}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onKeyDown={(e) => {
          if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) start();
        }}
        onKeyUp={cancel}
      >
        {holding ? 'Keep holding…' : sent ? 'SOS Alert Sent — Hold to Re-send' : 'Hold to send SOS'}
      </button>

      <div className="rows" style={{ marginBottom: 16 }}>
        <div className={styles.contact}>
          <span className={styles.avatar}>{coordinatorInitials}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{coordinatorName} — coordinator</div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>
              24/7 on call · {coordinatorPhone}
            </div>
          </div>
          <a
            href={`tel:${coordinatorPhone.replace(/\s+/g, '')}`}
            className="btn btn-primary"
            style={{ padding: '7px 14px' }}
          >
            Call
          </a>
        </div>

        <div className={styles.contact}>
          <span className={styles.iconAvatar}>
            <IconPhone size={18} />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Local emergency services</div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>112 / 911 International</div>
          </div>
          <a href="tel:112" className="btn btn-secondary" style={{ padding: '7px 14px' }}>
            Call
          </a>
        </div>
      </div>

      <div className={styles.locationNote}>
        <IconMapPin size={20} color="var(--color-accent-2-700)" style={{ flex: 'none' }} />
        <div style={{ fontSize: 14, color: 'var(--color-neutral-700)' }}>
          {coords
            ? `GPS ready (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}) — included when SOS fires.`
            : 'Location permission not granted yet — SOS will still alert your coordinator immediately.'}
        </div>
      </div>
    </main>
  );
}
