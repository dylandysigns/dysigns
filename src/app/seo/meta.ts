export const SITE_URL = "https://dylandysigns.com";
export const OG_IMAGE = `${SITE_URL}/images/og-cover.png`;
export const DEFAULT_ROBOTS =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

export interface PageMeta {
  title: string;
  description: string;
  /** Route path, e.g. "/" or "/webdesign-almere" (no trailing slash except root). */
  path: string;
  ogType?: "website" | "article";
  robots?: string;
  /** Per-page social image (absolute URL, 1200x630 JPG/PNG: social
   * crawlers do not read AVIF). Falls back to the site-wide OG_IMAGE. */
  image?: string;
  imageAlt?: string;
  /** Page-type JSON-LD nodes (fase 4) — built via src/app/seo/schema.ts
   * helpers, e.g. [breadcrumbListSchema(...), serviceSchema(...)]. */
  schema?: object[];
  /** ISO date (YYYY-MM-DD) from the page's own content frontmatter
   * (`lastUpdated`) — fase 7's sitemap.xml uses this as <lastmod>.
   * Left undefined for pages with no content file (legacy routes);
   * the sitemap generator omits <lastmod> rather than inventing one. */
  lastmod?: string;
  /** Dutch-only page (no English mirror): hreflang lists only the Dutch
   * URL, and x-default points there too. */
  nlOnly?: boolean;
}

// Netlify serves every prerendered route from its own directory
// (scripts/prerender.mjs writes dist/<path>/index.html), which means the
// no-trailing-slash form of every path below root 301-redirects here to
// the trailing-slash form that actually returns 200. Declaring a
// canonical/sitemap/hreflang URL that itself gets redirected elsewhere
// is exactly what broke discoverability for tools that don't follow
// redirects — trailing-slash URLs here match what the server actually
// serves, so canonical, hreflang, sitemap.xml and JSON-LD `url` fields
// all point straight at a 200.
export function canonicalUrl(path: string): string {
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path}/`;
}

// `path` here is always the canonical ENGLISH path (what every page's
// <Seo path="..."> already passes) — used to build the Dutch mirror URL
// for hreflang, regardless of which language is actually rendering.
export function alternateUrl(path: string, lang: "en" | "nl"): string {
  if (lang === "en") return canonicalUrl(path);
  return canonicalUrl(path === "/" ? "/nl" : `/nl${path}`);
}

// Build-time validation (fase 3 requirement): title <= 60 chars,
// description <= 155 chars. Called from scripts/prerender.mjs for every
// captured PageMeta — throws to fail the build on violation.
export function validatePageMeta(meta: PageMeta): void {
  const errors: string[] = [];
  if (meta.title.length > 60) {
    errors.push(
      `title te lang (${meta.title.length}/60 tekens) op ${meta.path}: "${meta.title}"`,
    );
  }
  if (meta.description.length > 155) {
    errors.push(
      `description te lang (${meta.description.length}/155 tekens) op ${meta.path}: "${meta.description}"`,
    );
  }
  if (errors.length > 0) {
    throw new Error(`Meta-validatie mislukt:\n${errors.join("\n")}`);
  }
}
