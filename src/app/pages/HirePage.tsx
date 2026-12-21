import type { CSSProperties } from "react";
import { Breadcrumb } from "../components/Breadcrumb";
import { Seo } from "../components/Seo";
import { FaqAccordionItem } from "../components/FaqAccordionItem";
import { MagneticFillButton } from "../components/MagneticFillButton";
import { TransitionLink } from "../components/TransitionLink";
import {
  getContent,
  getHeadedItems,
  getLocalizedContent,
  getSectionParagraph,
  getSectionParagraphs,
} from "../content/loadContent";
import { serviceSchema, faqPageSchema, breadcrumbListSchema } from "../seo/schema";
import { renderInlineMarkdown } from "../utils/inlineMarkdown";

/**
 * "X inhuren?" landing page (Dutch only, mounted under /nl). Copy lives in
 * content/hire/<slug>.nl.md: the frontmatter holds the question heading,
 * intro and image; "## Situations", "## How it works", "## Why DYSIGNS"
 * and "## Frequently asked questions" are structural markers (English, like
 * the service pages), the text under them is Dutch.
 */

const h2Style: CSSProperties = {
  fontFamily: "var(--font-brand)",
  fontSize: "clamp(1.3rem,2.5vw,1.8rem)",
  fontWeight: 700,
  letterSpacing: "-.03em",
  color: "var(--page-fg)",
  lineHeight: 1.2,
};

const h3Style: CSSProperties = {
  fontFamily: "var(--font-brand)",
  fontSize: "1.05rem",
  fontWeight: 700,
  letterSpacing: "-.02em",
  color: "var(--page-fg)",
  lineHeight: 1.3,
};

const bodyStyle: CSSProperties = {
  fontSize: ".92rem",
  lineHeight: 1.7,
  color: "rgba(var(--page-fg-rgb), .65)",
};

const sectionBorder: CSSProperties = { borderColor: "rgba(var(--page-fg-rgb), .06)" };

export function HirePage({ slug }: { slug: string }) {
  const entry = getContent(`hire/${slug}.nl.md`);
  const fm = entry.frontmatter;
  const path = `/${slug}`;
  const serviceSlug = fm.service;
  const serviceEntry = getLocalizedContent(`services/${serviceSlug}.md`, "nl");
  const serviceHeading = serviceEntry.frontmatter.heading || serviceEntry.frontmatter.title;
  const situations = getHeadedItems(entry.rawBody, "Situations");
  const steps = getHeadedItems(entry.rawBody, "How it works");
  const why = getSectionParagraph(entry.rawBody, "Why DYSIGNS");
  const shortLabel = fm.heading.replace(/\?$/, "");
  // Optional "## Extra: <Dutch heading>" sections, rendered in file order
  // after "Wanneer huur je ons in?": "### " items become cards, plain text
  // becomes paragraphs.
  const extras = [...entry.rawBody.matchAll(/^## (Extra: .+)$/gm)].map((m) => {
    const key = m[1].trim();
    const items = getHeadedItems(entry.rawBody, key);
    const all = getSectionParagraphs(entry.rawBody, key);
    const firstItem = all.findIndex((p) => p.startsWith("### "));
    const paragraphs = firstItem === -1 ? all : all.slice(0, firstItem);
    return { heading: key.replace(/^Extra:\s*/, ""), items, paragraphs };
  });

  const breadcrumb = [
    { label: "Home", href: "/" },
    { label: serviceHeading, href: `/${serviceSlug}` },
    { label: shortLabel },
  ];

  return (
    <section className="relative" style={{ background: "var(--page-bg)", minHeight: "100vh" }}>
      <Seo
        title={fm.title}
        description={fm.description}
        path={path}
        lastmod={fm.lastUpdated}
        nlOnly
        schema={[
          breadcrumbListSchema(
            breadcrumb.map((item) => ({ name: item.label, path: item.href ?? path })),
            "nl",
          ),
          {
            ...serviceSchema({
              name: shortLabel,
              description: fm.description,
              path: `/nl${path}`,
              areaServed: ["Nederland"],
            }),
            serviceType: shortLabel,
            inLanguage: "nl",
          },
          ...(entry.faqItems.length > 0 ? [faqPageSchema(entry.faqItems)] : []),
        ]}
      />

      {/* ── HERO: the search question as the heading ── */}
      <div className="max-w-[1100px] mx-auto px-6 md:px-12 pt-32 md:pt-40 pb-12 md:pb-16">
        <div className="mb-10">
          <Breadcrumb items={breadcrumb} />
        </div>
        <h1
          style={{
            fontFamily: "var(--font-brand)",
            fontSize: "clamp(2.4rem,6vw,4.4rem)",
            fontWeight: 700,
            letterSpacing: "-.045em",
            color: "var(--page-fg)",
            lineHeight: 1.02,
            maxWidth: "17ch",
          }}
        >
          {fm.heading}
          {fm.headingLine && (
            <span className="block" style={{ color: "rgba(var(--page-fg-rgb), .45)" }}>
              {fm.headingLine}
            </span>
          )}
        </h1>
        <p
          className="mt-8"
          style={{
            maxWidth: "40rem",
            fontFamily: "var(--font-brand)",
            fontSize: "clamp(1.1rem,2vw,1.4rem)",
            lineHeight: 1.6,
            color: "rgba(var(--page-fg-rgb), .75)",
          }}
        >
          {fm.intro}
        </p>
        <div className="mt-10">
          <MagneticFillButton to="/contact">Plan een kennismaking</MagneticFillButton>
        </div>
      </div>

      {fm.image && (
        <div className="max-w-[1300px] mx-auto md:px-12">
          <div className="hire-hero-image overflow-hidden md:rounded-2xl">
            <img
              src={fm.image}
              alt={fm.imageAlt ?? ""}
              className="h-full w-full object-cover"
              fetchPriority="high"
            />
          </div>
        </div>
      )}

      {/* ── WHEN TO HIRE ── */}
      {situations.length > 0 && (
        <div className="mt-16 md:mt-24 border-t" style={sectionBorder}>
          <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-14 md:py-16">
            <h2 className="mb-8" style={h2Style}>
              Wanneer huur je ons in?
            </h2>
            <div className={situations.length % 2 === 0 ? "hire-grid hire-grid--even" : "hire-grid"}>
              {situations.map((item) => (
                <div
                  key={item.title}
                  className="p-6 md:p-7 rounded-xl"
                  style={{
                    border: "1px solid rgba(var(--page-fg-rgb), .06)",
                    background: "rgba(var(--page-fg-rgb), .02)",
                  }}
                >
                  <h3 style={h3Style}>{item.title}</h3>
                  <p className="mt-3" style={bodyStyle}>
                    {renderInlineMarkdown(item.description)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── EXTRA SECTIONS ── */}
      {extras.map((extra) => (
        <div key={extra.heading} className="border-t" style={sectionBorder}>
          <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-14 md:py-16">
            <h2 style={h2Style}>{extra.heading}</h2>
            {extra.paragraphs.map((p) => (
              <p
                key={p.slice(0, 40)}
                className="mt-5"
                style={{
                  maxWidth: "44rem",
                  fontFamily: "var(--font-brand)",
                  fontSize: "clamp(1rem,1.6vw,1.15rem)",
                  lineHeight: 1.75,
                  color: "rgba(var(--page-fg-rgb), .72)",
                }}
              >
                {renderInlineMarkdown(p)}
              </p>
            ))}
            {extra.items.length > 0 && (
              <div className={`mt-8 ${extra.items.length % 2 === 0 ? "hire-grid hire-grid--even" : "hire-grid"}`}>
                {extra.items.map((item) => (
                  <div
                    key={item.title}
                    className="p-6 md:p-7 rounded-xl"
                    style={{
                      border: "1px solid rgba(var(--page-fg-rgb), .06)",
                      background: "rgba(var(--page-fg-rgb), .02)",
                    }}
                  >
                    <h3 style={h3Style}>{item.title}</h3>
                    <p className="mt-3" style={bodyStyle}>
                      {renderInlineMarkdown(item.description)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      {/* ── HOW IT WORKS ── */}
      {steps.length > 0 && (
        <div className="border-t" style={sectionBorder}>
          <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-14 md:py-16 hire-steps-wrap">
            <h2 style={h2Style}>Zo werkt het</h2>
            <ol className="hire-steps">
              {steps.map((step, i) => (
                <li
                  key={step.title}
                  className="flex gap-5 py-6 border-t first:border-t-0 md:first:border-t"
                  style={{ borderColor: "rgba(var(--page-fg-rgb), .08)" }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      fontFamily: "var(--font-brand)",
                      fontSize: "1.05rem",
                      fontWeight: 700,
                      color: "rgba(var(--page-fg-rgb), .4)",
                      minWidth: "1.2rem",
                    }}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 style={h3Style}>{step.title}</h3>
                    <p className="mt-2" style={bodyStyle}>
                      {renderInlineMarkdown(step.description)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* ── WHY DYSIGNS ── */}
      {why && (
        <div className="border-t" style={sectionBorder}>
          <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-14 md:py-16">
            <h2 style={h2Style}>Waarom DYSIGNS?</h2>
            <p
              className="mt-5"
              style={{
                maxWidth: "44rem",
                fontFamily: "var(--font-brand)",
                fontSize: "clamp(1rem,1.6vw,1.15rem)",
                lineHeight: 1.75,
                color: "rgba(var(--page-fg-rgb), .72)",
              }}
            >
              {renderInlineMarkdown(why)}
            </p>
          </div>
        </div>
      )}

      {/* ── FAQ ── */}
      {entry.faqItems.length > 0 && (
        <div className="border-t" style={sectionBorder}>
          <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-16 md:py-20">
            <h2 className="mb-8" style={h2Style}>
              Veelgestelde vragen
            </h2>
            <div className="hire-faq-grid">
              {entry.faqItems.map((item, i) => (
                <FaqAccordionItem key={item.question} item={item} defaultOpen={i === 0} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── CLOSING CTA ── */}
      <div className="border-t" style={sectionBorder}>
        <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-16 md:py-24">
          <h2
            style={{
              ...h2Style,
              fontSize: "clamp(1.8rem,4.5vw,3.2rem)",
              letterSpacing: "-.04em",
              maxWidth: "18ch",
            }}
          >
            Zullen we kennismaken?
          </h2>
          <p className="mt-5" style={{ ...bodyStyle, fontSize: "1rem", maxWidth: "36rem" }}>
            Vertel wat je nodig hebt en voor wanneer. Het eerste gesprek is gratis en vrijblijvend,
            daarna krijg je een concreet voorstel.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <MagneticFillButton to="/contact">Neem contact op</MagneticFillButton>
            <TransitionLink
              to={`/${serviceSlug}`}
              style={{
                fontSize: ".92rem",
                color: "var(--page-fg)",
                textDecoration: "underline",
                textUnderlineOffset: "4px",
              }}
            >
              Meer over {/^[A-Z][a-z]/.test(serviceHeading) ? serviceHeading.charAt(0).toLowerCase() + serviceHeading.slice(1) : serviceHeading}
            </TransitionLink>
          </div>
        </div>
      </div>

      <style>{`
        .hire-hero-image { aspect-ratio: 4 / 3; }
        @media (min-width: 768px) { .hire-hero-image { aspect-ratio: 16 / 8; } }
        .hire-grid { display: grid; grid-template-columns: 1fr; gap: .9rem; }
        @media (min-width: 768px) { .hire-grid { grid-template-columns: repeat(3, 1fr); } .hire-grid--even { grid-template-columns: repeat(2, 1fr); } }
        .hire-steps { margin-top: 1.5rem; }
        @media (min-width: 768px) {
          .hire-steps-wrap { display: grid; grid-template-columns: 1fr 2fr; gap: 3rem; align-items: start; }
          .hire-steps { margin-top: 0; }
        }
        .hire-faq-grid { display: grid; grid-template-columns: 1fr; align-items: start; gap: .9rem; }
        @media (min-width: 768px) { .hire-faq-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1024px) { .hire-faq-grid { grid-template-columns: repeat(3, 1fr); } }
      `}</style>
    </section>
  );
}

export const UxDesignerInhurenPage = () => <HirePage slug="ux-designer-inhuren" />;
export const UxDesignerOverheidPage = () => <HirePage slug="ux-designer-overheid" />;
export const SocialMediaManagerInhurenPage = () => <HirePage slug="social-media-manager-inhuren" />;
export const AiSpecialistInhurenPage = () => <HirePage slug="ai-specialist-inhuren" />;
export const AiEngineerInhurenPage = () => <HirePage slug="ai-engineer-inhuren" />;
