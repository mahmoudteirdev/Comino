import { describe, expect, it } from 'vitest';
import { createGreatCirclePoints, latLngToVector3, sampleTerrainHeight } from './geo';

describe('Three.js geo math helpers', () => {
  it('maps lat/lng onto a sphere of the requested radius', () => {
    const r = 2.5;
    const jerusalem = latLngToVector3(31.7683, 35.2137, r);
    const mag = Math.hypot(jerusalem.x, jerusalem.y, jerusalem.z);
    expect(mag).toBeCloseTo(r, 5);

    const northPole = latLngToVector3(90, 0, 1);
    expect(northPole.y).toBeCloseTo(1, 5);
    expect(Math.hypot(northPole.x, northPole.z)).toBeCloseTo(0, 5);

    const southPole = latLngToVector3(-90, 45, 1);
    expect(southPole.y).toBeCloseTo(-1, 5);
  });

  it('builds elevated great-circle arc points between distant trips', () => {
    const from: [number, number] = [38.72, -9.14]; // Lisbon
    const to: [number, number] = [10.54, -83.5]; // Tortuguero
    const radius = 1;
    const pts = createGreatCirclePoints(from, to, radius, 24, 0.25);

    expect(pts).toHaveLength(25);
    const startMag = Math.hypot(pts[0]!.x, pts[0]!.y, pts[0]!.z);
    const midMag = Math.hypot(pts[12]!.x, pts[12]!.y, pts[12]!.z);
    const endMag = Math.hypot(pts[24]!.x, pts[24]!.y, pts[24]!.z);

    expect(startMag).toBeCloseTo(radius, 5);
    expect(endMag).toBeCloseTo(radius, 5);
    expect(midMag).toBeGreaterThan(radius + 0.05);
  });

  it('produces positive deterministic terrain elevation across themes', () => {
    for (const theme of ['mountain', 'coastal', 'river', 'city'] as const) {
      const h1 = sampleTerrainHeight(1.2, -0.8, theme, 3.5);
      const h2 = sampleTerrainHeight(1.2, -0.8, theme, 3.5);
      expect(h1).toBe(h2);
      expect(h1).toBeGreaterThan(0);
    }
  });
});
