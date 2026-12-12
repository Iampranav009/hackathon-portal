import { ArrowUpRight, Heart, Layers, X } from "lucide-react";
import Link from "next/link";

export function SwipePreview() {
  return (
    <Link href="/swipe" className="portal-deck-teaser" aria-label="Open Swipe mode">
      <span className="portal-deck-back portal-deck-pass" aria-hidden="true"><X /></span>
      <span className="portal-deck-back portal-deck-save" aria-hidden="true"><Heart fill="currentColor" /></span>
      <span className="portal-deck-face">
        <span className="portal-deck-name"><Layers size={17} aria-hidden="true" /> Swipe mode</span>
        <svg viewBox="0 0 300 150" aria-hidden="true" className="portal-ribbon" fill="none">
          <defs>
            <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#6294ff" />
              <stop offset=".34" stopColor="#8ff6ff" />
              <stop offset=".64" stopColor="#c6c3ff" />
              <stop offset="1" stopColor="#ffd0ab" />
            </linearGradient>
          </defs>
          <g stroke="url(#ribbon)" strokeWidth=".85">
            {Array.from({ length: 32 }, (_, i) => (
              <path key={i} d={`M -10 ${55 + i * 2} C 85 ${-110 + i * 6}, 63 ${230 - i * 5}, 150 ${80 - i}
                S 213 ${110 + i * 3}, 310 ${32 + i * 2}`} />
            ))}
          </g>
        </svg>
        <span className="portal-deck-link">Start swiping <ArrowUpRight size={22} aria-hidden="true" /></span>
        <span className="portal-deck-hint">Left to skip · Right to save</span>
      </span>
    </Link>
  );
}
