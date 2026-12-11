"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Heart, MapPin, Search, ShieldAlert, Star, X } from "lucide-react";
import {
  COMMUNITY_CITIES,
  LAST_SCANNED,
  communityEvents,
  hackathonEvents,
  isClosingSoon,
  watchlistItems,
} from "../lib/events";
import Link from "next/link";
import { isAiEvent, isFreeEntry, isPaidEntry, searchHackathons } from "../lib/event-search";
import { EventCard } from "./components/EventCard";
import { MobileNav, SiteFooter, SiteHeader } from "./components/SiteChrome";

const CITIES = ["Bengaluru", "Pune", "Mumbai", "Delhi", "Chennai", "Hyderabad", "Kolkata", "Nagpur", "Online"];

const RESULT_BATCH = 24;
const selectCls = "portal-filter";
const toggleCls = (active: boolean) =>
  `portal-filter portal-toggle ${active ? "portal-toggle-active" : ""}`;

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
  const [resultLimit, setResultLimit] = useState(RESULT_BATCH);

  // No default filter: every filter starts empty/off, so All events show by default.
  const filtered = useMemo(() => {
    const matching = hackathonEvents.filter((e) => {
      if (theme === "ai" && !isAiEvent(e)) return false;
      if (fee === "free" && !isFreeEntry(e)) return false;
      if (fee === "paid" && !isPaidEntry(e)) return false;
      if (city && !(e.city || "").toLowerCase().includes(city.toLowerCase())) return false;
      if (mode && e.mode !== mode) return false;
      if (timing === "soon" && !isClosingSoon(e)) return false;
      if (timing === "dec" && !/Dec 2026/.test(`${e.dates} ${e.deadline}`)) return false;
      if (timing === "jan" && !/Jan 2027/.test(`${e.dates} ${e.deadline}`)) return false;
      if (timing === "later" && !/(?:Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) 2027|20(?:2[89]|[3-9][0-9])/.test(`${e.dates} ${e.deadline}`)) return false;
      if (freeOnly && !isFreeEntry(e)) return false;
      if (aiOnly && !isAiEvent(e)) return false;
      if (soonOnly && !isClosingSoon(e)) return false;
      if (forYou && !e.bestFit && !isAiEvent(e)) return false;
      return true;
    });
    return searchHackathons(matching, query);
  }, [query, theme, fee, city, mode, timing, freeOnly, aiOnly, soonOnly, forYou]);

  useEffect(() => setResultLimit(RESULT_BATCH), [filtered]);

  const closingSoon = useMemo(() => hackathonEvents.filter(isClosingSoon), []);
  const communityFiltered = useMemo(
    () => (communityCity === "All" ? communityEvents : communityEvents.filter((e) => e.city === communityCity)),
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
  const hasFilters = Boolean(query || theme || fee || city || mode || timing || freeOnly || aiOnly || soonOnly || forYou);

  return (
    <div className="portal-shell min-h-screen pb-24 md:pb-0">
      <SiteHeader current="home" />

      <main id="home" className="mx-auto max-w-6xl px-5">
        <section className="portal-hero" aria-labelledby="portal-heading">
          <div className="portal-hero-copy">
            <p className="portal-kicker"><span /> THE HACKATHON FINDER</p>
            <h1 id="portal-heading">Find your<br className="hidden sm:block" /> next <em>build.</em></h1>
            <p className="portal-intro">Discover hackathons and developer events in India. Search by city, tech stack or prize, or swipe to find something unexpected.</p>
            <div className="portal-hero-actions">
              <a href="#events" className="portal-button portal-button-primary">Explore hackathons <ArrowRight size={17} aria-hidden="true" /></a>
              <Link href="/must-attend" className="portal-button portal-button-secondary"><Star size={16} aria-hidden="true" /> Must Attend</Link>
            </div>
          </div>
          <Link href="/swipe" className="portal-deck-teaser" aria-label="Open Swipe mode">
            <div className="portal-deck-glow" aria-hidden="true" />
            <div className="portal-deck-back portal-deck-back-one" aria-hidden="true" />
            <div className="portal-deck-back portal-deck-back-two" aria-hidden="true" />
            <div className="portal-deck-face">
              <span className="portal-deck-name"><span className="portal-deck-glyph"><Heart size={17} aria-hidden="true" /></span> THE SWIPE DECK</span>
              <span className="portal-deck-heading">One card.<br />One possibility.</span>
              <span className="portal-deck-hint">Skip, save, or apply.</span>
              <span className="portal-deck-link">Try Swipe mode <ArrowRight size={15} aria-hidden="true" /></span>
            </div>
          </Link>
        </section>

        <div className="portal-trust" aria-label="Listing snapshot">
          <span><BadgeCheck size={16} aria-hidden="true" /> {trust.verified} verified hackathons</span>
          <span>{communityEvents.length} community events</span>
          <a href="#sources">Last scanned {LAST_SCANNED}</a>
        </div>

        {/* Events */}
        <section id="events" className="mt-12 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">Explore hackathons</h2>
              <p className="mt-1 text-sm text-neutral-500">
                Browse everything or narrow it down to what fits.
              </p>
            </div>
            <Link href="/events" className="portal-text-link">Event directory <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>

          <div className="portal-discovery">
            <label className="portal-search">
              <Search size={20} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try Pune, free online, or AI agents"
                aria-label="Search hackathons"
              />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={16} aria-hidden="true" /></button>}
            </label>
            <div className="portal-filters">
              <select value={theme} onChange={(e) => setTheme(e.target.value)} className={selectCls} aria-label="Theme">
                <option value="">All themes</option>
                <option value="ai">AI / GenAI</option>
              </select>
              <select value={fee} onChange={(e) => setFee(e.target.value)} className={selectCls} aria-label="Fee">
                <option value="">Any fee</option>
                <option value="free">Free only</option>
                <option value="paid">Paid entry</option>
              </select>
              <select value={timing} onChange={(e) => setTiming(e.target.value)} className={selectCls} aria-label="Timing">
                <option value="">Any date</option>
                <option value="soon">Closing soon</option>
                <option value="dec">December 2026</option>
                <option value="jan">January 2027</option>
                <option value="later">Feb 2027 onwards</option>
              </select>
              <select value={city} onChange={(e) => setCity(e.target.value)} className={selectCls} aria-label="City">
                <option value="">All cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select value={mode} onChange={(e) => setMode(e.target.value)} className={selectCls} aria-label="Mode">
                <option value="">Online / offline / hybrid</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="hybrid">Hybrid</option>
              </select>
              <button onClick={() => setFreeOnly(!freeOnly)} aria-pressed={freeOnly} className={toggleCls(freeOnly)}>
                Free only
              </button>
              <button onClick={() => setAiOnly(!aiOnly)} aria-pressed={aiOnly} className={toggleCls(aiOnly)}>
                AI / GenAI
              </button>
              <button onClick={() => setSoonOnly(!soonOnly)} aria-pressed={soonOnly} className={toggleCls(soonOnly)}>
                Closing soon
              </button>
              <button onClick={() => setForYou(!forYou)} aria-pressed={forYou} className={toggleCls(forYou)}>
                For you (optional)
              </button>
            </div>
          </div>

          <div className="portal-result-line">
            <p role="status" className="text-sm text-neutral-600"><strong className="text-neutral-900">{filtered.length}</strong> of {hackathonEvents.length} hackathons</p>
            {hasFilters && <button type="button" onClick={clearFilters} className="portal-text-link">Reset filters</button>}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, resultLimit).map((e) => (
              <EventCard key={e.id} e={e} />
            ))}
          </div>
          {filtered.length > resultLimit && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={() => setResultLimit((limit) => limit + RESULT_BATCH)} className="portal-button portal-button-secondary">
                Show {Math.min(RESULT_BATCH, filtered.length - resultLimit)} more hackathons
              </button>
              <span className="text-sm text-neutral-500">Showing {resultLimit} of {filtered.length}</span>
            </div>
          )}
          {filtered.length === 0 && (
            <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-8 text-center">
              <p className="font-bold text-neutral-900">No events match those filters</p>
              <p className="mt-1 text-sm text-neutral-500">Try a different search, or reset the filters to start over.</p>
            </div>
          )}
        </section>

        {/* Planner */}
        <section id="planner" className="mt-14 scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            Planner — what to do, in what order
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Closing soon: open events with a deadline in the next 30 days. Deadlines change — always verify on the
            official page before applying.
          </p>
          <ol className="mt-5 space-y-2">
            {(showAllClosing ? closingSoon : closingSoon.slice(0, 12)).map((e, i) => (
              <li
                key={e.id}
                className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white/85 p-4 text-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <span className="flex-1">
                  <strong>{e.title}</strong> — {e.deadline || e.dates || "deadline TBA"}
                </span>
                {e.link && (
                  <a
                    className="inline-flex shrink-0 items-center gap-1 font-bold text-teal-700"
                    href={e.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Apply <ArrowRight className="h-4 w-4" />
                  </a>
                )}
              </li>
            ))}
            {closingSoon.length === 0 && (
              <li className="text-sm text-neutral-500">No confirmed deadlines in the next 30 days in this snapshot.</li>
            )}
          </ol>
          {closingSoon.length > 12 && (
            <button
              onClick={() => setShowAllClosing(!showAllClosing)}
              className="mt-4 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-teal-700"
            >
              {showAllClosing ? "Show fewer" : `Show all ${closingSoon.length} closing soon`}
            </button>
          )}
        </section>

        {/* Community */}
        <section id="community" className="mt-14 scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">Community events</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Meetups, pitch days, demo days and dev festivals — not hackathons — grouped by city.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["All", ...COMMUNITY_CITIES].map((c) => (
              <button
                key={c}
                onClick={() => setCommunityCity(c)}
                aria-pressed={communityCity === c}
                className={toggleCls(communityCity === c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mt-6 space-y-8">
            {COMMUNITY_CITIES.filter((c) => communityCity === "All" || communityCity === c).map((cityName) => {
              const items = communityFiltered.filter((e) => e.city === cityName);
              if (!items.length) return null;
              return (
                <div key={cityName}>
                  <h3 className="flex items-center gap-1.5 text-lg font-bold text-neutral-900">
                    <MapPin className="h-5 w-5 text-teal-700" /> {cityName}
                    <span className="text-sm font-semibold text-neutral-500">({items.length})</span>
                  </h3>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {items.map((e) => (
                      <div key={e.id} className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm">
                        <p className="flex items-start justify-between gap-2 font-bold text-neutral-900">
                          <span>
                            {e.bestFit ? "Best fit — " : ""}
                            {e.title}
                          </span>
                          {e.verified ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800">
                              <BadgeCheck className="h-3 w-3" /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-600">
                              <ShieldAlert className="h-3 w-3" /> Unverified
                            </span>
                          )}
                        </p>
                        <p className="mt-1 leading-relaxed text-neutral-600">{e.description || e.dates || ""}</p>
                        <p className="mt-2 flex flex-wrap items-center gap-2">
                          {e.fee && (
                            <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-700">
                              {e.fee}
                            </span>
                          )}
                          {e.link ? (
                            <a
                              className="inline-flex items-center gap-1 font-bold text-teal-700"
                              href={e.link}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View <ArrowRight className="h-4 w-4" />
                            </a>
                          ) : (
                            <span className="text-neutral-500">No link captured — search the organiser page.</span>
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
        <section id="watchlist" className="mt-14">
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            Watch-list — unconfirmed
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Aggregator listings only. Details are not verified on organiser pages — check the official listing before
            planning anything.
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            {watchlistItems.map((w, i) => (
              <li key={i} className="rounded-2xl border border-neutral-200 bg-white p-4">
                <strong>{w.title}</strong> — {w.details}
                {w.link && (
                  <>
                    {" · "}
                    <a
                      className="inline-flex items-center gap-1 font-bold text-teal-700"
                      href={w.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Listing <ArrowRight className="h-4 w-4" />
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Sources */}
        <section
          id="sources"
          className="mt-14 scroll-mt-24 rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8"
        >
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            About — how this list is made
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-neutral-600">
            <p>
              This portal is a dated snapshot, last scanned {LAST_SCANNED}. {trust.unconfirmed} hackathons are unconfirmed, {trust.closed} have closed or ended, and {trust.noLink} do not have an organiser link recorded. It does not fetch live listings when you
              open it — it is refreshed by a daily scan of Unstop, Devfolio, Hack2Skill, MLH (public listings only),
              Devpost and HackerEarth. Unstop / Devfolio / Hack2Skill are login- or JS-protected, so their new listings
              come from the daily scan, not from the automatic GitHub Action (see README and docs/ARCHITECTURE.md).
            </p>
            <p>
              <strong className="text-neutral-900">What &ldquo;Verified&rdquo; means:</strong> the date, fee, prize and
              deadline were checked against the organiser&apos;s own page. &ldquo;Unverified&rdquo; means the entry came
              from an aggregator listing and its details have not been confirmed — treat its deadline as a lead, not a
              fact. Event images: 18 cards use the organiser&apos;s official banner (stored in{" "}
              <code>public/banners/</code>); all other cards use a category illustration, labelled on the card — see{" "}
              <code>docs/BANNERS.md</code>. No banner URL was invented.
            </p>
            <p>
              Built by Pranav Shinde · Open source (MIT) ·{" "}
              <a
                className="font-bold text-teal-700"
                href="https://github.com/Iampranav009"
                target="_blank"
                rel="noopener noreferrer"
              >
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
