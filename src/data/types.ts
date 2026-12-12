/* Shapes for the data extracted from the Claude Design prototype.
   These mirror the prototype's literals exactly — where a field is a terse
   one-letter key (`n`, `t`, `d`, `q`, `a`) that is the source's own naming,
   kept so the data modules stay a faithful, regenerable copy. */

export type Coords = [number, number];

/* ── Trips ─────────────────────────────────────────────────────────── */

export interface Trip {
  id: string;
  name: string;
  place: string;
  kind: string;
  tagClass: string;
  cats: string[];
  spots: string;
  slotId: string;
  img: string;
  faces: string[];
  blurb: string;
}

export interface Filter {
  id: string;
  label: string;
}

export interface TripDetail {
  about1: string;
  about2: string;
  dates: string;
  cost: string;
  effort: string;
  ages: string;
  itinerary: { day: string; title: string; body: string }[];
}

export interface Route {
  id: string;
  name: string;
  meta: string;
  desc: string;
  comments: number;
  likes: number;
  slotId: string;
  img: string;
}

export interface Stop {
  n: string;
  name: string;
  days: string;
  note: string;
}

export interface Member {
  name: string;
  initials: string;
  role: string;
  /** true when the member represents the organising NGO */
  org?: boolean;
}

export interface Tab {
  id: string;
  label: string;
  /** raw inline SVG markup from the prototype */
  icon: string;
}

export interface ItineraryDay {
  day: string;
  date: string;
  title: string;
  body: string;
  tag: string;
  tagClass: string;
}

export interface PackingGroup {
  group: string;
  items: { id: string; t: string }[];
}

export interface ScheduleItem {
  time: string;
  title: string;
  tag: string;
  tagClass: string;
  done: boolean;
}

export interface ActivityItem {
  initials: string;
  who: string;
  text: string;
  when: string;
  tag?: string;
  tagClass?: string;
}

export interface Doc {
  t: string;
  s: string;
}

export interface Expense {
  who: string;
  initials: string;
  what: string;
  amount: number;
  per: number;
  when: string;
  /** set on expenses paid by the signed-in traveller */
  mine?: boolean;
}

/* ── Atlas ─────────────────────────────────────────────────────────── */

export interface Continent {
  id: string;
  name: string;
  blurb: string;
}

export interface Country {
  id: string;
  name: string;
  blurb: string;
  lang: string;
  cur: string;
  season: string;
}

export interface City {
  id: string;
  name: string;
}

export interface Place {
  id: string;
  name: string;
  cat: string;
  blurb: string;
}

export interface Restaurant {
  n: string;
  c: string;
  p: string;
}

/** A country appended to the atlas together with one seed city. */
export interface AtlasEntry {
  cont: string;
  id: string;
  name: string;
  lang: string;
  cur: string;
  season: string;
  blurb: string;
  city: {
    id: string;
    name: string;
    coords: Coords;
    /** [id, name, category, blurb] */
    places: [string, string, string, string][];
    /** [name, cuisine, price] */
    eats: [string, string, string][];
  };
}

export interface AtlasContent {
  name: string;
  city: string;
  status: string;
  cls: string;
  photos: number;
}

/* ── Organizer & admin console ─────────────────────────────────────── */

export interface NavItem {
  id: string;
  label: string;
  /** SVG path data */
  d: string;
}

export interface Kpi {
  label: string;
  val: string;
  delta: string;
  up: boolean;
  sub: string;
}

export interface Departure {
  name: string;
  when: string;
  fill: string;
  place: string;
  pct: number;
}

export interface Alert {
  kind: string;
  text: string;
  cta: string;
}

export interface Listing {
  id: string;
  name: string;
  place: string;
  status: string;
  fill: string;
  seed: string;
  price: string;
}

export interface KanbanCol {
  id: string;
  label: string;
}

export interface ModItem {
  id: string;
  who: string;
  trip: string;
  text: string;
  when: string;
  /** present on the review queue */
  rating?: number;
  /** present on flagged items */
  reason?: string;
}

export interface PriceTier {
  name: string;
  amount: string;
  note: string;
  pct: number;
}

export interface Payout {
  date: string;
  to: string;
  amount: string;
  status: string;
  cls: string;
}

export interface TeamMember {
  name: string;
  initials: string;
  role: string;
  email: string;
}

export interface Org {
  name: string;
  country: string;
  trips: number;
  rating: string;
  status: string;
  cls: string;
}

export interface User {
  name: string;
  initials: string;
  role: string;
  trips: number;
  joined: string;
  status: string;
}

export interface RosterEntry {
  name: string;
  initials: string;
  role: string;
  status: string;
  statusClass: string;
}

export interface Booking {
  id: string;
  name: string;
  place: string;
  when: string;
  paid: string;
  total: string;
  status: string;
  statusClass: string;
  seed: string;
}

/* ── Social proof, impact, notifications ───────────────────────────── */

export interface ReviewItem {
  who: string;
  initials: string;
  when: string;
  trip: string;
  rating: number;
  text: string;
  seed: string;
  photos: number;
}

export interface ReviewSet {
  /** the prototype carries this pre-formatted, e.g. "4.9" */
  avg: string;
  count: number;
  dist: { star: number; pct: number }[];
  items: ReviewItem[];
  faq: { q: string; a: string }[];
  safety: { t: string; d: string }[];
}

export interface Impact {
  hours: number;
  trips: number;
  countries: number;
  headline: string;
  badges: { name: string; earned: boolean; seed: string }[];
}

export interface Stat {
  n: string;
  l: string;
}

export interface Testimonial {
  q: string;
  who: string;
  trip: string;
  seed: string;
}

export interface Notif {
  id: string;
  kind: string;
  title: string;
  body: string;
  when: string;
  unread: boolean;
}

export interface TourStep {
  screen: string;
  caption: string;
  /** some steps deep-link the tour into a specific trip or group tab */
  activeTrip?: string;
  tab?: string;
}

/** A labelled point in the organizer's payout bar chart. */
export interface SeriesPoint {
  l: string;
  v: number;
}
