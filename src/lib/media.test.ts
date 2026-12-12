import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolvePhotoUrl, tripGallery } from './media';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('media photo resolver', () => {
  it('never returns picsum.photos URLs', () => {
    const seeds = [
      'hero',
      'turtle',
      'annapurna',
      'algarve',
      'mekong',
      'patagonia',
      'lisbon',
      'routeA',
      'routeB',
      'routeC',
      'before',
      'after',
      'ngo',
      'ben',
      'dana',
      'marta',
      'priya',
      'sam',
      'cont-americas',
      'cont-europe',
      'cont-asia',
      'cont-africa',
      'cont-oceania',
      'cont-middleeast',
      'ctry-cr',
      'ctry-np',
      'ctry-pt',
      'unknown-seed-123',
      'https://picsum.photos/seed/abc/600/400',
    ];

    for (const seed of seeds) {
      const resolved = resolvePhotoUrl(seed);
      expect(resolved).not.toMatch(/picsum\.photos/i);
      expect(resolved.startsWith('/images/')).toBe(true);
    }
  });

  it('maps every core seed and gallery item to an existing file in public/', () => {
    const seeds = [
      'hero',
      'turtle',
      'annapurna',
      'algarve',
      'mekong',
      'patagonia',
      'lisbon',
      'routeA',
      'routeB',
      'routeC',
      'before',
      'after',
      'ngo',
      'ben',
      'dana',
      'marta',
      'priya',
      'sam',
      'g1',
      'g2',
      'g3',
      'g4',
      'cont-americas',
      'cont-europe',
      'cont-asia',
      'cont-africa',
      'cont-oceania',
      'cont-middleeast',
      'ctry-cr',
      'ctry-cl',
      'ctry-pe',
      'ctry-mx',
      'ctry-br',
      'ctry-pt',
      'ctry-is',
      'ctry-es',
      'ctry-it',
      'ctry-gr',
      'ctry-np',
      'ctry-vn',
      'ctry-jp',
      'ctry-ke',
      'ctry-ma',
      'ctry-nz',
      'ctry-jo',
    ];

    for (const seed of seeds) {
      const rel = resolvePhotoUrl(seed);
      const abs = path.join(PUBLIC_DIR, rel.replace(/^\//, ''));
      expect(fs.existsSync(abs), `missing file ${abs} for seed "${seed}"`).toBe(true);
      expect(fs.statSync(abs).size).toBeGreaterThan(0);
    }

    for (const tripId of ['turtle', 'annapurna', 'algarve', 'mekong', 'patagonia', 'lisbon']) {
      const gallery = tripGallery(tripId);
      expect(gallery).toHaveLength(5);
      for (const rel of gallery) {
        const abs = path.join(PUBLIC_DIR, rel.replace(/^\//, ''));
        expect(fs.existsSync(abs), `missing gallery file ${abs}`).toBe(true);
      }
    }
  });

  it('preserves uploaded blob or S3/HTTPS URLs when not picsum.photos', () => {
    const cloudUrl = 'https://public.blob.vercel-storage.com/camino/avatar-123.jpg';
    expect(resolvePhotoUrl(cloudUrl)).toBe(cloudUrl);
  });
});
