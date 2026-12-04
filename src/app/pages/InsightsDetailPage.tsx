import { ArrowRight } from "lucide-react";
import { useParams } from "react-router";
import { ContentPage } from "../components/ContentPage";
import { TransitionLink } from "../components/TransitionLink";
import { getLocalizedContent, getInsightSlugs, getAllInsights } from "../content/loadContent";
import { toLangPath, useLanguage } from "../hooks/useLanguage";
import { articleSchema, faqPageSchema } from "../seo/schema";
import NotFoundPage from "./NotFoundPage";

export default function InsightsDetailPage() {
  const { slug } = useParams();
  const { t, lang } = useLanguage();

  if (!slug || !getInsightSlugs().includes(slug)) {
    return <NotFoundPage />;
  }

  const entry = getLocalizedContent(`insights/${slug}.md`, lang);
  const path = `/insights/${slug}`;
  const heading = entry.frontmatter.heading || entry.frontmatter.title;
  // Other articles, linked under the body so every article passes
  // readers (and crawlers) on to the rest of the insights.
  const related = getAllInsights(lang).filter((a) => a.frontmatter.slug !== slug);
  const wordCount = `${entry.frontmatter.answerBlock ?? ""} ${entry.bodyHtml.replace(/<[^>]+>/g, " ")}`
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <ContentPage
      entry={entry}
      eyebrow={t("nav.insights")}
      path={path}
      ogType="article"
      dateLabel={t("insights.updated")}
      breadcrumb={[
        { label: t("breadcrumb.home"), href: "/" },
        { label: t("nav.insights"), href: "/insights" },
        { label: heading },
      ]}
      extraSchema={[
        articleSchema({
          headline: heading,
          description: entry.frontmatter.description,
          path: toLangPath(path, lang),
          datePublished: entry.frontmatter.lastUpdated,
          lang,
          wordCount,
        }),
        ...(entry.faqItems.length > 0 ? [faqPageSchema(entry.faqItems)] : []),
      ]}
    >
      {related.length > 0 && (
        <nav aria-labelledby="more-insights" className="mt-16 md:mt-20">
          <h2
            id="more-insights"
            style={{
              fontFamily: "var(--font-brand)",
              fontSize: "clamp(1.15rem,2vw,1.5rem)",
              fontWeight: 700,
              letterSpacing: "-.02em",
              color: "var(--page-fg)",
            }}
          >
            {t("insights.more")}
          </h2>
          <div className="mt-6 flex flex-col">
            {related.map((a) => (
              <TransitionLink
                key={a.frontmatter.slug}
                to={`/insights/${a.frontmatter.slug}`}
                className="group flex items-center justify-between gap-4 border-t py-5"
                style={{ borderColor: "rgba(var(--page-fg-rgb), .08)" }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-brand)",
                    fontSize: "1.05rem",
                    fontWeight: 600,
                    color: "var(--page-fg)",
                  }}
                >
                  {a.frontmatter.heading || a.frontmatter.title}
                </span>
                <ArrowRight
                  size={16}
                  className="shrink-0 transition-transform group-hover:translate-x-1"
                  style={{ color: "rgba(var(--page-fg-rgb), .5)" }}
                />
              </TransitionLink>
            ))}
          </div>
        </nav>
      )}
    </ContentPage>
  );
}
