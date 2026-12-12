/** Local, field-weighted search; cards and public event records remain unchanged. */
type MaybeText = string | null | undefined;

export interface SearchableEvent {
  title: string;
  category?: MaybeText;
  tags?: readonly string[] | null;
  city?: MaybeText;
  mode?: MaybeText;
  fee?: MaybeText;
  description?: MaybeText;
  dates?: MaybeText;
  deadline?: MaybeText;
  teams?: MaybeText;
  source?: MaybeText;
  prize?: MaybeText;
}

const wordsToIgnore = new Set(["a", "an", "and", "around", "at", "by", "for", "from", "in", "near", "of", "on", "the", "to", "with"]);
const genericEvents = new Set(["event", "hackathon"]);
const prefixes = /^[a-z]{3,}$/;

const phraseAliases: [RegExp, string][] = [
  [/\b(?:artificial intelligence|a i)\b/g, "ai"],
  [/\b(?:gen ai|generative ai|generative artificial intelligence)\b/g, "genai"],
  [/\b(?:machine learning|m l)\b/g, "ml"],
  [/\b(?:agentic ai|agentic artificial intelligence)\b/g, "ai agent"],
  [/\b(?:agentic|agents)\b/g, "agent"],
  [/\b(?:in person|on site|onsite|inperson)\b/g, "offline"],
  [/\b(?:virtual|remote)\b/g, "online"],
  [/\b(?:bangalore)\b/g, "bengaluru"],
  [/\b(?:gurgaon)\b/g, "gurugram"],
  [/\b(?:bombay)\b/g, "mumbai"],
  [/\b(?:calcutta)\b/g, "kolkata"],
  [/\b(?:new delhi)\b/g, "delhi"],
  [/\b(?:next js|nextjs)\b/g, "nextjs"],
  [/\b(?:react js|reactjs)\b/g, "react"],
  [/\b(?:node js|nodejs)\b/g, "nodejs"],
  [/\b(?:type script)\b/g, "typescript"],
  [/\b(?:fin tech)\b/g, "fintech"],
  [/\b(?:web 3)\b/g, "web3"],
  [/\b(?:dev post)\b/g, "devpost"],
  [/\b(?:dev folio)\b/g, "devfolio"],
  [/\b(?:hack 2 skill|hack to skill)\b/g, "hack2skill"],
  [/\b(?:student|students|undergraduates|undergraduate)\b/g, "student"],
  [/\b(?:cyber security)\b/g, "cybersecurity"],
  [/\b(?:zero fee|no entry fee|no registration fee|free entry)\b/g, "free"],
  [/\b(?:paid entry|registration fee)\b/g, "paid"],
  [/\bhackathons\b/g, "hackathon"],
  [/\bevents\b/g, "event"],
];

const monthAliases: [RegExp, string][] = [
  [/\bjanuary\b/g, "jan"], [/\bfebruary\b/g, "feb"],
  [/\bmarch\b/g, "mar"], [/\bapril\b/g, "apr"],
  [/\bjune\b/g, "jun"], [/\bjuly\b/g, "jul"],
  [/\baugust\b/g, "aug"], [/\bseptember\b/g, "sep"], [/\bsept\b/g, "sep"],
  [/\boctober\b/g, "oct"], [/\bnovember\b/g, "nov"],
  [/\bdecember\b/g, "dec"],
];

function normalize(value: MaybeText): string {
  let text = (value ?? "")
    .normalize("NFKD").replace(new RegExp(String.raw`(\p{Script=Latin})\p{M}+`, "gu"), "$1").toLowerCase()
    .replace(/[’']/g, "")
    .replace(/\b(?:inr\s*|rs\.?\s*|₹\s*)?([\d,]+(?:\.\d+)?)\s*(lakhs?|lacs?|crores?)\b/g,
      (_, raw: string, units: string) => {
        const amount = Number(raw.replace(/,/g, ""));
        return Number.isFinite(amount) ? String(Math.round(amount * (units.startsWith("cr") ? 10000000 : 100000))) : raw;
      })
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(new RegExp(String.raw`[^\p{L}\p{N}\p{M}]+`, "gu"), " ")
    .trim();
  for (const [pattern, replacement] of phraseAliases) text = text.replace(pattern, replacement);
  for (const [pattern, replacement] of monthAliases) text = text.replace(pattern, replacement);
  return text;
}

type FeeKind = "free" | "paid" | "mixed" | "unknown";
const amount = /(?:[₹$€£]|\b(?:rs\.?|inr|usd|eur|gbp)\b)\s*\d/i;
const uncertain = /\bunconfirmed\b|not\s+(?:stated|shown|published|specified)|\bhistorically\b|do not assume|\bunknown\b|\btba\b|\btbc\b/i;

/** Unknown or conditional entry is intentionally not advertised under strict “Free only.” */
function entryKind(value: MaybeText): FeeKind {
  const fee = value?.trim();
  if (!fee) return "unknown";
  const free = /\bfree\b|\bno (?:entry |registration )?fee\b/i.test(fee);
  const positive = amount.test(fee);
  if (free && (positive || /(?:phase|round|r[01]\b|qualifier|preliminar|shortlist|finalist|mou|register|invited|accepted teams|accommodation charges)/i.test(fee))) {
    // A zero-cost entry plus optional extra tools is genuinely free, unlike a paid final.
    if (/^hackathon entry free\b.*platform access/i.test(fee)) return "free";
    return "mixed";
  }
  if (free) return uncertain.test(fee) ? "unknown" : "free";
  if (/^paid\b/i.test(fee)) return "paid";
  if (positive && !uncertain.test(fee)) return "paid";
  return "unknown";
}

export const isFreeEntry = (event: Pick<SearchableEvent, "fee">): boolean => entryKind(event.fee) === "free";
export const isPaidEntry = (event: Pick<SearchableEvent, "fee">): boolean => entryKind(event.fee) === "paid";

export function isAiEvent(event: Pick<SearchableEvent, "title" | "tags" | "category">): boolean {
  return /\b(?:ai|genai|ml|llm|llms)\b/.test(normalize([event.title, event.category, ...(event.tags ?? [])].join(" ")))
    || /(?:^| )agent(?: |$)/.test(normalize([event.category, ...(event.tags ?? [])].join(" ")));
}

type Field = { text: string; terms: ReadonlySet<string>; weight: number };
type SearchIndex = { title: string; fields: Field[]; fee: FeeKind; mode: string };

const indexCache = new WeakMap<SearchableEvent, SearchIndex>();
const formats = new Set(["online", "offline", "hybrid"]);
const fees = new Set(["free", "paid"]);

function indexFor(event: SearchableEvent): SearchIndex {
  const cached = indexCache.get(event);
  if (cached) return cached;
  const title = normalize(event.title);
  const rawFields: [MaybeText, number][] = [
    [event.title, 15], [event.city, 12], [event.source, 9],
    [event.category, 9], [(event.tags ?? []).join(" "), 10],
    [event.mode, 8], [event.dates, 5], [event.deadline, 4],
    [event.teams, 6], [event.prize, 5], [event.description, 2],
  ];
  const entry = {
    title,
    fee: entryKind(event.fee),
    mode: normalize(event.mode),
    // Per-field indexing prevents a phrase bonus from accidentally spanning two fields.
    fields: rawFields.flatMap(([value, weight]) => {
      const text = normalize(value);
      return text ? [{ text, terms: new Set(text.split(" ")), weight }] : [];
    }),
  };
  indexCache.set(event, entry);
  return entry;
}

function termScore(index: SearchIndex, term: string, allowGeneric: boolean): number {
  // Informational copy might mention a remote qualifier or free workshops; use recorded facts instead.
  if (formats.has(term)) return index.mode === term ? 8 : 0;
  if (fees.has(term)) return index.fee === term ? 9 : 0;
  if (genericEvents.has(term) && allowGeneric) return 1;
  let best = 0;
  for (const field of index.fields) {
    if (field.terms.has(term)) best = Math.max(best, field.weight + 2);
    else if (prefixes.test(term) && Array.from(field.terms).some((word) => word.startsWith(term))) {
      best = Math.max(best, field.weight / 2);
    } else if (term === "ai" && (field.terms.has("genai") || field.terms.has("ml") || field.terms.has("llm") || field.terms.has("llms"))) {
      best = Math.max(best, field.weight * .75);
    }
  }
  return best;
}

/** Apply relevance only after facet filtering. Empty/whitespace queries keep the original ordering. */
export function searchHackathons<T extends SearchableEvent>(events: readonly T[], query: string): T[] {
  const phrase = normalize(query);
  const tokens = Array.from(new Set(phrase.split(" ").filter((term) => term && !wordsToIgnore.has(term))));
  if (!tokens.length || tokens.every((term) => genericEvents.has(term))) return [...events];
  const hasSpecificTerm = tokens.some((term) => !genericEvents.has(term));
  return events.flatMap((event, position) => {
    const index = indexFor(event);
    let relevance = 0;
    for (const term of tokens) {
      const points = termScore(index, term, hasSpecificTerm);
      if (!points) return [];
      relevance += points;
    }
    if (index.title === phrase) relevance += 30;
    else if (tokens.length > 1) {
      const phraseScore = Math.max(0, ...index.fields.map((field) =>
        ` ${field.text} `.includes(` ${phrase} `) ? field.weight : 0));
      relevance += phraseScore;
    }
    return [{ event, position, relevance }];
  }).sort((a, b) => b.relevance - a.relevance || a.position - b.position).map(({ event }) => event);
}
