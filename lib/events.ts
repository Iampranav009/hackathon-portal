import hackathons from "../data/events.json";
import community from "../data/community.json";
import watchlist from "../data/watchlist.json";
import { isFreeEntry, isPaidEntry } from "./event-search";

export type EventStatus = "open" | "closed" | "unconfirmed" | "ended";

export interface PortalEvent {
  id: string;
  title: string;
  slug: string;
  dates: string | null;
  deadline: string | null;
  city: string | null;
  mode: string | null; // "online" | "offline" | "hybrid" | null
  fee: string | null;
  prize: string | null;
  link: string | null;
  source: string | null;
  category: string;
  tags: string[];
  bestFit: boolean;
  verified: boolean;
  status: EventStatus;
  banner: string | null;
  bannerSource: "official" | "placeholder";
  bannerFit: "cover" | "contain";
  description: string | null;
  teams: string | null;
  notes: string | null;
  addedDate: string | null;
  lastScanned: string | null;
}

export interface WatchlistItem {
  title: string;
  details: string;
  link: string | null;
  verified: boolean;
  status: string;
  lastScanned: string | null;
}

export const LAST_SCANNED = "2026-12-11";
export const hackathonEvents: PortalEvent[] = (hackathons as { events: PortalEvent[] }).events;
export const communityEvents: PortalEvent[] = (community as { events: PortalEvent[] }).events;
export const watchlistItems: WatchlistItem[] = (watchlist as { events: WatchlistItem[] }).events;

export const COMMUNITY_CITIES = ["Bengaluru", "Pune", "Mumbai", "Delhi/NCR", "Chennai", "Online/Other"] as const;

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

const DEADLINE_DATE = /\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(20\d{2})\b/gi;

/** Every valid "12 Dec 2026"-style day mentioned in a catalog deadline, as UTC midnights. */
function deadlineDays(e: PortalEvent): number[] {
  return Array.from((e.deadline || "").matchAll(DEADLINE_DATE)).flatMap(([, day, month, year]) => {
    const index = MONTHS[month.toLowerCase().slice(0, 3)];
    const t = Date.UTC(Number(year), index, Number(day));
    return new Date(t).getUTCMonth() === index ? [t] : [];
  });
}

/** Return an exact, unambiguous day for a catalog deadline. */
export function registrationDeadlineDay(e: PortalEvent): number | null {
  const dates = Array.from((e.deadline || "").matchAll(DEADLINE_DATE));
  if (dates.length !== 1 || /(?:by|before|deadline|registration|apply|submit)/i.test(e.deadline || "") === false && /[–—]|\bto\b|\d\s*-\s*\d/.test(e.deadline || "")) return null;
  return deadlineDays(e)[0] ?? null;
}

const scanDay = Date.parse(`${LAST_SCANNED}T00:00:00Z`);

export function hasPassedRegistrationDeadline(e: PortalEvent): boolean {
  const day = registrationDeadlineDay(e);
  return day !== null && day < scanDay;
}

/**
 * Closing soon = an open event whose deadline text names a day within 30 days
 * after the last scan. Deadlines often list several dates ("Register by 20 Dec
 * 2026; R1 due 21 Dec 2026"), so any listed day in that window counts. Hiding a
 * card (hasPassedRegistrationDeadline) still needs one unambiguous day.
 */
export function isClosingSoon(e: PortalEvent): boolean {
  if (e.status !== "open") return false;
  return deadlineDays(e).some((day) => day >= scanDay && day - scanDay <= 30 * 86400000);
}

/**
 * "Must Attend" rule — Pranav's shortlist (3rd-year BE CSE, Yavatmal;
 * stack Next.js / React / TypeScript / Python, AI / GenAI agents).
 *
 * An event is Must Attend when ALL of these hold:
 *  1. status is "open" (closed / unconfirmed / ended events never qualify);
 *  2. it is relevant: bestFit is true, OR its category/tags mention
 *     AI / GenAI / agents / ML AND its fee is free or low-cost;
 *  3. it is reachable: mode is "online", OR its city is one of
 *     Bengaluru, Pune, Mumbai, Delhi, Chennai, Nagpur, Amravati or
 *     Yavatmal (a city string containing "Online" counts as online).
 *
 * Uses only fields already in the JSON (bestFit, tags, category, fee,
 * mode, city, status). No new fields, nothing invented: a null fee is
 * treated as "unknown", not as free, and a null city with a hybrid /
 * offline mode does not qualify on location.
 * See docs/ARCHITECTURE.md ("Must Attend" section) for the same rule.
 */
export const MUST_ATTEND_CITIES = [
  "Bengaluru",
  "Pune",
  "Mumbai",
  "Delhi",
  "Chennai",
  "Nagpur",
  "Amravati",
  "Yavatmal",
] as const;

/** Free, or a stated fee of ₹600 or less (a "low-cost" entry). Null fee = unknown, not free. */
export function isFreeOrLowCost(e: PortalEvent): boolean {
  if (!e.fee) return false;
  if (/^free/i.test(e.fee.trim())) return true;
  const m = e.fee.match(/₹\s*([\d,]+)/);
  if (m) {
    const amount = parseInt(m[1].replace(/,/g, ""), 10);
    if (!Number.isNaN(amount) && amount <= 600) return true;
  }
  return false;
}

/**
 * Free / Paid filters share the home page's strict rules (lib/event-search), so
 * "Free (finalists pay ₹1,000/team)" or "Free (unconfirmed)" isn't shown as free
 * on the swipe deck or Must Attend either. Unknown fees are neither Free nor Paid.
 */
export function isFreeEvent(e: PortalEvent): boolean {
  return isFreeEntry(e);
}

export function isPaidEvent(e: PortalEvent): boolean {
  return isPaidEntry(e);
}

export function isMustAttend(e: PortalEvent): boolean {
  if (e.status !== "open") return false;
  const haystack = [e.category, ...(e.tags || [])].join(" ");
  const isAI = /genai|agentic|ai agents|ai\/ml|\bai\b|\bml\b|agent/i.test(haystack);
  const relevant = e.bestFit || (isAI && isFreeOrLowCost(e));
  if (!relevant) return false;
  const city = (e.city || "").toLowerCase();
  const reachable =
    e.mode === "online" ||
    city.includes("online") ||
    MUST_ATTEND_CITIES.some((c) => city.includes(c.toLowerCase()));
  return reachable;
}

export const mustAttendHackathons: PortalEvent[] = hackathonEvents.filter(isMustAttend);
export const mustAttendCommunity: PortalEvent[] = communityEvents.filter(isMustAttend);
export const mustAttendEvents: PortalEvent[] = [...mustAttendHackathons, ...mustAttendCommunity];
