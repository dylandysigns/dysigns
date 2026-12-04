import { OG_IMAGE, SITE_URL, alternateUrl, canonicalUrl } from "./meta";

// Typed schema.org helper functions (fase 4) — every page-type schema is
// built here, never as a hand-written JSON string on the page itself.
// The site-wide @graph (Organization/ProfessionalService #organization,
// LocalBusiness, WebSite) already lives once in index.html's <head> and
// is not duplicated per page — these helpers only add page-type-specific
// nodes, which reference the existing #organization node by @id rather
// than repeating its data. Team-based site: no Person node, so authorship
// and profile nodes attribute to the Organization, not an individual.

const ORG_ID = `${SITE_URL}/#organization`;
const LOCAL_BUSINESS_ID = `${SITE_URL}/#localbusiness`;
const WEBSITE_ID = `${SITE_URL}/#website`;

// Areas named in the Service schema of the local landing pages. Kept in
// line with the LocalBusiness areaServed list in index.html.
export const LOCAL_AREAS: Record<string, { "@type": string; name: string }[]> = {
  "web-design-almere": [
    { "@type": "City", name: "Almere" },
    { "@type": "AdministrativeArea", name: "Flevoland" },
    { "@type": "City", name: "Lelystad" },
    { "@type": "City", name: "Zeewolde" },
  ],
  "web-design-amsterdam": [
    { "@type": "City", name: "Amsterdam" },
    { "@type": "AdministrativeArea", name: "Noord-Holland" },
  ],
};

export interface BreadcrumbItem {
  name: string;
  path: string; // route path, e.g. "/" or "/cases/stelz"
}

// `path` is the canonical English path; `lang` picks the URL of the
// language actually being rendered, so /nl pages list /nl URLs.
export function breadcrumbListSchema(items: BreadcrumbItem[], lang: "en" | "nl" = "en") {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: alternateUrl(item.path, lang),
    })),
  };
}

export function serviceSchema(opts: {
  name: string;
  description: string;
  path: string;
  /** Plain names or schema.org Place nodes (City, AdministrativeArea). */
  areaServed?: (string | { "@type": string; name: string })[];
  /** Local landing pages point at the LocalBusiness node instead. */
  providerId?: "organization" | "localbusiness";
}) {
  return {
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: canonicalUrl(opts.path),
    provider: { "@id": opts.providerId === "localbusiness" ? LOCAL_BUSINESS_ID : ORG_ID },
    areaServed: opts.areaServed ?? ["Worldwide"],
  };
}

export function creativeWorkSchema(opts: {
  name: string;
  about: string; // client name
  path: string;
  datePublished?: string;
  description?: string;
  keywords?: string[];
  /** Absolute image URLs for the work (cover first). */
  images?: string[];
}) {
  return {
    "@type": "CreativeWork",
    name: opts.name,
    url: canonicalUrl(opts.path),
    author: { "@id": ORG_ID },
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.keywords?.length ? { keywords: opts.keywords.join(", ") } : {}),
    ...(opts.images?.length ? { image: opts.images, thumbnailUrl: opts.images[0] } : {}),
    // schema.org's `about` expects a Thing, not plain text.
    about: { "@type": "Organization", name: opts.about },
    ...(opts.datePublished ? { datePublished: opts.datePublished } : {}),
  };
}

/**
 * Google's ProfilePage and Article reports want a full ISO 8601 DateTime
 * (date, time and timezone) for dateCreated/dateModified. A bare
 * "YYYY-MM-DD" from frontmatter is flagged as an invalid datetime,
 * so pad it to midnight UTC.
 */
function toIsoDateTime(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00+00:00` : value;
}

export function profilePageSchema(opts: { path: string; name?: string; dateModified?: string }) {
  return {
    "@type": "ProfilePage",
    url: canonicalUrl(opts.path),
    ...(opts.name ? { name: opts.name } : {}),
    ...(opts.dateModified ? { dateModified: toIsoDateTime(opts.dateModified) } : {}),
    mainEntity: { "@id": ORG_ID },
  };
}

export function articleSchema(opts: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
  lang?: "en" | "nl";
  wordCount?: number;
}) {
  const url = canonicalUrl(opts.path);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: opts.headline,
    description: opts.description,
    url,
    mainEntityOfPage: url,
    inLanguage: opts.lang === "nl" ? "nl-NL" : "en",
    isPartOf: { "@id": WEBSITE_ID },
    ...(opts.wordCount ? { wordCount: opts.wordCount } : {}),
    // Google's Article report flags a missing image; fall back to the
    // site-wide 1200x630 og-cover until insights get their own visual.
    image: opts.image ?? OG_IMAGE,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    datePublished: toIsoDateTime(opts.datePublished),
    dateModified: toIsoDateTime(opts.dateModified ?? opts.datePublished),
  };
}

/**
 * Overview pages (/work, /insights): a CollectionPage whose mainEntity is
 * an ItemList of the pages it links to, so search and AI engines see the
 * full set of cases or articles as one list instead of loose links.
 */
export function collectionPageSchema(opts: {
  name: string;
  description: string;
  path: string;
  lang?: "en" | "nl";
  items: { name: string; path: string }[];
}) {
  const url = canonicalUrl(opts.path);
  return {
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name: opts.name,
    description: opts.description,
    url,
    inLanguage: opts.lang === "nl" ? "nl-NL" : "en",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: opts.items.length,
      itemListElement: opts.items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: canonicalUrl(item.path),
      })),
    },
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

// Only ever called with real, extracted question/answer pairs (see
// extractFaqItems in loadContent.ts, which filters out TODO_DYLAN
// answers) — emitting FAQPage schema over placeholder text would be
// exactly the kind of fake markup Google's structured-data guidelines
// warn against.
export function faqPageSchema(items: FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        // Answers are markdown; structured data wants plain text, so
        // "[label](/href)" links collapse to their label.
        text: item.answer.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
      },
    })),
  };
}
