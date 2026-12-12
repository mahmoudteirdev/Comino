'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { triggerSos } from '@/lib/actions/groups';
import { useCaminoActions } from '@/lib/state/actions';
import { routes } from '@/lib/routes';
import { IconChevronLeft, IconMapPin } from '@/components/ui/Icon';
import styles from './SosScreen.module.css';

const HOLD_MS = 1500;

function IconAlert() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

function IconPhone() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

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

      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <span className={styles.alertMark}>
          <IconAlert />
        </span>
        <h1 className={styles.h1}>Emergency help</h1>
        <p style={{ color: 'var(--color-neutral-700)', margin: 0 }}>
          Hold the button to alert your coordinator and share your live location.
        </p>
      </div>

      <button
        type="button"
        className={holding ? styles.sosHolding : styles.sos}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') start();
        }}
        onKeyUp={cancel}
      >
        {holding ? 'Keep holding…' : sent ? 'SOS Alert Sent — Hold to Re-send' : 'Hold to send SOS'}
      </button>

      <div className="card" style={{ padding: 8, marginBottom: 16 }}>
        <div className={styles.contact}>
          <span className={styles.avatar}>{coordinatorInitials}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{coordinatorName} — coordinator</div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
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

        <div className={styles.contact} style={{ borderBottom: 'none' }}>
          <span className={styles.iconAvatar}>
            <IconPhone />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Local emergency services</div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>112 / 911 International</div>
          </div>
          <a href="tel:112" className="btn btn-secondary" style={{ padding: '7px 14px' }}>
            Call
          </a>
        </div>
      </div>

      <div className={`card ${styles.locationNote}`}>
        <IconMapPin size={20} strokeWidth={2.5} stroke="var(--color-accent-2)" />
        <div style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>
          {coords
            ? `GPS ready (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}) — included when SOS fires.`
            : 'Location permission not granted yet — SOS will still alert your coordinator immediately.'}
        </div>
      </div>
    </main>
  );
}
