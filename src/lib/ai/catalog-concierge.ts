/* Database-grounded search and concierge recommendation logic for Camino trips
   and the 195-country World Atlas. Powers both AI SDK tool execution and the
   local catalog-grounded fallback stream when AI Gateway credentials are absent. */

import type { Trip } from '@/data/types';
import type { AtlasTree } from '@/lib/dal/atlas';

export interface MatchedTripSummary {
  id: string;
  name: string;
  place: string;
  kind: string;
  spots: string;
  priceEur: number;
  effort: string;
  blurb: string;
}

export interface MatchedDestinationSummary {
  cityId: string;
  cityName: string;
  countryId: string;
  countryName: string;
  continentId: string;
  season: string;
  placeNames: string[];
}

export function matchCatalogTrips(
  trips: Trip[],
  prices: Record<string, number>,
  efforts: Record<string, string>,
  criteria: {
    query?: string;
    category?: string;
    maxPriceEur?: number;
    effort?: string;
  }
): MatchedTripSummary[] {
  const q = criteria.query?.trim().toLowerCase() ?? '';
  const cat = criteria.category?.trim().toLowerCase() ?? '';
  const effort = criteria.effort?.trim().toLowerCase() ?? '';
  const maxPrice = criteria.maxPriceEur;

  return trips
    .filter((t) => {
      if (cat && cat !== 'all' && !t.cats.some((c) => c.toLowerCase() === cat)) {
        return false;
      }
      const price = prices[t.id] ?? 0;
      if (maxPrice != null && price > maxPrice) return false;
      const tripEffort = (efforts[t.id] ?? 'Moderate').toLowerCase();
      if (effort && effort !== 'any' && tripEffort !== effort) return false;
      if (q) {
        const hay = `${t.name} ${t.place} ${t.kind} ${t.blurb} ${t.cats.join(' ')} ${tripEffort}`.toLowerCase();
        const terms = q.split(/\s+/).filter((w) => w.length > 2);
        return terms.length === 0 || terms.some((w) => hay.includes(w));
      }
      return true;
    })
    .map((t) => ({
      id: t.id,
      name: t.name,
      place: t.place,
      kind: t.kind,
      spots: t.spots,
      priceEur: prices[t.id] ?? 0,
      effort: efforts[t.id] ?? 'Moderate',
      blurb: t.blurb,
    }));
}

export function matchAtlasDestinations(
  atlas: AtlasTree,
  query: string,
  limit = 6
): MatchedDestinationSummary[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter((w) => w.length > 2);

  const contByCountry = new Map<string, string>();
  for (const [contId, list] of Object.entries(atlas.countriesByContinent)) {
    for (const c of list) contByCountry.set(c.id, contId);
  }

  const out: MatchedDestinationSummary[] = [];
  for (const [countryId, cities] of Object.entries(atlas.citiesByCountry)) {
    const continentId = contByCountry.get(countryId) ?? 'middleeast';
    for (const city of cities) {
      const country = atlas.countryByCityId[city.id];
      const places = atlas.placesByCity[city.id] ?? [];
      const hay = `${city.name} ${country?.name ?? ''} ${places.map((p) => `${p.name} ${p.cat}`).join(' ')}`.toLowerCase();
      const matched =
        hay.includes(q) || (terms.length > 0 && terms.some((w) => hay.includes(w)));
      if (matched && country) {
        out.push({
          cityId: city.id,
          cityName: city.name,
          countryId: country.id,
          countryName: country.name,
          continentId,
          season: country.season,
          placeNames: places.slice(0, 3).map((p) => p.name),
        });
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

export function buildLocalConciergeReply(
  prompt: string,
  trips: Trip[],
  prices: Record<string, number>,
  efforts: Record<string, string>,
  atlas: AtlasTree
): string {
  const lower = prompt.toLowerCase();
  const budgetMatch = lower.match(/(?:under|below|max|€|eur)\s*(\d{3,4})/i);
  const maxPriceEur = budgetMatch ? Number(budgetMatch[1]) : undefined;

  const category = lower.includes('volunteer')
    ? 'volunteer'
    : lower.includes('adventure')
      ? 'adventure'
      : lower.includes('family')
        ? 'family'
        : undefined;

  const effort = lower.includes('easy')
    ? 'Easy'
    : lower.includes('challenging')
      ? 'Challenging'
      : lower.includes('moderate')
        ? 'Moderate'
        : undefined;

  let matchedTrips = matchCatalogTrips(trips, prices, efforts, {
    query: prompt,
    category,
    maxPriceEur,
    effort,
  });
  if (matchedTrips.length === 0) {
    matchedTrips = matchCatalogTrips(trips, prices, efforts, {
      category,
      maxPriceEur,
      effort,
    });
  }

  const destinations = matchAtlasDestinations(atlas, prompt, 5);
  const lines: string[] = [];

  if (destinations.length > 0) {
    lines.push(
      `Here are Atlas destinations matching your question:`
    );
    for (const d of destinations) {
      const highlights = d.placeNames.length > 0 ? ` — highlights: ${d.placeNames.join(', ')}` : '';
      lines.push(
        `• ${d.cityName}, ${d.countryName} (Best season: ${d.season}${highlights}) -> /explore?level=places&cont=${d.continentId}&country=${d.countryId}&city=${d.cityId}`
      );
    }
  }

  if (matchedTrips.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push('Recommended active Camino trips:');
    for (const t of matchedTrips.slice(0, 4)) {
      lines.push(
        `• ${t.name} (${t.place}) — ${t.kind}, ${t.effort}, €${t.priceEur}, ${t.spots} -> /trips/${t.id}`
      );
    }
  }

  if (lines.length === 0) {
    const fallback = matchCatalogTrips(trips, prices, efforts, {}).slice(0, 3);
    lines.push('Here are 3 popular Camino departures open for requests:');
    for (const t of fallback) {
      lines.push(
        `• ${t.name} (${t.place}) — €${t.priceEur}, ${t.effort}, ${t.spots} -> /trips/${t.id}`
      );
    }
  }

  lines.push('');
  lines.push('Click any trip or destination link above to open its route details.');
  return lines.join('\n');
}
