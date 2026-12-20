/**
 * Dutch-only "X inhuren?" landing pages (content/hire/<slug>.nl.md).
 * They target hiring intent ("webdesigner inhuren") next to the service
 * pages, which target "bureau" and "laten maken". Only mounted under /nl:
 * there is no English mirror, so hreflang lists the Dutch URL alone and
 * the language toggle sends visitors to the related English service page.
 */
export interface HirePageDefinition {
  slug: string;
  /** The service page this page belongs to (breadcrumb, EN fallback). */
  service: string;
}

export const hirePages: HirePageDefinition[] = [
  { slug: "webdesigner-inhuren", service: "web-design" },
  { slug: "ux-designer-inhuren", service: "ux-ui-design" },
  { slug: "ux-designer-overheid", service: "ux-ui-design" },
  { slug: "shopify-developer-inhuren", service: "shopify-development" },
  { slug: "grafisch-ontwerper-inhuren", service: "branding" },
  { slug: "meta-ads-specialist-inhuren", service: "social-media-meta-ads" },
  { slug: "ai-specialist-inhuren", service: "ai-implementation" },
];

/** "/webdesigner-inhuren" -> "/web-design": where the EN toggle should go. */
export function englishFallbackFor(path: string): string | undefined {
  const page = hirePages.find((p) => `/${p.slug}` === path);
  return page ? `/${page.service}` : undefined;
}
