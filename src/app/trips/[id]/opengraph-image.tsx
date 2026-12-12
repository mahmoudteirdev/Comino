import { ImageResponse } from 'next/og';
import { getTrip, getTripDetail, getTripMeta } from '@/lib/dal/trips';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function TripOgImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [trip, meta, detail] = await Promise.all([
    getTrip(id),
    getTripMeta(id),
    getTripDetail(id),
  ]);

  const title = trip?.name ?? 'Camino Volunteer & Group Trip';
  const place = trip?.place ?? 'Small-group travel';
  const kind = trip?.kind ?? 'Volunteer';
  const blurb = trip?.blurb ?? 'Join a small group, pick your route together, and leave it better.';
  const spots = trip?.spots ?? 'Open spots';
  const dates = detail?.dates ?? meta?.datesLabel ?? 'Upcoming departure';
  const price = detail?.cost ?? '€640';
  const org = meta?.orgName ?? 'Camino Partner';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: '#F5EAD8',
          color: '#201E1D',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 999,
                background: '#C86646',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              C
            </div>
            <div style={{ display: 'flex', fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>Camino</div>
          </div>
          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <span
              style={{
                display: 'flex',
                background: '#527B65',
                color: '#FFFFFF',
                borderRadius: 999,
                padding: '10px 22px',
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {kind}
            </span>
            <span
              style={{
                display: 'flex',
                background: '#EBDDC5',
                color: '#201E1D',
                borderRadius: 999,
                padding: '10px 22px',
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {spots}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 980 }}>
          <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: '#C86646' }}>
            {`${place} · Verified host: ${org}`}
          </div>
          <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em' }}>
            {title}
          </div>
          <div style={{ display: 'flex', fontSize: 26, lineHeight: 1.4, color: '#4B443E' }}>
            {blurb.length > 135 ? `${blurb.slice(0, 132)}…` : blurb}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid #DDD0BB',
            paddingTop: 26,
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          <span style={{ display: 'flex' }}>{dates}</span>
          <span style={{ display: 'flex', color: '#C86646', fontSize: 32 }}>{`${price} contribution`}</span>
        </div>
      </div>
    ),
    size
  );
}
