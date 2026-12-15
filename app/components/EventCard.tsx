"use client";

import { useState } from "react";
import { AlertTriangle, ArrowUpRight, BadgeCheck, Calendar, Globe, MapPin, ShieldAlert, Trophy } from "lucide-react";
import type { PortalEvent } from "../../lib/events";

type ChipTone = "white" | "blue" | "green" | "yellow";

function Chip({ children, tone = "white" }: { children: React.ReactNode; tone?: ChipTone }) {
  const tones: Record<ChipTone, string> = {
    white: "bg-white",
    blue: "bg-nb-blue",
    green: "bg-nb-green",
    yellow: "bg-nb-yellow",
  };
  return <span className={`chip ${tones[tone]}`}>{children}</span>;
}

function Cover({ e }: { e: PortalEvent }) {
  // Some banners are hot-linked from organiser CDNs; if one fails to load,
  // fall back to the flat title cover instead of a broken-image icon.
  const [broken, setBroken] = useState(false);
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden border-b-4 border-black bg-black">
      {e.banner && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={e.banner}
          alt={e.bannerSource === "official" ? `Official banner for ${e.title}` : `Category illustration for ${e.title}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className={`h-full w-full ${e.bannerFit === "contain" ? "object-contain p-6" : "object-cover"}`}
        />
      ) : (
        // Flat colour cover — no gradient.
        <div className="flex h-full w-full items-center justify-center bg-nb-blue p-6 text-center">
          <span className="text-2xl font-bold text-black">{e.title}</span>
        </div>
      )}
      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
        <span className="border-2 border-black bg-black px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
          {e.category}
        </span>
        {e.bestFit && (
          <span className="border-2 border-black bg-nb-yellow px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-black">
            Best fit
          </span>
        )}
      </div>
      {e.status === "closed" && (
        <span className="absolute right-3 top-3 border-2 border-black bg-nb-red px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-black">
          Closed
        </span>
      )}
      {e.status === "ended" && (
        <span className="absolute right-3 top-3 border-2 border-black bg-white px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-black">
          Ended
        </span>
      )}
      {e.status === "unconfirmed" && (
        <span className="absolute right-3 top-3 border-2 border-black bg-nb-orange px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-black">
          Unconfirmed
        </span>
      )}
      <span className="absolute bottom-2 right-2 border-2 border-black bg-white px-1.5 py-0.5 text-[10px] font-bold text-black">
        {e.bannerSource === "official" ? "Official banner" : "Category illustration"}
      </span>
    </div>
  );
}

/**
 * The one event card, shared by Home and /must-attend (Swipe has its own
 * full-screen card by design). One design, one set of rules:
 * - lucide icons only, no emoji
 * - Verified / Unverified is always shown, never silently omitted
 * - Closed / ended events never get an Apply button — a disabled
 *   "Registration closed" state instead, so nobody taps Apply on a dead event
 */
export function EventCard({ e, typeLabel }: { e: PortalEvent; typeLabel?: string }) {
  const isDead = e.status === "closed" || e.status === "ended";
  return (
    <article className="card card-white flex flex-col overflow-hidden p-0">
      <Cover e={e} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          {typeLabel && <span className="tag text-[11px]">{typeLabel}</span>}
          <h3 className="text-lg font-bold leading-snug">{e.title}</h3>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Chip>
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> {e.dates || "Dates TBA"}
          </Chip>
          {e.mode && (
            <Chip tone="blue">
              {e.mode === "online" ? (
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {e.mode === "online" ? "Online" : e.mode === "hybrid" ? "Hybrid" : "Offline"}
            </Chip>
          )}
          {e.city && (
            <Chip>
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {e.city}
            </Chip>
          )}
          {e.fee && <Chip tone="green">{e.fee}</Chip>}
        </div>
        {e.prize && (
          <p className="mt-4 flex flex-wrap items-center gap-1.5 text-base font-bold">
            <span className="highlight inline-flex items-center gap-1.5 border-2 border-black">
              <Trophy className="h-4 w-4" aria-hidden="true" /> {e.prize}
            </span>
            <span className="text-xs font-bold uppercase text-neutral-700">prize</span>
          </p>
        )}
        {e.description && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-800">{e.description}</p>}
        {e.teams && <p className="mt-1 text-xs text-neutral-700">{e.teams}</p>}
        {e.notes && (
          <p className="mt-3 flex gap-1.5 border-2 border-black bg-nb-orange p-2.5 text-xs font-bold leading-relaxed text-black">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> {e.notes}
          </p>
        )}
        <div className="mt-4 flex items-center justify-between gap-3 border-t-[3px] border-black pt-4">
          <div className="text-sm">
            <span className="block text-[11px] font-bold uppercase tracking-wide text-neutral-700">Deadline</span>
            <span className="font-bold">{e.deadline || "TBA"}</span>
          </div>
          {e.verified ? (
            <span className="chip bg-nb-green">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Verified
            </span>
          ) : (
            <span className="chip border-dashed bg-white">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" /> Unverified
            </span>
          )}
        </div>
        {isDead ? (
          <span className="mt-4 block border-[3px] border-dashed border-black bg-nb-paper px-4 py-3 text-center text-sm font-bold text-neutral-800">
            Registration closed — check the organiser page for the next edition
          </span>
        ) : e.link ? (
          <a
            href={e.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apply to ${e.title} (opens the official page in a new tab)`}
            className="button mt-4 w-full text-sm"
          >
            Apply <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <span className="mt-4 block border-[3px] border-dashed border-black bg-nb-paper px-4 py-3 text-center text-sm font-bold text-neutral-800">
            Link unconfirmed — check the organiser page
          </span>
        )}
        {e.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1" aria-label="Tags">
            {e.tags.map((t) => (
              <li key={t} className="border-2 border-black bg-nb-paper px-1.5 py-0.5 text-[11px] font-bold">
                {t}
              </li>
            ))}
          </ul>
        )}
        {e.source && (
          <p className="mt-2 text-[11px] text-neutral-700">
            Source: {e.source}
            {e.addedDate ? ` · Added ${e.addedDate}` : ""}
          </p>
        )}
      </div>
    </article>
  );
}
