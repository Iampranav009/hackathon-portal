"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Heart,
  Home,
  MapPin,
  Share2,
  Star,
  Ticket,
  Trophy,
  Undo2,
  X,
} from "lucide-react";
import { communityEvents, hackathonEvents, isClosingSoon, isFreeEvent, isMustAttend, type PortalEvent } from "../../lib/events";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Toggle } from "../../components/ui/toggle";
import { SiteHeader } from "../components/SiteChrome";

// localStorage keys — saved / applied / skipped survive a reload.
const LS_SAVED = "hackathon-portal-saved";
const LS_APPLIED = "hackathon-portal-applied";
const LS_SKIPPED = "hackathon-portal-skipped";

type DeckType = "hackathons" | "community";
type Action = "save" | "skip" | "apply" | "applied";
type View = "deck" | "saved" | "applied";

/** What one swipe changed, so Undo can put every list back exactly. */
interface HistoryEntry {
  id: string;
  wasSaved: boolean;
  wasApplied: boolean;
  wasSkipped: boolean;
}

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Private mode / full storage: deck still works for this session.
  }
}

const add = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);
const remove = (list: string[], id: string) => list.filter((x) => x !== id);
const setMember = (list: string[], id: string, member: boolean) => (member ? add(list, id) : remove(list, id));

const isDead = (e: PortalEvent) => e.status === "closed" || e.status === "ended";

/** Best-effort parse of the free-text deadline ("Apply by 27 Nov 2026", "~30 Dec 2026", …). */
function deadlineTime(e: PortalEvent): number {
  if (!e.deadline) return Number.POSITIVE_INFINITY;
  const m = e.deadline.match(/(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(20\d\d)/i);
  if (!m) return Number.POSITIVE_INFINITY;
  const t = Date.parse(`${m[2]} ${m[1]}, ${m[3]}`);
  return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t;
}

/**
 * Deck order: Must Attend first, then by deadline (soonest first).
 * The main deck is open events only; the Saved / Applied views include
 * everything you saved or applied to, even if it has since closed.
 */
function buildDeck(kind: DeckType, openOnly: boolean): PortalEvent[] {
  const source = kind === "hackathons" ? hackathonEvents : communityEvents;
  const pool = openOnly ? source.filter((e) => e.status === "open") : source;
  const must = pool.filter(isMustAttend).sort((a, b) => deadlineTime(a) - deadlineTime(b));
  const rest = pool.filter((e) => !isMustAttend(e)).sort((a, b) => deadlineTime(a) - deadlineTime(b));
  return [...must, ...rest];
}

export default function Swipe() {
  const [mounted, setMounted] = useState(false);
  const [deckType, setDeckType] = useState<DeckType>("hackathons");
  const [mustOnly, setMustOnly] = useState(false);
  const [freeOnly, setFreeOnly] = useState(false);
  const [view, setView] = useState<View>("deck");
  const [saved, setSaved] = useState<string[]>([]);
  const [applied, setApplied] = useState<string[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  // Cards already acted on in the current view this session. Without it a
  // saved card swiped right in the Saved view stayed on top for ever.
  const [passed, setPassed] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Hot-linked banners that failed to load fall back to the title cover.
  const [brokenBanners, setBrokenBanners] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [leaving, setLeaving] = useState<"" | "left" | "right" | "up">("");
  const leavingRef = useRef(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  // Drag state lives in a ref, not React state: pointermove/up must read the
  // *latest* position, not the value captured by the render that created the
  // handler (a fast flick could otherwise end below the threshold and snap back).
  const dragRef = useRef({
    active: false,
    locked: "" as "" | "h" | "v" | "up",
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    lastX: 0,
    lastT: 0,
    velocityX: 0,
    pointerId: -1,
    // True when the finger started on the banner (non-scrollable part).
    // An up-drag from there is a swipe-up (Apply); an up-drag from the
    // scrollable body is just scrolling the description.
    startOnBanner: false,
  });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const deck = useMemo(() => buildDeck(deckType, view === "deck"), [deckType, view]);

  // /swipe#saved (from the header menu) opens the Saved view.
  useEffect(() => {
    const applyHash = () => {
      if (window.location.hash === "#saved") setView("saved");
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    setSaved(readIds(LS_SAVED));
    setApplied(readIds(LS_APPLIED));
    setSkipped(readIds(LS_SKIPPED));
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) writeIds(LS_SAVED, saved);
  }, [saved, mounted]);
  useEffect(() => {
    if (mounted) writeIds(LS_APPLIED, applied);
  }, [applied, mounted]);
  useEffect(() => {
    if (mounted) writeIds(LS_SKIPPED, skipped);
  }, [skipped, mounted]);

  // A fresh view starts from the top of its list.
  useEffect(() => {
    setPassed([]);
  }, [view, deckType]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };

  const visible = useMemo(() => {
    return deck.filter((e) => {
      if (mustOnly && !isMustAttend(e)) return false;
      if (freeOnly && !isFreeEvent(e)) return false;
      if (passed.includes(e.id)) return false;
      if (view === "saved") return saved.includes(e.id);
      if (view === "applied") return applied.includes(e.id);
      // Main deck: anything already decided on stays out.
      return !saved.includes(e.id) && !applied.includes(e.id) && !skipped.includes(e.id);
    });
  }, [deck, mustOnly, freeOnly, saved, applied, skipped, passed, view]);

  const current = visible[0] ?? null;
  const canApply = !!current?.link && !isDead(current);

  const decide = (action: Action, e: PortalEvent) => {
    setHistory((h) => [
      ...h,
      { id: e.id, wasSaved: saved.includes(e.id), wasApplied: applied.includes(e.id), wasSkipped: skipped.includes(e.id) },
    ]);
    setPassed((p) => add(p, e.id));
    if (view === "deck") {
      if (action === "save") setSaved((s) => add(s, e.id));
      if (action === "skip") setSkipped((s) => add(s, e.id));
      if (action === "apply" || action === "applied") setApplied((s) => add(s, e.id));
    } else if (view === "saved") {
      // Right = keep it saved and move on; left = take it out of Saved.
      if (action === "skip") {
        setSaved((s) => remove(s, e.id));
        showToast("Removed from saved");
      }
      if (action === "apply" || action === "applied") setApplied((s) => add(s, e.id));
    } else {
      // Applied view: left = unmark (a mistaken tap); right = also save it.
      if (action === "skip") {
        setApplied((s) => remove(s, e.id));
        showToast("Unmarked as applied");
      }
      if (action === "save") setSaved((s) => add(s, e.id));
    }
    setDrag({ x: 0, y: 0, active: false });
  };

  const swipe = (action: Action) => {
    if (!current || leavingRef.current) return;
    if (action === "apply" && !canApply) {
      setDrag({ x: 0, y: 0, active: false });
      showToast(isDead(current) ? "Registration is closed for this one" : "No official link yet — check the organiser page");
      return;
    }
    const dir = action === "save" ? "right" : action === "skip" ? "left" : "up";
    leavingRef.current = true;
    setLeaving(dir);
    const e = current;
    if (action === "apply" && e.link) window.open(e.link, "_blank", "noopener,noreferrer");
    setTimeout(() => {
      decide(action, e);
      setLeaving("");
      leavingRef.current = false;
    }, 220);
  };
  // Pointer and keyboard listeners call the latest swipe(), never a stale one.
  const swipeRef = useRef(swipe);
  swipeRef.current = swipe;

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setSaved((s) => setMember(s, last.id, last.wasSaved));
    setApplied((s) => setMember(s, last.id, last.wasApplied));
    setSkipped((s) => setMember(s, last.id, last.wasSkipped));
    setPassed((p) => remove(p, last.id));
    setHistory((h) => h.slice(0, -1));
    showToast("Undone — card is back in the deck");
  };
  const undoRef = useRef(undo);
  undoRef.current = undo;

  const share = async (e: PortalEvent) => {
    const url = e.link || window.location.href;
    const text = `${e.title} — ${e.dates || ""} · ${e.city || e.mode || ""}`.trim();
    try {
      if (navigator.share) {
        await navigator.share({ title: e.title, text, url });
        return;
      }
      throw new Error("no share sheet");
    } catch (err) {
      // The user closing the share sheet is not an error.
      if (err instanceof DOMException && err.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        showToast("Link copied — paste it anywhere to share");
      } catch {
        showToast("Copy failed — long-press the Apply link instead");
      }
    }
  };

  /**
   * Keyboard: ← skip, → save, ↑ apply, Z undo. Ignored while typing in a
   * field or with a modifier held, so browser shortcuts keep working.
   */
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
      const t = ev.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (ev.key === "ArrowLeft") swipeRef.current("skip");
      else if (ev.key === "ArrowRight") swipeRef.current("save");
      else if (ev.key === "ArrowUp") swipeRef.current("apply");
      else if (ev.key === "z" || ev.key === "Z") undoRef.current();
      else return;
      ev.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /**
   * Fingertip swipe — native Pointer Events on the card, attached with
   * addEventListener (not React onPointer* props).
   *
   * touch-action: pan-y on the card, the article and the scrollable body
   * lets the browser scroll the description vertically while horizontal
   * movement is handed to JS. The banner is touch-action: none, so an
   * up-drag from the banner reaches JS as swipe-up (Apply). Direction is
   * locked on the first ~10px of movement; the pointer is captured on the
   * card itself so moves keep arriving if the finger slides off.
   */
  useEffect(() => {
    const el = cardRef.current;
    if (!el || !current) return;
    const d = dragRef.current;

    const onDown = (ev: PointerEvent) => {
      if (!ev.isPrimary) return;
      if ((ev.target as HTMLElement).closest("button, a")) return;
      d.active = true;
      d.locked = "";
      d.startX = ev.clientX;
      d.startY = ev.clientY;
      d.x = 0;
      d.y = 0;
      d.lastX = ev.clientX;
      d.lastT = performance.now();
      d.velocityX = 0;
      d.pointerId = ev.pointerId;
      d.startOnBanner = !(ev.target as HTMLElement).closest("[data-scroll]");
    };

    const onMove = (ev: PointerEvent) => {
      if (!d.active || ev.pointerId !== d.pointerId) return;
      const dx = ev.clientX - d.startX;
      const dy = ev.clientY - d.startY;
      if (!d.locked) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        d.locked = Math.abs(dx) > Math.abs(dy) ? "h" : d.startOnBanner && dy < 0 ? "up" : "v";
        if (d.locked === "v") {
          // Vertical: release the drag so the card body can scroll.
          d.active = false;
          return;
        }
        try {
          el.setPointerCapture(ev.pointerId);
        } catch {
          // Not capturable — moves still arrive while the finger stays over the card.
        }
        setDrag({ x: 0, y: 0, active: true });
      }
      if (d.locked !== "h" && d.locked !== "up") return;
      ev.preventDefault();
      const now = performance.now();
      const dt = now - d.lastT;
      if (dt > 0) d.velocityX = (ev.clientX - d.lastX) / dt;
      d.lastX = ev.clientX;
      d.lastT = now;
      d.x = dx;
      d.y = d.locked === "up" ? Math.min(0, dy) : dy;
      setDrag({ x: d.x, y: d.y, active: true });
    };

    const finish = (ev: PointerEvent) => {
      if (!d.active || ev.pointerId !== d.pointerId) return;
      d.active = false;
      if (d.locked !== "h" && d.locked !== "up") {
        setDrag({ x: 0, y: 0, active: false });
        return;
      }
      const { x, y } = d;
      const width = el.offsetWidth || 320;
      // Complete the swipe at 80px, or 25% of the card width, or on a
      // fast flick (velocity > 0.5 px/ms) — a short sharp flick counts.
      const threshold = Math.min(80, width * 0.25);
      const fling = d.locked === "h" && Math.abs(d.velocityX) > 0.5;
      if (x > threshold || (fling && d.velocityX > 0)) swipeRef.current("save"); // right = save
      else if (x < -threshold || (fling && d.velocityX < 0)) swipeRef.current("skip"); // left = skip
      else if (y < -threshold && Math.abs(y) > Math.abs(x)) swipeRef.current("apply"); // up = apply
      else setDrag({ x: 0, y: 0, active: false });
    };

    const onCancel = () => {
      d.active = false;
      d.locked = "";
      setDrag({ x: 0, y: 0, active: false });
    };

    // { passive: false } so preventDefault() in onMove actually works.
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove, { passive: false });
    el.addEventListener("pointerup", finish);
    el.addEventListener("pointercancel", onCancel);
    // Re-attach whenever a new card mounts (the card is keyed by event id).
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", finish);
      el.removeEventListener("pointercancel", onCancel);
    };
  }, [current, mounted]);

  const rotation = drag.x / 18;
  const overlay = drag.x > 40 ? "save" : drag.x < -40 ? "skip" : drag.y < -40 ? "apply" : null;
  const cardStyle: React.CSSProperties =
    leaving === "right"
      ? { transform: "translate(120vw, 20px) rotate(24deg)", transition: "transform 0.22s ease-in", opacity: 0 }
      : leaving === "left"
        ? { transform: "translate(-120vw, 20px) rotate(-24deg)", transition: "transform 0.22s ease-in", opacity: 0 }
        : leaving === "up"
          ? { transform: "translate(0, -110vh) rotate(0deg)", transition: "transform 0.22s ease-in", opacity: 0 }
          : drag.active
            ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(${rotation}deg)` }
            : { transform: "translate(0, 0) rotate(0deg)", transition: "transform 0.18s ease-out" };

  const saveLabel = view === "saved" ? "Keep saved — next card" : "Save";
  const skipLabel = view === "saved" ? "Remove from saved" : view === "applied" ? "Unmark as applied" : "Skip";

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* Shared header on tablets and desktops; phones stay full-screen. */}
      <div className="hidden md:block">
        <SiteHeader current="swipe" />
      </div>

      {/* Top: Home (phones only) + the Hackathons / Community Events switch */}
      <div className="flex shrink-0 items-center gap-2 px-4 pt-3">
        <a href="/" className="button button-white h-10 w-10 shrink-0 border-[3px] p-0 md:hidden" aria-label="Back to home">
          <Home className="h-5 w-5" aria-hidden="true" />
        </a>
        <div className="mx-auto flex w-fit border-[3px] border-black bg-white shadow-nb-sm" role="group" aria-label="Deck type">
          {(["hackathons", "community"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setDeckType(k)}
              aria-pressed={deckType === k}
              className={`px-3 py-2 text-xs font-bold sm:text-sm ${
                deckType === k ? "bg-black text-white" : "bg-white text-black hover:bg-nb-yellow"
              } ${k === "community" ? "border-l-[3px] border-black" : ""}`}
            >
              {k === "hackathons" ? "Hackathons" : "Community Events"}
            </button>
          ))}
        </div>
        {/* Spacer keeps the switch centred against the Home button on phones. */}
        <span className="h-10 w-10 shrink-0 md:hidden" aria-hidden="true" />
      </div>

      {/* One compact filter row */}
      <div className="no-scrollbar flex shrink-0 items-center gap-2 overflow-x-auto px-4 pb-2 pt-3">
        <Toggle pressed={mustOnly} onPressedChange={setMustOnly} aria-label="Must Attend only">
          <Star className="h-3.5 w-3.5" aria-hidden="true" /> Must Attend
        </Toggle>
        <Toggle pressed={freeOnly} onPressedChange={setFreeOnly} aria-label="Free only">
          <Ticket className="h-3.5 w-3.5" aria-hidden="true" /> Free only
        </Toggle>
        <Toggle
          pressed={view === "saved"}
          onPressedChange={(v) => setView(v ? "saved" : "deck")}
          aria-label={`Show saved (${saved.length})`}
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" /> Saved{mounted && saved.length ? ` ${saved.length}` : ""}
        </Toggle>
        <Toggle
          pressed={view === "applied"}
          onPressedChange={(v) => setView(v ? "applied" : "deck")}
          aria-label={`Show applied (${applied.length})`}
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" /> Applied{mounted && applied.length ? ` ${applied.length}` : ""}
        </Toggle>
        <Button
          variant="yellow"
          size="icon"
          onClick={undo}
          disabled={history.length === 0}
          aria-label="Undo last swipe"
          title="Undo (Z)"
          className="ml-auto h-9 w-9 shrink-0"
        >
          <Undo2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {/* Deck — fills the remaining viewport */}
      <main id="main" className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col px-4 pb-4 pt-2" aria-label="Swipe deck">
        {!mounted ? (
          <div className="card card-white flex flex-1 items-center justify-center text-sm font-bold">Loading deck…</div>
        ) : !current ? (
          <div className="card flex flex-1 flex-col items-center justify-center p-8 text-center">
            {view === "deck" ? (
              <>
                <h2 className="text-2xl">That&apos;s the whole deck</h2>
                <p className="mt-2 text-sm">No more cards in this view right now.</p>
              </>
            ) : view === "saved" ? (
              <>
                <h2 className="text-2xl">{saved.length ? "That's everything you saved" : "Nothing saved yet"}</h2>
                <p className="mt-2 text-sm">Swipe right on a card (or press →) to save it here.</p>
              </>
            ) : (
              <>
                <h2 className="text-2xl">{applied.length ? "That's everything you applied to" : "Nothing marked as applied yet"}</h2>
                <p className="mt-2 text-sm">Tap the tick on a card once you have applied on the official page.</p>
              </>
            )}
            <a href="/#events" className="button mt-6 text-sm">
              Back to all events
            </a>
            {view === "deck" ? (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSkipped([]);
                  setPassed([]);
                  showToast("Skipped cards are back in the deck");
                }}
              >
                Reset skipped cards
              </Button>
            ) : (
              <Button variant="outline" className="mt-4" onClick={() => setView("deck")}>
                Back to the deck
              </Button>
            )}
          </div>
        ) : (
          <>
            <div
              key={current.id}
              ref={cardRef}
              className="relative min-h-0 flex-1 select-none [touch-action:pan-y]"
              style={cardStyle}
            >
              <article
                className="flex h-full touch-pan-y flex-col overflow-hidden border-4 border-black bg-white shadow-nb-lg"
                aria-label={current.title}
              >
                <div className="relative h-44 w-full shrink-0 touch-none overflow-hidden border-b-4 border-black bg-nb-blue">
                  {current.banner && !brokenBanners.includes(current.id) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={current.banner}
                      alt={current.bannerSource === "official" ? `Official banner for ${current.title}` : `Category illustration for ${current.title}`}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenBanners((b) => add(b, current.id))}
                      className={`h-full w-full ${current.bannerFit === "contain" ? "object-contain p-6" : "object-cover"}`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-6 text-center">
                      <span className="text-xl font-bold">{current.title}</span>
                    </div>
                  )}
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <Badge variant="dark">{current.category}</Badge>
                    {isMustAttend(current) && <Badge>Must Attend</Badge>}
                    {isClosingSoon(current) && <Badge variant="red">Closing soon</Badge>}
                  </div>
                  {current.status === "unconfirmed" && (
                    <Badge variant="orange" className="absolute right-3 top-3">Unconfirmed</Badge>
                  )}
                  {isDead(current) && (
                    <Badge variant="red" className="absolute right-3 top-3">{current.status === "ended" ? "Ended" : "Closed"}</Badge>
                  )}
                  {overlay === "save" && (
                    <span className="absolute left-4 top-16 rotate-[-12deg] border-4 border-black bg-nb-green px-3 py-1 text-2xl font-bold uppercase tracking-widest shadow-nb">
                      {view === "saved" ? "Keep" : "Save"}
                    </span>
                  )}
                  {overlay === "skip" && (
                    <span className="absolute right-4 top-16 rotate-[12deg] border-4 border-black bg-nb-red px-3 py-1 text-2xl font-bold uppercase tracking-widest shadow-nb">
                      {view === "deck" ? "Skip" : "Remove"}
                    </span>
                  )}
                  {overlay === "apply" && (
                    <span className="absolute left-1/2 top-16 -translate-x-1/2 border-4 border-black bg-nb-yellow px-3 py-1 text-2xl font-bold uppercase tracking-widest shadow-nb">
                      Apply
                    </span>
                  )}
                </div>

                <div data-scroll className="relative flex min-h-0 flex-1 touch-pan-y flex-col overflow-y-auto p-4 pr-[4.5rem]">
                  <h2 className="text-xl leading-tight">{current.title}</h2>

                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-[3px] border-black bg-nb-paper p-3 text-sm">
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Dates</dt>
                      <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <dd className="truncate">{current.dates || "Dates TBA"}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Where</dt>
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <dd className="truncate">{current.city || current.mode || "—"}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Deadline</dt>
                      <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <dd className="truncate font-bold">{current.deadline || "TBA"}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Fee</dt>
                      <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <dd className="truncate">{current.fee || "Fee TBA"}</dd>
                    </div>
                    {current.prize && (
                      <div className="col-span-2 flex items-center gap-2">
                        <dt className="sr-only">Prize</dt>
                        <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <dd className="truncate">
                          <span className="highlight font-bold">{current.prize}</span>
                        </dd>
                      </div>
                    )}
                  </dl>

                  {current.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-800">{current.description}</p>
                  )}
                  {current.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {current.tags.map((t) => (
                        <Badge key={t} variant="outline">{t}</Badge>
                      ))}
                    </div>
                  )}
                  {current.notes && (
                    <p className="mt-3 border-2 border-black bg-nb-orange p-2.5 text-xs font-bold leading-relaxed">{current.notes}</p>
                  )}
                  {current.verified ? (
                    <p className="mt-3 text-xs font-bold">Verified listing</p>
                  ) : (
                    <p className="mt-3 text-xs font-bold text-neutral-800">Unverified — check the organiser page</p>
                  )}

                  <div className="absolute right-3 top-4 flex flex-col gap-3" onPointerDown={(e) => e.stopPropagation()}>
                    <Button
                      size="iconLg"
                      variant="blue"
                      onClick={() => swipe("apply")}
                      disabled={!canApply}
                      aria-label={`Apply to ${current.title} — opens the official page`}
                      title="Apply"
                    >
                      <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                    </Button>
                    <Button size="iconLg" variant="outline" onClick={() => swipe("save")} aria-label={saveLabel} title={saveLabel}>
                      <Heart className="h-5 w-5" aria-hidden="true" />
                    </Button>
                    <Button
                      size="iconLg"
                      variant="outline"
                      onClick={() => swipe("applied")}
                      aria-label="Mark as already applied"
                      title="Already applied"
                    >
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </Button>
                    <Button size="iconLg" variant="outline" onClick={() => share(current)} aria-label={`Share ${current.title}`} title="Share">
                      <Share2 className="h-5 w-5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </article>
            </div>

            <div className="flex shrink-0 items-center justify-center gap-5 pt-5">
              <Button size="iconXl" variant="red" onClick={() => swipe("skip")} aria-label={skipLabel} title={`${skipLabel} (←)`}>
                <X className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
              </Button>
              <Button size="iconXl" variant="yellow" onClick={() => swipe("save")} aria-label={saveLabel} title={`${saveLabel} (→)`}>
                <Heart className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
              </Button>
              <Button
                size="iconXl"
                variant="blue"
                onClick={() => swipe("apply")}
                disabled={!canApply}
                aria-label={`Apply to ${current.title}`}
                title="Apply (↑)"
              >
                <ArrowUpRight className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
              </Button>
            </div>
            <p className="mt-3 hidden text-center text-xs font-bold md:block">
              Keys: ← {view === "deck" ? "skip" : "remove"} · → {view === "saved" ? "keep" : "save"} · ↑ apply · Z undo
            </p>
          </>
        )}
      </main>

      {/* No bottom navigation on Swipe — full-screen deck, like Tinder. */}

      {/* Always-present live region, so screen readers announce every toast. */}
      <p
        role="status"
        aria-live="polite"
        className={
          toast
            ? "fixed bottom-6 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap border-[3px] border-black bg-black px-4 py-2 text-sm font-bold text-white shadow-[4px_4px_0_#FFEB3B]"
            : "sr-only"
        }
      >
        {toast}
      </p>
    </div>
  );
}
