import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://hackathon-portal-lake.vercel.app"),
  title: "Hackathon Portal — Hackathons for Engineering Students",
  description:
    "Hackathons and community events for engineering students in India — AI, GenAI agents, Next.js, React, TypeScript and Python. Pick it here, apply yourself. No auto-apply.",
  openGraph: {
    title: "Hackathon Portal — Hackathons for Engineering Students",
    description:
      "Hackathons and community events for engineering students in India. Pick it here, apply yourself. No auto-apply.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hackathon Portal — Hackathons for Engineering Students",
    description:
      "Hackathons and community events for engineering students in India. Pick it here, apply yourself.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFEB3B",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Space Grotesk is self-hosted (public/fonts, @font-face in globals.css),
            so builds never depend on reaching Google Fonts. */}
        <link rel="preload" href="/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="bg-nb-paper font-sans text-black">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:border-4 focus:border-black focus:bg-nb-yellow focus:px-4 focus:py-2 focus:font-bold"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
