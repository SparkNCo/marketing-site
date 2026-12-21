import type { APIRoute } from "astro";
import {
  CONTENTFUL_CONTENT_TYPE_BLOG_POST,
  blogSlugFromUrl,
  fetchContentfulList,
} from "../lib/contentfulPost";

// SPA-764: sitemap for search engines (linked from public/robots.txt).
const SITE = "https://buildwithspark.co";

// Public pages. Private ones (proposal, reset-password, contact-card, features,
// unsubscribe) and redirects (technical-review) are left out on purpose.
const STATIC_PATHS = [
  "/",
  "/assessment",
  "/case-studies",
  "/impact",
  "/post-1",
  "/post-2",
  "/post-3",
  "/post-4",
  "/privacy-policy",
  "/cookie-policy",
  "/terms-and-conditions",
];

async function blogPaths(): Promise<string[]> {
  try {
    const entries = await fetchContentfulList(CONTENTFUL_CONTENT_TYPE_BLOG_POST);
    const slugs = entries
      .map((entry) => blogSlugFromUrl(entry.url))
      .filter((slug): slug is string => Boolean(slug));
    return [...new Set(slugs)].map((slug) => `/blog/${slug}`);
  } catch {
    // Contentful down: still serve the static pages.
    return [];
  }
}

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = async () => {
  const paths = [...STATIC_PATHS, ...(await blogPaths())];
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    paths.map((path) => `  <url><loc>${escapeXml(SITE + path)}</loc></url>`).join("\n") +
    `\n</urlset>\n`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
