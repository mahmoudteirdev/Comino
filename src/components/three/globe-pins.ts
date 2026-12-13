/* Shared pure helper building 3D Globe pins from the Atlas tree and active trips. */

import type { Trip } from '@/data/types';
import type { AtlasTree } from '@/lib/dal/atlas';
import type { GlobePin } from './CaminoGlobe3D';

export function buildGlobePins(
  atlas: AtlasTree,
  trips: Pick<Trip, 'id' | 'name' | 'place' | 'kind'>[],
  tripCoords: Record<string, [number, number]>,
  maxCities?: number,
): GlobePin[] {
  const pins: GlobePin[] = [];

  for (const t of trips) {
    const coords = tripCoords[t.id];
    if (!coords) continue;
    pins.push({
      id: `trip-${t.id}`,
      label: t.name,
      sublabel: `${t.kind} · ${t.place}`,
      lat: coords[0],
      lng: coords[1],
      kind: 'trip',
      tripId: t.id,
    });
  }

  // Reverse lookup so clicking any city pin can navigate straight to its continent -> country -> city.
  const continentByCountryId = new Map<string, string>();
  const countryNameById = new Map<string, string>();
  for (const [contId, countries] of Object.entries(atlas.countriesByContinent)) {
    for (const country of countries) {
      continentByCountryId.set(country.id, contId);
      countryNameById.set(country.id, country.name);
    }
  }

  let cityCount = 0;
  for (const [cityId, coords] of Object.entries(atlas.cityCoordsById)) {
    if (maxCities != null && cityCount >= maxCities) break;
    const country = atlas.countryByCityId[cityId];
    const cityName = atlas.cityNameById[cityId];
    if (!country || !cityName) continue;
    pins.push({
      id: `city-${cityId}`,
      label: cityName,
      sublabel: countryNameById.get(country.id) ?? country.name,
      lat: coords[0],
      lng: coords[1],
      kind: 'city',
      continentId: continentByCountryId.get(country.id),
      countryId: country.id,
      cityId,
    });
    cityCount++;
  }

  return pins;
}
