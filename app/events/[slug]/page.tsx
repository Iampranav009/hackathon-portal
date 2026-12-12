import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  confirmedEventFacts,
  eventDescription,
  eventListings,
  eventPath,
  eventStructuredData,
  findEventListing,
  safeExternalUrl,
  serializeJsonLd,
  shouldIndexEvent,
  SITE_NAME,
  SITE_URL,
} from "../../../lib/event-seo";

type Props = { params: { slug: string } };

const modeNames: Record<string, string> = { online: "Online", offline: "In person", hybrid: "Hybrid" };
const statusNames: Record<string, string> = { open: "Open", closed: "Registration closed", ended: "Ended", unconfirmed: "Unconfirmed" };

export function generateStaticParams() {
  // Keep archival pages available on demand without building them all on each scan.
  return eventListings.filter(({ event }) => shouldIndexEvent(event)).map(({ event }) => ({ slug: event.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const listing = findEventListing(params.slug);
  if (!listing) return { title: "Event not found", robots: { index: false, follow: true } };
  const { event, kind } = listing;
  const description = eventDescription(event, kind);
  const url = eventPath(event.slug);
  const image = event.bannerSource === "official" && event.banner &&
    (event.banner.startsWith("/") || safeExternalUrl(event.banner)) ? event.banner : undefined;
  return {
    title: event.title,
    description,
    alternates: { canonical: url },
    robots: { index: shouldIndexEvent(event), follow: true },
    openGraph: { title: event.title, description, url, type: "website", ...(image ? { images: [image] } : {}) },
    twitter: { title: event.title, description, card: image ? "summary_large_image" : "summary", ...(image ? { images: [image] } : {}) },
  };
}

export default function EventDetail({ params }: Props) {
  const listing = findEventListing(params.slug);
  if (!listing) notFound();
  const { event, kind } = listing;
  const link = safeExternalUrl(event.link);
  const eventData = eventStructuredData(event);
  const facts = confirmedEventFacts(event);
  const path = eventPath(event.slug);
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Events", item: `${SITE_URL}/events` },
      { "@type": "ListItem", position: 3, name: event.title, item: SITE_URL + path },
    ],
  };
  const rows: [string, string][] = [
    ["Dates", event.dates || "To be announced"],
    ["Registration deadline", event.deadline || "Not published"],
    ["Location", facts ? `${facts.venue}, ${facts.locality}, ${facts.region} ${facts.postalCode}` : event.city || (event.mode === "online" ? "Online" : "Not published")],
    ["Format", event.mode ? modeNames[event.mode] ?? event.mode : "Not published"],
    ["Registration fee", event.fee || "Not published"],
  ];
  if (event.teams) rows.push(["Team / eligibility", event.teams]);
  if (event.prize) rows.push(["Prizes", event.prize]);
  if (facts) rows.push(["Organizer", facts.organizer]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 py-10 text-slate-950 sm:px-8 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      {eventData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(eventData) }} />}
      <div className="mx-auto max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm font-semibold text-blue-800">
          <Link href="/" className="underline underline-offset-4">{SITE_NAME}</Link>
          <span aria-hidden="true" className="text-slate-500">/</span>
          <Link href="/events" className="underline underline-offset-4">Events</Link>
        </nav>
        <article className="rounded-[2rem] border border-white/80 bg-white/85 p-6 shadow-sm backdrop-blur-xl sm:p-10">
          <p className="text-sm font-bold tracking-wide text-blue-800">{kind === "hackathon" ? "Hackathon" : "Community event"}</p>
          <h1 className="mt-2 break-words text-4xl font-bold tracking-tight sm:text-5xl">{event.title}</h1>
          <p className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-slate-800">
            <span className="rounded-full bg-slate-100 px-3 py-1">{statusNames[event.status] ?? "Status unknown"}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1">{event.verified ? "Verified listing" : "Unverified listing"}</span>
          </p>
          {event.description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-700">{event.description}</p>}
          <dl className="mt-8 grid gap-3 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-200 bg-white/85 p-4">
                <dt className="text-sm font-medium text-slate-700">{label}</dt>
                <dd className="mt-1 break-words text-base font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {event.notes && <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">{event.notes}</p>}
          {event.tags.length > 0 && (
            <ul aria-label="Topics" className="mt-6 flex flex-wrap gap-2">
              {event.tags.map((tag, index) => <li key={`${tag}-${index}`} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-800">{tag}</li>)}
            </ul>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            {link && (
              <a href={link} target="_blank" rel="noopener noreferrer" className="rounded-full bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                {event.status === "open" ? "View registration" : "Check original listing"}
              </a>
            )}
            {event.source && <p className="text-sm text-slate-700">Source: {event.source}</p>}
          </div>
          <p className="mt-4 text-sm text-slate-700">Confirm dates and application requirements on the original listing before making plans.</p>
        </article>
      </div>
    </main>
  );
}
