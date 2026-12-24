'use client';

/* Bookings & receipts: real DB bookings, balance payment, refundable cancellation,
   and printable itemized receipt dialog. */

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { getBookings } from '@/lib/dal/social';
import { cancelBooking, payBalance } from '@/lib/actions/trips';
import { useCaminoActions } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { IconChevronLeft, IconX } from '@/components/ui/Icon';
import styles from './WalletScreen.module.css';

type Bookings = Awaited<ReturnType<typeof getBookings>>;
type BookingItem = Bookings[number];

export function WalletScreen({ bookings }: { bookings: Bookings }) {
  const router = useRouter();
  const { showToast } = useCaminoActions();
  const [, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<BookingItem | null>(null);

  async function handlePayBalance(tripId: string, id: string) {
    setBusyId(id);
    const res = await payBalance({ tripId });
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    showToast('Balance paid in full');
    startTransition(() => router.refresh());
  }

  async function handleRefund(tripId: string, id: string) {
    setBusyId(id);
    const res = await cancelBooking({ tripId });
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    setReceipt(null);
    showToast('Booking cancelled and marked refunded');
    startTransition(() => router.refresh());
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.profile)}
      >
        <IconChevronLeft size={18} /> Profile
      </button>

      <h1 className={styles.h1}>Bookings &amp; receipts</h1>

      {bookings.length === 0 ? (
        <div className="card" style={{ padding: 44, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20, marginBottom: 6 }}>
            No bookings yet
          </div>
          <p style={{ color: 'var(--color-neutral-700)', margin: '0 0 16px', fontSize: 14 }}>
            When you join a trip and pay your deposit, the receipt shows up here.
          </p>
          <Link href={routes.discover} className="btn btn-primary" style={{ alignSelf: 'center' }}>
            Browse trips
          </Link>
        </div>
      ) : (
        <div className="rows">
          {bookings.map((b) => (
            <div key={b.id} className={styles.row}>
              <div className={`washed ${styles.thumb}`}>
                <Photo src={img(b.seed, 160, 120)} alt="" />
              </div>
              <div style={{ flex: 1 }}>
                <div className={styles.name}>{b.name}</div>
                <div style={{ fontSize: 14, color: 'var(--color-neutral-700)' }}>
                  {b.place} · {b.when} · Ref {b.paymentRef}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700 }}>
                  {b.paid}{' '}
                  <span style={{ fontWeight: 400, color: 'var(--color-neutral-700)' }}>
                    / {b.total}
                  </span>
                </div>
                <span
                  className={`tag ${b.statusClass}`}
                  style={{ padding: '2px 10px', fontSize: 12, marginTop: 4, display: 'inline-block' }}
                >
                  {b.status}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {b.canPayBalance && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: 12 }}
                    disabled={busyId === b.id}
                    onClick={() => handlePayBalance(b.tripId, b.id)}
                  >
                    Pay {b.remaining}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '6px 10px', flex: 'none' }}
                  onClick={() => setReceipt(b)}
                >
                  Receipt
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {receipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Booking receipt"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            background: 'rgba(15, 14, 12, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setReceipt(null)}
        >
          <div
            className="card"
            style={{ maxWidth: 460, width: '100%', padding: 26, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-ghost"
              style={{ position: 'absolute', top: 12, right: 12, padding: 6 }}
              onClick={() => setReceipt(null)}
              aria-label="Close receipt"
            >
              <IconX size={18} />
            </button>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-700)', marginBottom: 4 }}>
              Receipt {receipt.paymentRef}
            </div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, margin: '0 0 14px' }}>
              {receipt.name}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-neutral-700)' }}>Destination</span>
                <b>{receipt.place}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-neutral-700)' }}>Total contribution</span>
                <b>{receipt.total}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-neutral-700)' }}>Amount paid</span>
                <b>{receipt.paid}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-neutral-700)' }}>Remaining balance</span>
                <b>{receipt.remaining}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-neutral-700)' }}>Status</span>
                <b>{receipt.status}</b>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => window.print()}
              >
                Print / Save PDF
              </button>
              {receipt.canRefund && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={busyId === receipt.id}
                  onClick={() => handleRefund(receipt.tripId, receipt.id)}
                >
                  Request refund
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
