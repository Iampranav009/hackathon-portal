import { communityEvents, hackathonEvents, type PortalEvent } from "./events";

export const SITE_URL = "https://hackathon-portal-lake.vercel.app";
export const SITE_NAME = "Hackathon Portal";
export const HOME_TITLE = "Hackathons in India & Online | Hackathon Portal";
export const HOME_DESCRIPTION =
  "Find hackathons, coding competitions, and tech community events in India and online. Compare deadlines, eligibility, fees, locations, and topics.";

const bySlug = new Map<string, { event: PortalEvent; kind: "hackathon" | "community" }>();
for (const [events, kind] of [[hackathonEvents, "hackathon"], [communityEvents, "community"]] as const) {
  for (const event of events) {
    // Keep the existing catalog's stable slug and prefer the first record on collisions.
    if (event.slug && !bySlug.has(event.slug)) bySlug.set(event.slug, { event, kind });
  }
}

export const eventListings = Array.from(bySlug.values());
export const findEventListing = (slug: string) => bySlug.get(slug);
export const eventPath = (slug: string) => `/events/${encodeURIComponent(slug)}`;

export function safeExternalUrl(value: string | null): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function shouldIndexEvent(event: PortalEvent) {
  // Do not ask search engines to index unconfirmed, archived, or near-empty listings.
  return (
    event.verified &&
    event.status === "open" &&
    Boolean(event.description?.trim() && safeExternalUrl(event.link))
  );
}

export function eventDescription(event: PortalEvent, kind: "hackathon" | "community") {
  const place = event.mode === "online" ? "Online" : event.city?.trim();
  const fields = [
    kind === "hackathon" ? "Hackathon" : "Tech community event",
    place,
    event.dates?.trim(),
    event.fee?.trim(),
    event.description?.trim(),
  ].filter(Boolean).join(" · ");
  return fields.length > 155 ? `${fields.slice(0, 152).replace(/\s+\S*$/, "")}…` : fields;
}

export type ConfirmedEventFacts = {
  startDate: string;
  endDate?: string;
  venue: string;
  street: string;
  locality: string;
  region: string;
  country: string;
  postalCode: string;
  organizer: string;
  source: string;
};

// Add a record only after checking an organizer's actual event dates and full venue.
// Existing listings often mix qualifier, registration and finale dates; never infer them
// from free-text `dates` or reuse a registration deadline as an event date.
const confirmedEvents: Record<string, ConfirmedEventFacts> = {
  "innerve-11-0-ait-pune": {
    startDate: "2027-01-29",
    endDate: "2027-01-30",
    venue: "Army Institute of Technology, Dighi Hills",
    street: "Dighi Hills",
    locality: "Pune",
    region: "Maharashtra",
    country: "IN",
    postalCode: "411015",
    organizer: "AIT Open Source Software Club",
    source: "https://innerve-11.devfolio.co/",
  },
};

export function confirmedEventFacts(event: PortalEvent) {
  return shouldIndexEvent(event) && event.mode === "offline" ? confirmedEvents[event.slug] : undefined;
}

export function eventStructuredData(event: PortalEvent) {
  const facts = confirmedEventFacts(event);
  if (!facts) return undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    url: SITE_URL + eventPath(event.slug),
    ...(event.description?.trim() ? { description: event.description.trim() } : {}),
    ...(event.banner && event.bannerSource === "official" &&
      (event.banner.startsWith("/") || safeExternalUrl(event.banner))
      ? { image: [new URL(event.banner, SITE_URL).href] }
      : {}),
    startDate: facts.startDate,
    ...(facts.endDate ? { endDate: facts.endDate } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: facts.venue,
      address: {
        "@type": "PostalAddress",
        streetAddress: facts.street,
        addressLocality: facts.locality,
        addressRegion: facts.region,
        postalCode: facts.postalCode,
        addressCountry: facts.country,
      },
    },
    organizer: { "@type": "Organization", name: facts.organizer },
    sameAs: facts.source,
  };
}

export function serializeJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
