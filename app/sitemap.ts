import type { MetadataRoute } from "next";
import { eventListings, eventPath, shouldIndexEvent, SITE_URL } from "../lib/event-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/events", "/must-attend"].map((path) => ({ url: new URL(path, SITE_URL).href })),
    ...eventListings
      .filter(({ event }) => shouldIndexEvent(event))
      .map(({ event }) => ({ url: SITE_URL + eventPath(event.slug) })),
  ];
}
