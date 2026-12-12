import type { Metadata } from "next";
import Link from "next/link";
import { eventListings, eventPath } from "../../lib/event-seo";

const description =
  "Browse hackathons, coding competitions and tech community events. Find event dates, registration deadlines, venues and fees in India and online.";

export const metadata: Metadata = {
  title: "Browse hackathons and tech events",
  description,
  alternates: { canonical: "/events" },
  openGraph: { title: "Browse hackathons and tech events", description, url: "/events", type: "website" },
  twitter: { title: "Browse hackathons and tech events", description, card: "summary" },
};

export default function EventsDirectory() {
  const openEvents = eventListings.filter(({ event }) => event.status === "open");

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 py-10 text-slate-950 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm font-semibold text-blue-800 underline underline-offset-4">
          Hackathon Portal
        </Link>

        <header className="mb-8 mt-5 rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:p-10">
          <p className="text-sm font-bold tracking-wide text-blue-800">Event directory</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Hackathons and tech events</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
            Browse open listings in India and online. Each event page includes the dates and registration details we have,
            plus a link to the original listing when available.
          </p>
        </header>

        {(["hackathon", "community"] as const).map((kind) => (
          <section key={kind} className="mb-8" aria-labelledby={kind}>
            <h2 id={kind} className="mb-4 text-2xl font-bold tracking-tight">
              {kind === "hackathon" ? "Hackathons and coding competitions" : "Community and developer events"}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {openEvents.filter((listing) => listing.kind === kind).map(({ event }) => (
                <li key={event.slug}>
                  <Link
                    href={eventPath(event.slug)}
                    prefetch={false}
                    className="block h-full rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm transition hover:border-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    <span className="block font-bold leading-snug">{event.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-700">
                      {[event.mode === "online" ? "Online" : event.city, event.dates, event.fee].filter(Boolean).join(" · ") || "Details to be announced"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
