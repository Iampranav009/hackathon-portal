import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";

// Space Grotesk 400 / 700 (700 is its heaviest weight), self-hosted by
// next/font so there is no layout shift and no request to Google at runtime.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-space-grotesk",
});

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
    <html lang="en" className={spaceGrotesk.variable}>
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
