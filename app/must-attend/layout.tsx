import type { Metadata } from "next";

const title = "Recommended hackathons and community events";
const description = "Discover selected hackathons and developer events for students in India, including free, AI-focused and online opportunities.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/must-attend" },
  openGraph: { title, description, url: "/must-attend", type: "website" },
  twitter: { title, description, card: "summary" },
};

export default function MustAttendLayout({ children }: { children: React.ReactNode }) {
  return children;
}
