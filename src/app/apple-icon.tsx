import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#C86646',
          borderRadius: 40,
        }}
      >
        <svg width="116" height="116" viewBox="0 0 24 24" fill="none">
          <circle cx="6" cy="19" r="3" stroke="#FFFFFF" strokeWidth="2.5" />
          <path
            d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="5" r="3" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      </div>
    ),
    size
  );
}
