import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS_COUNTRIES } from '@/db/atlas-source';
import { avifCopy, resolvePhotoUrl, tripGallery } from './media';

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
      'ctry-ps',
      'city-jrs',
      'city-bth',
      'city-ram',
      'city-nab',
      'city-heb',
      'city-jrh',
      'city-gza',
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

  it('has an AVIF copy beside every bundled JPG', () => {
    const jpgs = fs
      .readdirSync(path.join(PUBLIC_DIR, 'images'), { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.jpg'));
    expect(jpgs.length).toBeGreaterThan(0);
    for (const f of jpgs) {
      const avif = avifCopy(`/images/${f.replaceAll('\\', '/')}`)!;
      expect(fs.existsSync(path.join(PUBLIC_DIR, avif)), `missing ${avif}`).toBe(true);
    }
    expect(avifCopy('https://example.com/images/a.jpg')).toBeUndefined();
    expect(avifCopy('/uploads/groups/a.jpg')).toBeUndefined();
  });

  it('preserves uploaded blob or S3/HTTPS URLs when not picsum.photos', () => {
    const cloudUrl = 'https://public.blob.vercel-storage.com/camino/avatar-123.jpg';
    expect(resolvePhotoUrl(cloudUrl)).toBe(cloudUrl);
  });

  it('gives every country in the global Atlas a unique, non-repeating photo', () => {
    const countries = Object.values(ATLAS_COUNTRIES).flat();
    expect(countries).toHaveLength(195);
    const urls = countries.map((c) => resolvePhotoUrl(`ctry-${c.id}`));
    expect(new Set(urls).size).toBe(countries.length);
  });
});
