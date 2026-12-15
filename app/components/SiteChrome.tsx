"use client";

import { useEffect, useState } from "react";
import { Bookmark, CalendarDays, Eye, Heart, Home, Info, Menu, Star, Users, X, Zap } from "lucide-react";
import { LAST_SCANNED } from "../../lib/events";

/**
 * Shared site chrome — one header, one mobile bottom nav, one footer, so
 * Home, Must Attend and Swipe read as one product. Neubrutalism theme:
 * paper background, thick black outlines, flat primary fills, hard shadows,
 * lucide icons only (no emoji).
 *
 * Navigation split (per Pranav, 24 Nov 2026):
 * - Mobile bottom nav (all pages EXCEPT Swipe, which stays full-screen
 *   with no bottom nav): Home, Swipe, Events, Community.
 *   Events / Community are the /#events and /#community sections on Home.
 *   Sources is deliberately NOT in the bottom nav.
 * - Hamburger menu in the header (phones): Must Attend, Planner, Sources,
 *   Saved. On tablets (no bottom nav, not enough room for the full row)
 *   the hamburger lists every page. Large screens keep the full nav row.
 */

export type NavKey = "home" | "must-attend" | "swipe" | "events" | "community" | "planner" | "sources";

const DESKTOP_NAV: { href: string; label: string; key: NavKey }[] = [
  { href: "/", label: "Home", key: "home" },
  { href: "/must-attend", label: "Must Attend", key: "must-attend" },
  { href: "/swipe", label: "Swipe", key: "swipe" },
  { href: "/#events", label: "Events", key: "events" },
  { href: "/#community", label: "Community", key: "community" },
  { href: "/#planner", label: "Planner", key: "planner" },
  { href: "/#sources", label: "Sources", key: "sources" },
];

/**
 * Hamburger items. `phone: true` items show on phones (the four Pranav
 * picked); every item shows on tablets, where there is no bottom nav.
 */
const MENU_ITEMS: { href: string; label: string; key: NavKey | "saved" | "watchlist"; Icon: typeof Star; phone: boolean }[] = [
  { href: "/", label: "Home", key: "home", Icon: Home, phone: false },
  { href: "/must-attend", label: "Must Attend", key: "must-attend", Icon: Star, phone: true },
  { href: "/swipe", label: "Swipe", key: "swipe", Icon: Heart, phone: false },
  { href: "/#events", label: "Events", key: "events", Icon: CalendarDays, phone: false },
  { href: "/#community", label: "Community", key: "community", Icon: Users, phone: false },
  { href: "/#planner", label: "Planner", key: "planner", Icon: CalendarDays, phone: true },
  { href: "/#watchlist", label: "Watch-list", key: "watchlist", Icon: Eye, phone: false },
  { href: "/#sources", label: "Sources", key: "sources", Icon: Info, phone: true },
  { href: "/swipe#saved", label: "Saved", key: "saved", Icon: Bookmark, phone: true },
];

export function SiteHeader({ current }: { current?: NavKey }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the menu with Escape, like any other disclosure.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b-4 border-black bg-nb-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
        <a href="/" className="group flex min-w-0 items-center gap-2.5" aria-label="Hackathon Portal — home">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border-[3px] border-black bg-nb-yellow shadow-nb-sm transition-transform group-hover:-rotate-6">
            <Zap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-base font-bold tracking-tight">Hackathon Portal</span>
            <span className="hidden text-[11px] font-bold uppercase tracking-wide text-neutral-700 sm:block">
              For engineering students · India
            </span>
          </span>
        </a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {DESKTOP_NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              aria-current={current === n.key ? "page" : undefined}
              className={`border-[3px] px-3 py-1.5 text-sm font-bold transition-colors ${
                current === n.key
                  ? "border-black bg-black text-white shadow-[3px_3px_0_#2196F3]"
                  : "border-transparent hover:border-black hover:bg-nb-yellow"
              }`}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {/* Last-scanned badge is visible on phones too — it is a trust signal, not decoration. */}
          <span className="border-2 border-black bg-nb-green px-2 py-1 text-xs font-bold text-black">
            <span className="hidden sm:inline">Updated </span>
            {LAST_SCANNED}
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="button button-white h-10 w-10 border-[3px] p-0 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="site-menu" className="border-t-4 border-black bg-white px-4 py-3 lg:hidden" aria-label="More">
          <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {MENU_ITEMS.map(({ href, label, key, Icon, phone }) => (
              <li key={label} className={phone ? "" : "hidden md:block"}>
                <a
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={current === key ? "page" : undefined}
                  className={`flex items-center gap-3 border-[3px] border-black px-3 py-2.5 text-sm font-bold shadow-nb-sm hover:bg-nb-yellow ${
                    current === key ? "bg-nb-yellow" : "bg-white"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

/**
 * Phone-only bottom nav: exactly four items — Home, Swipe, Events,
 * Community. Shown on every page EXCEPT /swipe (the Swipe page renders
 * no MobileNav at all, so it stays full-screen).
 */
export function MobileNav({ current }: { current?: NavKey }) {
  const items = [
    { href: "/", label: "Home", key: "home" as const, Icon: Home },
    { href: "/swipe", label: "Swipe", key: "swipe" as const, Icon: Heart },
    { href: "/#events", label: "Events", key: "events" as const, Icon: CalendarDays },
    { href: "/#community", label: "Community", key: "community" as const, Icon: Users },
  ];
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t-4 border-black bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Primary"
    >
      <div className="grid grid-cols-4 text-center">
        {items.map(({ href, label, key, Icon }, i) => (
          <a
            key={label}
            href={href}
            aria-current={current === key ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${
              i > 0 ? "border-l-[3px] border-black" : ""
            } ${current === key ? "bg-nb-yellow" : "bg-white active:bg-nb-yellow"}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-4 border-black pb-8 pt-8 text-center">
      <p className="inline-block -rotate-1 border-[3px] border-black bg-nb-yellow px-3 py-1 text-base font-bold shadow-nb">
        Pick it here. Apply yourself.
      </p>
      <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-neutral-800">
        Last scanned {LAST_SCANNED} · Dated snapshot, refreshed by a daily scan — this page does not fetch live
        listings when you open it. Sources: Unstop, Devfolio, Hack2Skill, MLH (public listings), Devpost,
        HackerEarth. Open source (MIT) by Pranav Shinde.
      </p>
    </footer>
  );
}
