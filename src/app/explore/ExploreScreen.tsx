'use client';

/* The Explore atlas. Ported from the prototype's `isExplore` block: a
   continents → countries → cities → places drill-down, then a single place
   view. The drill-down position lives in the URL (`?level`/`cont`/`country`/
   `city`/`place`/`cat`/`map`, via useUrlState) rather than the client store, so
   a country or a single place is a shareable link and Back walks up the levels.

   What changed: the atlas is no longer a static `@/lib/atlas` import bundled into
   this client component. It arrives as props from a Server Component read, so
   the ~68 KB tree stays out of the first-load JS. Favourites and the planner are
   the actor's own database rows now; toggling them calls a Server Action and
   reconciles via router.refresh(), with an optimistic overlay so the heart fills
   on the first tap rather than after a round-trip. */

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Place } from '@/lib/types';
import type { AtlasTree } from '@/lib/dal/atlas';
import { toggleFavorite, togglePlan } from '@/lib/actions/social';
import { useCamino } from '@/lib/state/store';
import { useUrlState } from '@/lib/url-state';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { RouteMapLazy } from '@/components/map/RouteMapLazy';
import { CaminoGlobeLazy } from '@/components/three/CaminoGlobeLazy';
import { TripAssistant } from '@/components/ai/TripAssistant';
import { buildGlobePins } from '@/components/three/globe-pins';
import type { GlobePin } from '@/components/three/CaminoGlobe3D';
import { IconCalendar, IconHeart, IconMap } from '@/components/ui/Icon';
import styles from './ExploreScreen.module.css';

interface Card {
  id: string;
  name: string;
  blurb: string;
  img: string;
  cat?: string;
  isFav?: boolean;
  onOpen: () => void;
}

export interface ExploreTripPin {
  id: string;
  name: string;
  place: string;
  kind: string;
  coords: [number, number];
}

interface ExploreScreenProps {
  atlas: AtlasTree;
  favoriteIds: string[];
  plannerIds: string[];
  tripPins?: ExploreTripPin[];
  isGuest?: boolean;
}

type FoundPlace = Place & { cityId: string };

export function ExploreScreen({
  atlas,
  favoriteIds,
  plannerIds,
  tripPins = [],
  isGuest = false,
}: ExploreScreenProps) {
  const { showToast } = useCamino();
  const { get, set } = useUrlState();
  const router = useRouter();
  const [, startTransition] = useTransition();

  /* Optimistic overlays over the server's favourite/planner ids — the same
     pattern the packing checklist uses. A tap flips the overlay at once; the
     Server Action then persists and router.refresh() brings the authoritative
     ids back. A rejected write rolls the overlay back and surfaces the reason. */
  const [favOverlay, setFavOverlay] = useState<Record<string, boolean>>({});
  const [planOverlay, setPlanOverlay] = useState<Record<string, boolean>>({});

  const baseFavs = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const basePlan = useMemo(() => new Set(plannerIds), [plannerIds]);

  const isFav = (id: string) => favOverlay[id] ?? baseFavs.has(id);
  const inPlan = (id: string) => planOverlay[id] ?? basePlan.has(id);

  const plannerCount = useMemo(() => {
    const s = new Set(plannerIds);
    for (const [id, on] of Object.entries(planOverlay)) {
      if (on) s.add(id);
      else s.delete(id);
    }
    return s.size;
  }, [plannerIds, planOverlay]);

  async function onToggleFav(id: string) {
    if (isGuest) {
      router.push(`${routes.login}?redirectTo=${encodeURIComponent(routes.explore)}&reason=save`);
      return;
    }
    const next = !isFav(id);
    setFavOverlay((o) => ({ ...o, [id]: next }));

    const result = await toggleFavorite({ placeId: id });
    if (!result.ok) {
      setFavOverlay((o) => {
        const copy = { ...o };
        delete copy[id];
        return copy;
      });
      showToast(result.error);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onTogglePlan(id: string) {
    if (isGuest) {
      router.push(`${routes.login}?redirectTo=${encodeURIComponent(routes.explore)}&reason=plan`);
      return;
    }
    const next = !inPlan(id);
    setPlanOverlay((o) => ({ ...o, [id]: next }));

    const result = await togglePlan({ placeId: id });
    if (!result.ok) {
      setPlanOverlay((o) => {
        const copy = { ...o };
        delete copy[id];
        return copy;
      });
      showToast(result.error);
      return;
    }
    showToast(next ? 'Added to your planner' : 'Removed from planner');
    startTransition(() => router.refresh());
  }

  /* The drill-down position lives in the URL, so a country or a single place is a
     shareable link and Back walks up the levels. Each step clears the params
     deeper than it — changing city must drop the old category filter and map. */
  const level = get('level', 'continents');
  const exCont = get('cont') || null;
  const exCountry = get('country') || null;
  const exCity = get('city') || null;
  const exPlace = get('place') || null;
  const exCat = get('cat', 'All');
  const exMap = get('map') === '1';
  const exGlobe = get('globe') === '1';

  const openContinent = (id: string) =>
    set({
      level: 'countries',
      cont: id,
      country: null,
      city: null,
      place: null,
      cat: null,
      map: null,
      globe: null,
    });
  const openCountry = (id: string) =>
    set({ level: 'cities', country: id, city: null, place: null, cat: null, map: null, globe: null });
  const openCity = (id: string) =>
    set({ level: 'places', city: id, place: null, cat: null, globe: null });
  const openPlace = (id: string) => set({ level: 'place', place: id });
  const toExplore = () =>
    set({
      level: null,
      cont: null,
      country: null,
      city: null,
      place: null,
      cat: null,
      map: null,
      globe: null,
    });
  const toContinent = () =>
    set({ level: 'countries', country: null, city: null, place: null, cat: null, map: null });
  const toCountry = () => set({ level: 'cities', city: null, place: null, cat: null });
  const toCity = () => set({ level: 'places', place: null });

  /* A flat id → place index, so the place view and the planner-open shortcut can
     resolve a place without walking the tree. */
  const placeById = useMemo(() => {
    const m: Record<string, FoundPlace> = {};
    for (const [cityId, places] of Object.entries(atlas.placesByCity)) {
      for (const p of places) m[p.id] = { ...p, cityId };
    }
    return m;
  }, [atlas.placesByCity]);

  const place = exPlace ? (placeById[exPlace] ?? null) : null;
  const cityName = (id: string | null) => (id ? (atlas.cityNameById[id] ?? '') : '');

  const country = useMemo(() => {
    if (!exCont) return null;
    return atlas.countriesByContinent[exCont]?.find((c) => c.id === exCountry) ?? null;
  }, [atlas.countriesByContinent, exCont, exCountry]);

  /* ── the grid for the current level ────────────────────────────── */

  const { cards, title, sub } = useMemo((): { cards: Card[]; title: string; sub: string } => {
    if (level === 'continents') {
      return {
        title: 'Explore the world',
        sub: 'Pick a continent to start.',
        cards: atlas.continents.map((c) => ({
          id: c.id,
          name: c.name,
          blurb: c.blurb,
          img: img(`cont-${c.id}`),
          onOpen: () => openContinent(c.id),
        })),
      };
    }
    if (level === 'countries') {
      return {
        title: 'Countries',
        sub: 'Where to next?',
        cards: (atlas.countriesByContinent[exCont ?? ''] ?? []).map((c) => ({
          id: c.id,
          name: c.name,
          blurb: c.blurb,
          img: img(`ctry-${c.id}`),
          onOpen: () => openCountry(c.id),
        })),
      };
    }
    if (level === 'cities') {
      return {
        title: 'Cities & regions',
        sub: '',
        cards: (atlas.citiesByCountry[exCountry ?? ''] ?? []).map((c) => ({
          id: c.id,
          name: c.name,
          blurb: '',
          img: img(`city-${c.id}`),
          onOpen: () => openCity(c.id),
        })),
      };
    }
    if (level === 'places') {
      let list = atlas.placesByCity[exCity ?? ''] ?? [];
      if (exCat !== 'All') list = list.filter((p) => p.cat === exCat);
      return {
        title: cityName(exCity),
        sub: 'Most-visited places',
        cards: list.map((p) => ({
          id: p.id,
          name: p.name,
          blurb: p.blurb,
          cat: p.cat,
          img: img(`poi-${p.id}`, 640, 440, p.cat),
          isFav: isFav(p.id),
          onOpen: () => openPlace(p.id),
        })),
      };
    }
    return { cards: [], title: '', sub: '' };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, atlas, exCont, exCountry, exCity, exCat, favOverlay, favoriteIds, set]);

  /* ── breadcrumbs ───────────────────────────────────────────────── */

  const crumbs = useMemo(() => {
    const out: { label: string; go: () => void }[] = [
      { label: 'Explore', go: toExplore },
    ];
    if (exCont && level !== 'continents') {
      const c = atlas.continents.find((x) => x.id === exCont);
      if (c) out.push({ label: c.name, go: toContinent });
    }
    if (exCountry && ['cities', 'places', 'place'].includes(level)) {
      out.push({ label: country?.name ?? '', go: toCountry });
    }
    if (exCity && ['places', 'place'].includes(level)) {
      out.push({ label: cityName(exCity), go: toCity });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, atlas, exCont, exCountry, exCity, country, set]);

  /* ── the place view ────────────────────────────────────────────── */

  const placeTrips = place ? (atlas.tripsByCity[place.cityId] ?? []) : [];
  const placeCountry = place ? (atlas.countryByCityId[place.cityId] ?? null) : null;
  const restaurants = place ? (atlas.restaurantsByCity[place.cityId] ?? []) : [];
  const inPlanner = place ? inPlan(place.id) : false;
  const placeFav = place ? isFav(place.id) : false;

  const catChips = useMemo(() => {
    if (level !== 'places' || !exCity) return [];
    const cats = atlas.placesByCity[exCity]?.map((p) => p.cat) ?? [];
    return ['All', ...Array.from(new Set(cats))];
  }, [level, atlas.placesByCity, exCity]);

  const mapPoints = useMemo(() => {
    if (level !== 'cities' || !exCountry) return [];
    return (atlas.citiesByCountry[exCountry] ?? [])
      .map((c) => atlas.cityCoordsById[c.id])
      .filter(Boolean) as [number, number][];
  }, [level, atlas.citiesByCountry, atlas.cityCoordsById, exCountry]);

  const mapNames = useMemo(() => {
    if (level !== 'cities' || !exCountry) return [];
    return (atlas.citiesByCountry[exCountry] ?? [])
      .filter((c) => atlas.cityCoordsById[c.id])
      .map((c) => c.name);
  }, [level, atlas.citiesByCountry, atlas.cityCoordsById, exCountry]);

  const globePins = useMemo(() => {
    const coordMap: Record<string, [number, number]> = {};
    for (const t of tripPins) coordMap[t.id] = t.coords;
    return buildGlobePins(atlas, tripPins, coordMap);
  }, [atlas, tripPins]);

  function onSelectGlobePin(pin: GlobePin) {
    if (pin.kind === 'trip' && pin.tripId) {
      router.push(routes.trip(pin.tripId));
      return;
    }
    if (pin.continentId && pin.countryId && pin.cityId) {
      set({
        level: 'places',
        cont: pin.continentId,
        country: pin.countryId,
        city: pin.cityId,
        place: null,
        cat: null,
        map: null,
        globe: null,
      });
    }
  }

  const isGrid = level !== 'place';

  return (
    <main className={`st-fade ${styles.main}`}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <span key={`${c.label}-${i}`} className={styles.crumbItem}>
            <button type="button" className={styles.crumb} onClick={c.go}>
              {c.label}
            </button>
            <span style={{ color: 'var(--color-neutral-400)' }}>/</span>
          </span>
        ))}
        <Link href={routes.planner} className={styles.plannerLink}>
          Your planner ({plannerCount})
        </Link>
      </nav>

      {isGrid && (
        <>
          <div className={styles.head}>
            <div style={{ flex: 1 }}>
              <h1 className={styles.h1}>{title}</h1>
              {sub && <p className={styles.sub}>{sub}</p>}
            </div>
            {level === 'continents' && (
              <div className={styles.viewToggle} role="group" aria-label="Atlas view mode">
                <button
                  type="button"
                  aria-pressed={!exGlobe}
                  className={!exGlobe ? styles.viewBtnActive : styles.viewBtn}
                  onClick={() => set({ globe: null })}
                >
                  Cards
                </button>
                <button
                  type="button"
                  aria-pressed={exGlobe}
                  className={exGlobe ? styles.viewBtnActive : styles.viewBtn}
                  onClick={() => set({ globe: '1' })}
                >
                  3D Globe
                </button>
              </div>
            )}
            {level === 'cities' && mapPoints.length > 0 && (
              <button
                type="button"
                className={styles.mapToggle}
                onClick={() => set({ map: exMap ? null : '1' })}
              >
                <IconMap size={16} />
                {exMap ? 'Hide map' : 'Show map'}
              </button>
            )}
          </div>

          {level === 'cities' && country && (
            <div className={`card ${styles.facts}`}>
              <div>
                <div className={styles.factLabel}>Language</div>
                <div style={{ fontWeight: 600 }}>{country.lang}</div>
              </div>
              <div>
                <div className={styles.factLabel}>Currency</div>
                <div style={{ fontWeight: 600 }}>{country.cur}</div>
              </div>
              <div>
                <div className={styles.factLabel}>Best season</div>
                <div style={{ fontWeight: 600 }}>{country.season}</div>
              </div>
            </div>
          )}

          {level === 'places' && catChips.length > 1 && (
            <div className={styles.catChips}>
              {catChips.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={exCat === c}
                  onClick={() => set({ cat: c === 'All' ? null : c })}
                  className={exCat === c ? styles.catOn : styles.catOff}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {level === 'continents' && !exGlobe && <TripAssistant surface="explore" />}

          {level === 'cities' && exMap && mapPoints.length > 0 && (
            <div className="card" style={{ padding: 10, marginBottom: 18 }}>
              <RouteMapLazy points={mapPoints} names={mapNames} height={520} />
            </div>
          )}

          {level === 'continents' && exGlobe ? (
            <div className="card" style={{ padding: 12, marginBottom: 18 }}>
              <CaminoGlobeLazy pins={globePins} height={500} onSelectPin={onSelectGlobePin} />
            </div>
          ) : (
            <div className={styles.grid}>
            {cards.map((c) => (
              <article key={c.id} className={`card elev-sm wf-rise ${styles.card}`}>
                <button type="button" className={styles.cardBtn} onClick={c.onOpen}>
                  <div className={`washed ${styles.cardMedia}`}>
                    <Photo src={c.img} alt="" />
                    {c.cat && (
                      <span className={`tag tag-accent-2 ${styles.cardCat}`}>{c.cat}</span>
                    )}
                    {c.isFav && (
                      <span className={styles.favDot}>
                        <IconHeart
                          size={17}
                          strokeWidth={2}
                          fill="var(--color-accent)"
                          stroke="var(--color-accent)"
                        />
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '16px 18px' }}>
                    <h2 className={styles.cardName}>{c.name}</h2>
                    {c.blurb && <p className={styles.cardBlurb}>{c.blurb}</p>}
                  </div>
                </button>
              </article>
            ))}
            </div>
          )}
        </>
      )}

      {!isGrid && !place && (
        <div className="card" style={{ padding: 40, textAlign: 'center', marginTop: 16 }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, margin: '0 0 8px' }}>
            Destination not found
          </h1>
          <p style={{ color: 'var(--color-neutral-700)', margin: '0 0 18px', fontSize: 14 }}>
            That place may have been archived or the link is incomplete.
          </p>
          <button type="button" className="btn btn-primary" onClick={toExplore}>
            Browse all continents
          </button>
        </div>
      )}

      {!isGrid && place && (
        <>
          <div className={`washed ${styles.hero}`}>
            <Photo src={img(`poi-${place.id}`, 1000, 560, place.cat)} alt={place.name} />
            <div className={styles.heroOverlay}>
              <span className="tag tag-accent-2" style={{ alignSelf: 'flex-start', marginBottom: 8 }}>
                {place.cat}
              </span>
              <div className={styles.heroName}>{place.name}</div>
              <div style={{ opacity: 0.9, marginTop: 2 }}>{cityName(place.cityId)}</div>
            </div>
          </div>

          <div className={styles.placeCols}>
            <div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
                <span className={styles.bestTime}>
                  <IconCalendar size={15} />
                  Best time to visit · {placeCountry?.season ?? '—'}
                </span>
              </div>

              <p className={styles.placeBlurb}>{place.blurb}</p>

              {placeTrips.length > 0 && (
                <>
                  <h2 className={styles.h2}>Trips that go here</h2>
                  <p className={styles.h2sub}>Join a group heading to this destination.</p>
                  <div className={styles.tripList}>
                    {placeTrips.map((t) => (
                      <article key={t.id} className={`card elev-sm ${styles.tripRow}`}>
                        <Link href={routes.trip(t.id)} className={styles.tripLink}>
                          <div className={`washed ${styles.tripMedia}`}>
                            <Photo src={t.img} alt="" />
                          </div>
                          <div className={styles.tripBody}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                              <span className={`tag ${t.tagClass}`} style={{ padding: '2px 10px', fontSize: 11 }}>
                                {t.kind}
                              </span>
                              <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>
                                {t.place}
                              </span>
                            </div>
                            <h3 className={styles.tripName}>{t.name}</h3>
                            <div style={{ fontSize: 13, color: 'var(--color-accent-700)', fontWeight: 600 }}>
                              {t.spots} · View trip <span aria-hidden="true">→</span>
                            </div>
                          </div>
                        </Link>
                      </article>
                    ))}
                  </div>
                </>
              )}

              <h2 className={styles.h2}>Gallery</h2>
              <div className={styles.gallery}>
                {['a', 'b', 'c'].map((s) => (
                  <div key={s} className={`washed ${styles.galleryCell}`}>
                    <Photo src={img(`poi-${place.id}-${s}`, 500, 500)} alt="" />
                  </div>
                ))}
              </div>

              <h2 className={styles.h2}>Where to eat nearby</h2>
              <div className={styles.eats}>
                {restaurants.map((r, i) => (
                  <div key={r.n} className={`card ${styles.eatRow}`}>
                    <div className={`washed ${styles.eatThumb}`}>
                      <Photo src={img(`rest-${place.cityId}${i}`, 200, 200)} alt="" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{r.n}</div>
                      <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>{r.c}</div>
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--color-accent)' }}>{r.p}</span>
                  </div>
                ))}
              </div>
            </div>

            <aside className={styles.placeAside}>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => onTogglePlan(place.id)}
              >
                {inPlanner ? 'In your planner ✓' : 'Add to planner'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => onToggleFav(place.id)}
              >
                {placeFav ? '♥ Saved to favourites' : '♡ Save to favourites'}
              </button>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
