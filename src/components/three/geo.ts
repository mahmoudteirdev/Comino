/* Pure spherical geometry & procedural terrain math helpers for Camino's Three.js scenes.
   Kept free of DOM/WebGL imports so both unit tests and 3D components share one source of truth. */

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

const DEG2RAD = Math.PI / 180;

/** Convert geographic coordinates (lat in [-90, 90], lng in [-180, 180]) to Y-up 3D sphere coords. */
export function latLngToVector3(lat: number, lng: number, radius = 1): Vec3Tuple {
  const phi = (90 - lat) * DEG2RAD;
  const theta = (lng + 180) * DEG2RAD;

  const sinPhi = Math.sin(phi);
  return {
    x: -radius * sinPhi * Math.cos(theta),
    y: radius * Math.cos(phi),
    z: radius * sinPhi * Math.sin(theta),
  };
}

/** Deterministic great-circle elevated arc control points between two lat/lng locations. */
export function createGreatCirclePoints(
  from: readonly [number, number],
  to: readonly [number, number],
  radius = 1,
  segments = 32,
  maxAltitude = 0.28
): Vec3Tuple[] {
  const start = latLngToVector3(from[0], from[1], 1);
  const end = latLngToVector3(to[0], to[1], 1);

  const dot = Math.min(1, Math.max(-1, start.x * end.x + start.y * end.y + start.z * end.z));
  const angularDist = Math.acos(dot);
  const sinAngle = Math.sin(angularDist);
  const arcLift = Math.max(0.06, (angularDist / Math.PI) * maxAltitude);

  const pts: Vec3Tuple[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let ux: number;
    let uy: number;
    let uz: number;

    if (sinAngle < 1e-4) {
      ux = start.x;
      uy = start.y;
      uz = start.z;
    } else {
      const w0 = Math.sin((1 - t) * angularDist) / sinAngle;
      const w1 = Math.sin(t * angularDist) / sinAngle;
      ux = w0 * start.x + w1 * end.x;
      uy = w0 * start.y + w1 * end.y;
      uz = w0 * start.z + w1 * end.z;
    }

    const r = radius + Math.sin(Math.PI * t) * arcLift;
    pts.push({ x: ux * r, y: uy * r, z: uz * r });
  }
  return pts;
}

export type TerrainTheme = 'coastal' | 'mountain' | 'river' | 'city';

/** Smooth procedural height function seeded deterministically per trip aesthetic. */
export function sampleTerrainHeight(x: number, z: number, theme: TerrainTheme, seedBias = 0): number {
  const s = seedBias * 0.7;
  if (theme === 'mountain') {
    const ridge1 = Math.abs(Math.sin(x * 0.85 + s) * Math.cos(z * 0.72 - s)) * 1.15;
    const ridge2 = Math.sin(x * 1.9 - z * 1.3 + s) * 0.25;
    const valley = Math.exp(-((x * x + z * z) / 14));
    return Math.max(0.05, (ridge1 + ridge2 + 0.3) * (0.65 + 0.55 * valley));
  }
  if (theme === 'coastal') {
    const slope = Math.max(0, (x + 2.6) * 0.28);
    const dunes = Math.sin(z * 1.2 + s) * Math.cos(x * 0.9) * 0.22;
    return Math.max(0.02, slope + dunes);
  }
  if (theme === 'river') {
    const channel = Math.exp(-Math.pow(z - Math.sin(x * 0.9 + s) * 0.75, 2) * 2.4);
    const banks = (1 - channel) * (0.42 + Math.sin(x * 1.4 + z) * 0.14);
    return Math.max(0.02, banks);
  }
  // city hills
  return Math.max(
    0.04,
    0.25 + Math.sin(x * 1.1 + s) * 0.18 + Math.cos(z * 1.2 - s) * 0.16
  );
}
