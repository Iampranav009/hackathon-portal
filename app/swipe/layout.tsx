import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Swipe to discover hackathons",
  description: "Swipe through hackathons and save the ones you’re interested in.",
  alternates: { canonical: "/swipe" },
  robots: { index: false, follow: true },
  openGraph: { title: "Swipe to discover hackathons", description: "Explore hackathons one at a time.", url: "/swipe", type: "website" },
  twitter: { title: "Swipe to discover hackathons", description: "Explore hackathons one at a time.", card: "summary" },
};

export default function SwipeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
