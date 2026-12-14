"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Eye,
  Heart,
  Info,
  MapPin,
  RotateCcw,
  Search,
  ShieldAlert,
  Star,
  Users,
} from "lucide-react";
import {
  COMMUNITY_CITIES,
  LAST_SCANNED,
  communityEvents,
  communityGroup,
  hackathonEvents,
  isClosingSoon,
  isFreeEvent,
  isPaidEvent,
  mustAttendEvents,
  watchlistItems,
} from "../lib/events";
import { EventCard } from "./components/EventCard";
import { MobileNav, SiteFooter, SiteHeader } from "./components/SiteChrome";

const CITIES = ["Bengaluru", "Pune", "Mumbai", "Delhi", "Chennai", "Hyderabad", "Kolkata", "Nagpur", "Online"];

/** In-page sections, in page order — the "On this page" strip links to each. */
const SECTIONS = [
  { href: "#events", label: "All hackathons", Icon: CalendarDays, tone: "button-yellow" },
  { href: "#planner", label: "Planner", Icon: Star, tone: "button-blue" },
  { href: "#community", label: "Community", Icon: Users, tone: "button-green" },
  { href: "#watchlist", label: "Watch-list", Icon: Eye, tone: "button-orange" },
  { href: "#sources", label: "About", Icon: Info, tone: "button-white" },
];

function SectionHeading({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <span className="tag">{kicker}</span>
      <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {children && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-800">{children}</p>}
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("");
  const [fee, setFee] = useState("");
  const [city, setCity] = useState("");
  const [mode, setMode] = useState("");
  const [timing, setTiming] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [aiOnly, setAiOnly] = useState(false);
  const [soonOnly, setSoonOnly] = useState(false);
  const [forYou, setForYou] = useState(false);
  const [communityCity, setCommunityCity] = useState("All");
  const [showAllClosing, setShowAllClosing] = useState(false);

  // No default filter: every filter starts empty/off, so All events show by default.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hackathonEvents.filter((e) => {
      if (q && ![e.title, e.description, e.dates, e.city, e.deadline, e.category, e.fee, e.prize, ...(e.tags || [])].join(" ").toLowerCase().includes(q)) return false;
      if (theme === "ai" && !/ai|genai|agent|ml/i.test([e.title, e.category, ...(e.tags || [])].join(" "))) return false;
      // "Free (Techsnap)", "Free entry"… count as free; unknown fees
      // ("UNCONFIRMED", null) are neither free nor paid.
      if (fee === "free" && !isFreeEvent(e)) return false;
      if (fee === "paid" && !isPaidEvent(e)) return false;
      if (city && !(e.city || "").toLowerCase().includes(city.toLowerCase())) return false;
      if (mode && e.mode !== mode) return false;
      if (timing === "soon" && !isClosingSoon(e)) return false;
      const when = `${e.dates} ${e.deadline}`;
      if (timing === "dec" && !/Dec[a-z]*\.?\s+2026/i.test(when)) return false;
      if (timing === "jan" && !/Jan[a-z]*\.?\s+2027/i.test(when)) return false;
      if (timing === "later" && !/(Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+2027/i.test(when)) return false;
      if (freeOnly && !isFreeEvent(e)) return false;
      if (aiOnly && !/ai|genai|agent/i.test([e.title, e.category, ...(e.tags || [])].join(" "))) return false;
      if (soonOnly && !isClosingSoon(e)) return false;
      if (forYou && !e.bestFit && !/ai|agent/i.test(e.category)) return false;
      return true;
    });
  }, [query, theme, fee, city, mode, timing, freeOnly, aiOnly, soonOnly, forYou]);

  const anyFilter = !!(query || theme || fee || city || mode || timing || freeOnly || aiOnly || soonOnly || forYou);
  const clearFilters = () => {
    setQuery("");
    setTheme("");
    setFee("");
    setCity("");
    setMode("");
    setTiming("");
    setFreeOnly(false);
    setAiOnly(false);
    setSoonOnly(false);
    setForYou(false);
  };

  const closingSoon = useMemo(() => hackathonEvents.filter(isClosingSoon), []);
  const communityFiltered = useMemo(
    () => (communityCity === "All" ? communityEvents : communityEvents.filter((e) => communityGroup(e) === communityCity)),
    [communityCity]
  );
  // Trust numbers, computed from the data — never typed by hand.
  const trust = useMemo(
    () => ({
      verified: hackathonEvents.filter((e) => e.verified).length,
      unconfirmed: hackathonEvents.filter((e) => e.status === "unconfirmed").length,
      closed: hackathonEvents.filter((e) => e.status === "closed" || e.status === "ended").length,
      noLink: hackathonEvents.filter((e) => !e.link).length,
    }),
    []
  );

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <SiteHeader current="home" />

      <main id="main" className="mx-auto max-w-6xl px-4 sm:px-5">
        {/* Hero — what the portal is for, in one look. */}
        <section className="card mt-6 p-6 sm:mt-8 sm:p-10" aria-labelledby="hero-title">
          <p className="tag">Devfolio · Unstop · Hack2Skill · MLH · Devpost — in one place</p>
          <h1 id="hero-title" className="mt-5 max-w-3xl text-4xl leading-[1.02] sm:text-6xl">
            Don&apos;t just attend one. Pick the <span className="bg-white px-2 [box-decoration-break:clone]">right 4–5</span> and
            build for them.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">
            Hackathons and community events for engineering students — AI / GenAI agents, Next.js, React, TypeScript and Python.
            <strong> Pick it here. Apply yourself.</strong> No auto-apply, ever.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 text-sm font-bold" aria-label="At a glance">
            <li className="border-[3px] border-black bg-white px-3 py-1.5">{hackathonEvents.length} hackathons</li>
            <li className="border-[3px] border-black bg-nb-blue px-3 py-1.5">{communityEvents.length} community events</li>
            <li className="border-[3px] border-black bg-nb-red px-3 py-1.5">{closingSoon.length} closing soon</li>
            <li className="border-[3px] border-black bg-nb-paper px-3 py-1.5">All events shown by default</li>
          </ul>
          <div className="mt-7 flex flex-wrap gap-4">
            <a href="/must-attend" className="button text-sm">
              <Star className="h-4 w-4" aria-hidden="true" /> Must Attend — {mustAttendEvents.length} shortlisted for you
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="/swipe" className="button button-white text-sm">
              <Heart className="h-4 w-4" aria-hidden="true" /> Swipe hackathons — one card at a time
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <form
            role="search"
            className="mt-7 flex max-w-xl"
            onSubmit={(ev) => {
              ev.preventDefault();
              document.getElementById("events")?.scrollIntoView();
            }}
          >
            <label htmlFor="hero-search" className="sr-only">
              Search hackathons
            </label>
            <input
              id="hero-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try 'Pune', 'AI agents', 'online', '₹1 lakh'…"
              className="input min-w-0 flex-1 px-4 text-sm sm:text-base"
            />
            <button type="submit" className="button -ml-1 shrink-0 px-4" aria-label="Show matching hackathons">
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* Trust strip — credibility up front, visible on mobile too */}
        <section aria-label="About this data" className="card card-white mt-8 p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <p className="border-[3px] border-black bg-nb-green p-3">
              <span className="block text-3xl font-bold">{trust.verified}</span>
              <span className="text-xs font-bold uppercase">verified</span>
            </p>
            <p className="border-[3px] border-black bg-nb-orange p-3">
              <span className="block text-3xl font-bold">{trust.unconfirmed}</span>
              <span className="text-xs font-bold uppercase">unconfirmed</span>
            </p>
            <p className="border-[3px] border-black bg-nb-red p-3">
              <span className="block text-3xl font-bold">{trust.closed}</span>
              <span className="text-xs font-bold uppercase">closed</span>
            </p>
            <p className="border-[3px] border-black bg-nb-blue p-3">
              <span className="block text-3xl font-bold">{trust.noLink}</span>
              <span className="text-xs font-bold uppercase">no official link</span>
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-neutral-800">
            <strong className="text-black">Last scanned {LAST_SCANNED}.</strong> This is a dated snapshot,
            refreshed by a daily scan — it does not fetch live listings when you open it.{" "}
            {trust.verified} of {hackathonEvents.length} hackathons are verified against the organiser&apos;s page;{" "}
            {trust.unconfirmed} are unconfirmed and {trust.closed} are closed; {trust.noLink} have no official link
            captured. Unconfirmed entries are labelled, never presented as certain — always verify the deadline on the
            official page before applying.
          </p>
        </section>

        {/* On this page — every section one tap away */}
        <nav aria-label="On this page" className="mt-8">
          <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 pr-6 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {SECTIONS.map(({ href, label, Icon, tone }) => (
              <li key={href} className="shrink-0">
                <a href={href} className={`button ${tone} h-10 border-[3px] px-3 text-sm`}>
                  <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* January clash */}
        <section className="card card-orange mt-6 flex gap-3 p-5" aria-labelledby="clash-title">
          <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="clash-title" className="text-lg font-bold">
              January clash — plan around it
            </h2>
            <p className="mt-1 text-sm leading-relaxed">
              CMR Hackfest 8–9 Jan, Goa Buildathon 16–17 Jan, and Innerve 11.0 / Hackcelerate 29–30 Jan 2027 clash with
              the hackathon being organised in January 2027. Pick 4–5 events, not all of them. HackKumbh 2026 Stage 1
              PPT was due 20 Nov 2026.
            </p>
          </div>
        </section>

        {/* Events */}
        <section id="events" className="mt-16 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading kicker="Browse" title="All hackathons">
              One filterable list. Nothing is filtered by default — &ldquo;For you&rdquo; is an optional manual filter.
            </SectionHeading>
            <span className="border-[3px] border-black bg-white px-3 py-1 text-sm font-bold" aria-live="polite">
              Showing {filtered.length} of {hackathonEvents.length}
            </span>
          </div>

          <div className="sticky top-[68px] z-30 mt-6 border-4 border-black bg-white p-3 shadow-nb">
            {/* Phones: one scrollable row, so the sticky bar never covers the list. */}
            <div className="no-scrollbar -m-1 flex gap-2 overflow-x-auto p-1 pb-2 pr-2 md:flex-wrap md:overflow-visible">
              <select value={theme} onChange={(e) => setTheme(e.target.value)} className="select shrink-0" aria-label="Theme">
                <option value="">All themes</option>
                <option value="ai">AI / GenAI</option>
              </select>
              <select value={fee} onChange={(e) => setFee(e.target.value)} className="select shrink-0" aria-label="Fee">
                <option value="">Any fee</option>
                <option value="free">Free only</option>
                <option value="paid">Paid entry</option>
              </select>
              <select value={timing} onChange={(e) => setTiming(e.target.value)} className="select shrink-0" aria-label="Timing">
                <option value="">Any date</option>
                <option value="soon">Closing soon</option>
                <option value="dec">December 2026</option>
                <option value="jan">January 2027</option>
                <option value="later">Feb 2027 onwards</option>
              </select>
              <select value={city} onChange={(e) => setCity(e.target.value)} className="select shrink-0" aria-label="City">
                <option value="">All cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select value={mode} onChange={(e) => setMode(e.target.value)} className="select shrink-0" aria-label="Mode">
                <option value="">Online / offline / hybrid</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="hybrid">Hybrid</option>
              </select>
              <button type="button" onClick={() => setFreeOnly(!freeOnly)} aria-pressed={freeOnly} className="toggle shrink-0">
                Free only
              </button>
              <button type="button" onClick={() => setAiOnly(!aiOnly)} aria-pressed={aiOnly} className="toggle shrink-0">
                AI / GenAI
              </button>
              <button type="button" onClick={() => setSoonOnly(!soonOnly)} aria-pressed={soonOnly} className="toggle shrink-0">
                Closing soon
              </button>
              <button type="button" onClick={() => setForYou(!forYou)} aria-pressed={forYou} className="toggle shrink-0">
                For you (optional)
              </button>
              {anyFilter && (
                <button type="button" onClick={clearFilters} className="toggle shrink-0 !bg-nb-red">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((e) => (
              <EventCard key={e.id} e={e} />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="card card-white mt-8 text-center">
              <p className="text-lg font-bold">No events match those filters</p>
              <p className="mt-1 text-sm text-neutral-800">Clear a filter to see all events again.</p>
              <button type="button" onClick={clearFilters} className="button button-yellow mt-4 text-sm">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear all filters
              </button>
            </div>
          )}
        </section>

        {/* Planner */}
        <section id="planner" className="mt-20 scroll-mt-24">
          <SectionHeading kicker="Plan" title="Planner — what to do, in what order">
            Closing soon: open events with a deadline in the next 30 days. Deadlines change — always verify on the
            official page before applying.
          </SectionHeading>
          <ol className="mt-6 space-y-3">
            {(showAllClosing ? closingSoon : closingSoon.slice(0, 12)).map((e, i) => (
              <li key={e.id} className="box flex items-center gap-3 p-3 text-sm sm:p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border-[3px] border-black bg-nb-yellow text-sm font-bold">
                  {i + 1}
                </span>
                <span className="flex-1">
                  <strong>{e.title}</strong> — {e.deadline || e.dates || "deadline TBA"}
                </span>
                {e.link && (
                  <a
                    className="button h-9 shrink-0 border-[3px] px-3 text-xs"
                    href={e.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Apply to ${e.title} (opens in a new tab)`}
                  >
                    Apply <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
            {closingSoon.length === 0 && (
              <li className="text-sm text-neutral-800">Nothing closing in the next few days in this snapshot.</li>
            )}
          </ol>
          {closingSoon.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAllClosing(!showAllClosing)}
              aria-expanded={showAllClosing}
              className="button button-white mt-5 text-sm"
            >
              {showAllClosing ? "Show fewer" : `Show all ${closingSoon.length} closing soon`}
            </button>
          )}
        </section>

        {/* Community */}
        <section id="community" className="mt-20 scroll-mt-24">
          <SectionHeading kicker="Meet" title="Community events">
            Meetups, pitch days, demo days and dev festivals — not hackathons — grouped by city.
          </SectionHeading>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter community events by city">
            {["All", ...COMMUNITY_CITIES].map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCommunityCity(c)}
                aria-pressed={communityCity === c}
                className="toggle"
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mt-8 space-y-10">
            {COMMUNITY_CITIES.filter((c) => communityCity === "All" || communityCity === c).map((cityName) => {
              const items = communityFiltered.filter((e) => communityGroup(e) === cityName);
              if (!items.length) return null;
              return (
                <div key={cityName}>
                  <h3 className="inline-flex items-center gap-1.5 border-[3px] border-black bg-nb-green px-3 py-1 text-lg font-bold shadow-nb-sm">
                    <MapPin className="h-5 w-5" aria-hidden="true" /> {cityName}
                    <span className="text-sm font-bold">({items.length})</span>
                  </h3>
                  <div className="mt-4 grid gap-5 md:grid-cols-2">
                    {items.map((e) => (
                      <div key={e.id} className="box p-4 text-sm">
                        <p className="flex items-start justify-between gap-2 font-bold">
                          <span>
                            {e.bestFit ? "Best fit — " : ""}
                            {e.title}
                          </span>
                          {e.verified ? (
                            <span className="chip shrink-0 bg-nb-green text-[11px]">
                              <BadgeCheck className="h-3 w-3" aria-hidden="true" /> Verified
                            </span>
                          ) : (
                            <span className="chip shrink-0 border-dashed text-[11px]">
                              <ShieldAlert className="h-3 w-3" aria-hidden="true" /> Unverified
                            </span>
                          )}
                        </p>
                        {e.description && <p className="mt-1.5 leading-relaxed text-neutral-800">{e.description}</p>}
                        <p className="mt-3 flex flex-wrap items-center gap-2">
                          {e.dates && (
                            <span className="chip">
                              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> {e.dates}
                            </span>
                          )}
                          {e.city && e.city !== cityName && (
                            <span className="chip bg-nb-blue">
                              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {e.city}
                            </span>
                          )}
                          {e.fee && <span className="chip bg-nb-paper">{e.fee}</span>}
                          {e.link ? (
                            <a
                              className="button button-yellow h-8 border-[3px] px-3 text-xs"
                              href={e.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${e.title} (opens in a new tab)`}
                            >
                              View <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="text-neutral-800">No link captured — search the organiser page.</span>
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Watchlist */}
        <section id="watchlist" className="mt-20 scroll-mt-24">
          <SectionHeading kicker="Watch" title="Watch-list — unconfirmed">
            Aggregator listings only. Details are not verified on organiser pages — check the official listing before
            planning anything.
          </SectionHeading>
          <ul className="mt-6 space-y-3 text-sm">
            {watchlistItems.map((w, i) => (
              <li key={i} className="box border-dashed p-4">
                <strong>{w.title}</strong> — {w.details}
                {w.link && (
                  <>
                    {" · "}
                    <a
                      className="nb-link inline-flex items-center gap-1"
                      href={w.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Listing <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Sources */}
        <section id="sources" className="card card-blue mt-20 scroll-mt-24 sm:p-8">
          <span className="tag">About</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">About — how this list is made</h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-black">
            <p>
              This portal is a dated snapshot, last scanned {LAST_SCANNED}. It does not fetch live listings when you
              open it — it is refreshed by a daily scan of Unstop, Devfolio, Hack2Skill, MLH (public listings only),
              Devpost and HackerEarth. Unstop / Devfolio / Hack2Skill are login- or JS-protected, so their new listings
              come from the daily scan, not from the automatic GitHub Action (see README and docs/ARCHITECTURE.md).
            </p>
            <p>
              <strong>What &ldquo;Verified&rdquo; means:</strong> the date, fee, prize and deadline were checked against
              the organiser&apos;s own page. &ldquo;Unverified&rdquo; means the entry came from an aggregator listing
              and its details have not been confirmed — treat its deadline as a lead, not a fact. Event images: 18
              cards use the organiser&apos;s official banner (stored in <code>public/banners/</code>); all other cards
              use a category illustration, labelled on the card — see <code>docs/BANNERS.md</code>. No banner URL was
              invented.
            </p>
            <p>
              Built by Pranav Shinde · Open source (MIT) ·{" "}
              <a className="nb-link" href="https://github.com/Iampranav009" target="_blank" rel="noopener noreferrer">
                github.com/Iampranav009
              </a>
            </p>
          </div>
        </section>

        <SiteFooter />
      </main>

      <MobileNav current="home" />
    </div>
  );
}
