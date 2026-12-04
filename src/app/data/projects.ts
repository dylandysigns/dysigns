/* ─── DYSIGNS — Project Data ─────────────────────────────────────────────
 *  Projects with slug, thumbnail, gallery, overview,
 *  outcomes, and tags.
 *
 *  HOW TO ADD A NEW CASE:
 *  1. Add an entry to the `projects` array below with a unique `slug`.
 *  2. Supply a `thumbnail` URL (Unsplash or your own CDN).
 *  3. Add 3-4 `gallery` image URLs.
 *  4. Write an `overview` paragraph and 3-5 `outcomes`.
 *  5. The router will automatically resolve `/work/<slug>`.
 * ──────────────────────────────────────────────────────────────────────── */

export interface Project {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  year: string;
  url?: string;
  thumbnail: string;
  /** Optional cover video (mp4) — plays muted/looped in place of the
   * thumbnail on the home grid card and the case detail hero. */
  video?: string;
  overview: string;
  outcomes: string[];
  gallery: string[];
  /** When true, the cover and each gallery image get hand-written alt text
   * from the `project.<slug>.alt.cover` / `.alt.<index>` translation keys. */
  customAlt?: boolean;
  /** Hand-written SEO title/description from the `project.<slug>.seoTitle` /
   * `.seoDescription` translation keys, plus a 1200x630 JPG for social
   * sharing (AVIF is not read by social crawlers). */
  customSeo?: boolean;
  ogImage?: string;
  seoTitle?: string;
  seoDescription?: string;
  /** Gallery images show in full colour (no grayscale/dim treatment) — for
   * photography-led cases where the muted look would flatten the work. */
  cleanGallery?: boolean;
  /** Gallery indexes that span the full width (2:1) instead of one 16:10
   * column — for wide compositions such as a row of app screens. */
  galleryWide?: number[];
  /** Gallery indexes that link out when clicked (opens in a new tab), e.g. a
   * store image that goes to the client's app download redirect. */
  galleryLinks?: Record<number, string>;
  /** Gallery indexes rendered as an interactive piece instead of the still
   * (the still stays in `gallery` for crawlers and social sharing). */
  galleryEmbeds?: Record<number, "stelz-can-360">;
  /** Cover has a centred logo that must never be cropped: the hero image is
   * sized so the logo always fits the viewport, with matching edge colours
   * filling any leftover space. */
  logoSafeCover?: boolean;
  /** Portrait cover used on small screens (<768px) instead of `thumbnail`. */
  thumbnailMobile?: string;
  /** Cover video (mp4) for the home grid card and the case hero — muted and
   * looped. The portrait work-page cards play `coverVideoMobile` instead. */
  coverVideo?: string;
  /** Portrait cover video used on small screens instead of `coverVideo`.
   * Without a `coverVideo` it plays on small screens only, and larger
   * screens keep `thumbnail`. */
  coverVideoMobile?: string;
  /** Still from the cover video: its poster, and the image the zoom-in
   * transition grows into so the case hero picks up where it left off. */
  coverVideoPoster?: string;
  coverVideoPosterMobile?: string;
  /** Second of the cover video the poster was taken from; the case hero
   * starts playing there so it continues seamlessly from the transition. */
  coverVideoPosterTime?: number;
  /** Keep the still `thumbnail` on the /work card instead of the portrait
   * cover video. */
  workCoverStill?: boolean;
  /** Resolved alt texts (filled in by useTranslatedProjects). */
  thumbnailAlt?: string;
  galleryAlt?: string[];
  /** Optional before/after image pairs — rendered as their own labeled
   * side-by-side row in the case detail gallery, always 2-up even on
   * mobile, kept separate from the general `gallery` grid. */
  beforeAfter?: { before: string; after: string; label?: string }[];
  /** App store listings, shown as download buttons next to the visit link. */
  storeLinks?: { appStore?: string; googlePlay?: string };
  /** Left off the /work list and the case-to-case prev/next links, but the
   * case page itself still renders, is prerendered and stays in the sitemap
   * (scripts/prerender.mjs reads every slug in this file), so it remains
   * findable through search. */
  hidden?: boolean;
}

export const projects: Project[] = [
  {
    slug: "sfumato-agency",
    title: "Sfumato Agency",
    category: "Web",
    tags: ["Web Design", "Creative Direction", "Photography", "Brand Identity"],
    year: "2026",
    thumbnail: "/images/sfumato-cover.avif",
    thumbnailMobile: "/images/sfumato-cover-mobile.avif",
    coverVideo: "/videos/sfumato-cover-v3.mp4",
    coverVideoMobile: "/videos/sfumato-cover-mobile-v3.mp4",
    coverVideoPoster: "/images/sfumato-cover-poster-v2.avif",
    coverVideoPosterMobile: "/images/sfumato-cover-poster-mobile-v2.avif",
    coverVideoPosterTime: 2.6,
    overview:
      "Together with Sfumato Agency we defined their content vision for video and photography, and turned their own Italian style, inspired by Leonardo da Vinci, into a web design. Sfumato comes from the Italian fumo, smoke: Leonardo's way of letting tones melt into one another without a hard line. That idea became the rulebook for everything they make, from light graded towards amber to slow reveals, long takes and frames with room to breathe. We captured it in a moodboard with its own palette, from pergamena to inchiostro, a type system of Bodoni and handwriting, and three principles: no hard lines, golden light and con calma. The website follows the same rules. Their work lies on parchment like sepia prints with a cream edge, every case opens on the film or photo first, and small details from Leonardo's notebooks, such as mirror writing and hand-drawn rulers, give it a signature without getting in the way. The result is a portfolio that feels like Sfumato's own work: calm, warm and a little mysterious.",
    outcomes: [],
    customAlt: true,
    customSeo: true,
    ogImage: "/images/og-sfumato.jpg",
    cleanGallery: true,
    galleryWide: [0, 3, 6],
    gallery: [
      "/images/sfumato-moodboard.avif",
      "/images/sfumato-prints.avif",
      "/images/sfumato-principles.avif",
      "/images/sfumato-website.avif",
      "/images/sfumato-work.avif",
      "/images/sfumato-case.avif",
      "/images/sfumato-mobile.avif",
    ],
  },
  {
    slug: "stelz-app",
    title: "STËLZ App",
    category: "Digital",
    tags: ["Mobile App", "UX Design", "Development", "Motion Design"],
    year: "2026",
    thumbnail: "/images/stelz-app-work-cover.avif",
    // The /work card shows this still: the portrait cover video opens on black.
    workCoverStill: true,
    coverVideo: "/videos/stelz-app-cover-v17.mp4",
    coverVideoPoster: "/images/stelz-app-cover-poster.jpg",
    coverVideoMobile: "/videos/stelz-app-cover-mobile-v17.mp4",
    coverVideoPosterMobile: "/images/stelz-app-cover-mobile-poster.jpg",
    coverVideoPosterTime: 3,
    storeLinks: {
      appStore: "https://apps.apple.com/nl/app/st%C3%ABlz/id6773376256",
      googlePlay: "https://play.google.com/store/apps/details?id=com.stelz.app",
    },
    overview:
      "The challenge\n\nStrijd voor je smaak 2026 was a STËLZ campaign in three phases. It started on Instagram, where 125,000 people voted through a voting flow and six flavours came out of it. Those six flavours were then sold exclusively at Albert Heijn, the Dutch supermarket, and in the STËLZ app. In the final phase fans pick their favourite, and the maker of the winning flavour takes home \u20ac50,000. With that much at stake, STËLZ needed its own app where every vote counts exactly once.\n\nOur approach\n\nWe designed and built the app from the first sketch to the App Store and Google Play. Voting should feel like a moment, so motion sits at the heart of the design. One codebase runs on both iOS and Android, so fans on either phone get the same app. Throughout the campaign we supported STËLZ with design, development and motion under one roof.\n\nWhat we built\n\nA voting app with cans you swipe through, springy feedback on every tap and a thank-you screen that celebrates your choice. Every vote is confirmed with an email code and checked on the server, and the result stays hidden until the campaign closes.\n\nAlong the way the app reached #1 in the App Store.",
    outcomes: [
      "Reached #1 in the App Store",
      "Live on iOS and Android from one codebase",
    ],
    customAlt: true,
    customSeo: true,
    ogImage: "/images/og-stelz-app.jpg",
    cleanGallery: true,
    galleryWide: [0, 1, 4, 5, 6],
    // drinkstelz.com/pages/app sends iPhones to the App Store and Android to
    // Google Play; desktop sees the STËLZ download page.
    galleryLinks: { 6: "https://drinkstelz.com/pages/app" },
    // The 3D can opens the gallery: it turns by drag and by scroll; frames in /images/stelz-can.
    galleryEmbeds: { 0: "stelz-can-360" },
    gallery: [
      "/images/stelz-app-v2-can.avif",
      "/images/stelz-app-v2-flavours.avif",
      "/images/stelz-app-v2-system.avif",
      "/images/stelz-app-v2-vote.avif",
      "/images/stelz-app-v2-process.avif",
      "/images/stelz-app-v2-team.avif",
      "/images/stelz-app-v2-store.avif",
    ],
  },
  {
    slug: "stelz-web-design",
    title: "STELZ web design",
    category: "Web",
    tags: ["Web Design", "UX Design", "Development", "E-Commerce"],
    year: "2026",
    url: "https://drinkstelz.com/",
    thumbnail:"/images/mobilestelz.avif",
    overview:
      "The challenge\n\nSTËLZ already sold on Shopify at drinkstelz.com, but every change to the store needed a developer. For a brand that runs campaigns all the time, that was the bottleneck: new heroes, promotions and products could not go live as fast as the team needed. And on mobile, where 80% of visitors shop, the store was not built to convert.\n\nOur approach\n\nWe rebuilt the theme so the STËLZ team runs it themselves. Campaign pages and heroes are built in Instant, the visual page builder they asked for, so a new promotion goes live in minutes. Shopify covers a lot out of the box, but every growing store runs into its limits sooner or later. Rather than stacking paid third-party apps to work around them, we build that functionality ourselves, so the store does exactly what STËLZ needs, and STËLZ owns it without extra subscriptions.\n\nWhat we built\n\nA category page built from scratch, with filters and a quick add-to-cart button. A mobile experience with a sticky add-to-cart button and upsells. In-house apps for free gifts with a purchase, upsells and bundles, and the deposit on every can. Minimum and maximum order quantities, checked on the server at checkout, so they always hold. And the Belgian market, launched through Shopify Markets on its own domain, drinkstelz.be, in line with EU rules and accessibility requirements.\n\nThe redesign went live in the middle of a campaign and took €300,000 in revenue right away. We still maintain and develop the store together with the STËLZ team, and support every campaign they run, from Strijd voor jouw smaak 2026 and a carnival collab to Amsterdam Dance Event and new and exclusive flavour launches.",
    outcomes: [
      "Revenue almost five times higher than last year",
      "€300,000 in revenue during the launch campaign",
      "4,000+ orders in three days",
      "19,000+ visitors and 27,000+ sessions",
      "4,200+ unique customers and 19%+ returning",
      "Higher mobile conversion, where 80% of visitors shop",
      "Campaigns and heroes live in minutes, edited by the STËLZ team itself",
      "In-house apps instead of paid app subscriptions",
      "Belgian market live on drinkstelz.be through Shopify Markets",
    ],
    // Same title tag as before; hand-written description instead of the
    // first sentence of the overview.
    customSeo: true,
    customAlt: true,
    cleanGallery: true,
    galleryWide: [2, 5],
    gallery: [
      "/images/old-new.avif",
      "/images/stelz-web-home.avif",
      "/images/stelz-web-mobile.avif",
      "/images/stelz-web-collection.avif",
      "/images/stelz-web-cart.avif",
      "/images/stelz-web-shop.avif",
    ],
  },
  {
    slug: "verkeersschool-beckers-branding",
    customSeo: true,
    title: "Verkeersschool Beckers Branding",
    category: "Social Media Management",
    tags: ["Branding", "Print", "Web"],
    year: "2026",
    url: "https://verkeersschoolbeckers.nl/",
    // Not a startup or scale-up, so it stays off the site; kept for SEO.
    hidden: true,
    thumbnail: "/images/beckers-cover-laptop-v3.avif",
    overview:
      "For Verkeersschool Beckers, we developed a complete new brand identity to modernize and professionalize their presence in the Dutch market. The project included a full logo redesign, visual identity system, and consistent brand application across all touchpoints.\n\nWe translated the new identity into social media assets, vehicle branding, and a fully redesigned website. The result is a cohesive and recognizable brand that builds trust and stands out both online and on the road.",
    outcomes: [
      "Complete logo redesign and new visual identity delivered",
      "Brand system translated across social media, web, and vehicle branding",
      "More professional and recognizable market presence",
      "A consistent identity ready for long-term growth",
    ],
    gallery: [
      "/images/beckers-cover-laptop-v3.avif",
      "/images/beckers-car-branding.avif",
      "/images/beckers-phone-mockup.avif",
      "/images/beckers-brand-board.png",
      "/images/beckers-logo-lockup.png",
    ],
  },
  {
    slug: "powermobile",
    customSeo: true,
    title: "PowerMobile",
    category: "Digital",
    tags: ["UX Design", "Development", "Mobile App", "Dashboard", "SaaS"],
    year: "2026",
    thumbnail: "/images/powermobile-hero.avif",
    overview:
      "The Challenge\n\nFor enforcement officers and other field workers in the VTH sector (Vergunning, Toezicht en Handhaving), the real work happens on the street. Yet these government professionals were using an outdated app that made case management in the field unnecessarily slow and cumbersome. There was an urgent need for a fast, reliable system that supported their work rather than slowing it down.\n\nThe Solution\n\nTo tackle this, I designed and developed PowerMobile entirely from scratch. As lead for both design and technical development, I built a modern, case-oriented system that makes permit and case management directly accessible in the field. The app features an intuitive interface for managing cases, consulting interactive maps, and tracking workflows, fully responsive across all devices.\n\nThe Result\n\nEvery part of PowerMobile was shaped around the day-to-day realities of government professionals. The impact was immediate: user satisfaction rose from 15% with the old system to over 40% with the new app.",
    outcomes: [
      "User satisfaction increased from 15% to 40% post-launch",
      "Full app built from scratch, from design through development",
      "Interactive map integration for real-time field case management",
      "Adopted across multiple government institutions in the VTH sector",
    ],
    gallery: [
      "/images/powermobile-overview.avif",
      "/images/powermobile-devices.avif",
      "/images/powermobile-maps.avif",
    ],
  },
  {
    slug: "a-cafe-app-design",
    title: "A/Café POS & Kiosk Design",
    category: "Product Design",
    tags: ["POS Design", "Kiosk Design", "UX Design", "Email Marketing"],
    year: "2026",
    thumbnail: "/images/a-cafe/kiosk-after.avif",
    video: "/videos/a-cafe-cover-v2.mp4",
    overview:
      "What began as an MVP for a single self-ordering kiosk grew into a full ordering system: DYSIGNS designed the kiosk, the POS and the kitchen display as one connected product, all speaking the same visual language. Email marketing was set up end to end alongside it. The system is now running in test phase across A/Café's physical stores worldwide, from Amsterdam and Paris to Dubai and Miami, with guests ordering, staff fulfilling and the brand showing through at every step.",
    outcomes: [
      "One visual system spans kiosk, POS and kitchen display end to end",
      "Now running in test phase across A/Café stores in Amsterdam, Paris, Dubai and Miami",
      "Built from an MVP concept through to a real in-store pilot",
      "Guest, staff and brand all speak the same visual language",
    ],
    gallery: [
      "/images/a-cafe/pos-order.avif",
      "/images/a-cafe/pos-payment-successful.avif",
    ],
    beforeAfter: [
      { before: "/images/a-cafe/kiosk-before.avif", after: "/images/a-cafe/kiosk-after.avif" },
    ],
  },
  {
    slug: "studio75-branding",
    title: "Studio75 Branding",
    category: "Branding",
    tags: ["Brand Identity", "Logo Design", "Print"],
    year: "2026",
    thumbnail: "/images/studio75-cover-v2.avif",
    overview:
      "We created the brand identity for Studio75, from the first moodboard to the logo, colours, typography and business cards. Every identity we make starts the same way: by listening. Together with the founder we collected references, from nightlife and movement to typographic posters and texture, until a taste emerged that was unmistakably Studio75. From there our team worked fast and with focus, exploring three logo directions around a bold asterisk symbol, from expressive and handmade to clean and textured, and turning the chosen one into a complete system: palette, type and print assets, all documented in a brandbook. The result is a premium foundation that feels as sharp on a business card as it does on a screen. At DYSIGNS we bring your idea and your passion to life, and because the base is right from day one, everything built on top of it holds together.",
    outcomes: [],
    customAlt: true,
    customSeo: true,
    ogImage: "/images/og-studio75.jpg",
    cleanGallery: true,
    galleryWide: [2],
    logoSafeCover: true,
    thumbnailMobile: "/images/studio75-cover-mobile-v2.avif",
    gallery: [
      "/images/studio75-moodboard.avif",
      "/images/studio75-logo-variants.avif",
      "/images/studio75-glass.avif",
      "/images/studio75-business-cards.avif",
      "/images/studio75-typography.avif",
    ],
  },
  {
    slug: "merely-made-webshop",
    title: "Merely Made Webshop",
    category: "Web",
    tags: ["Web Design", "Development", "E-Commerce"],
    year: "2026",
    url: "https://merelymade.com/",
    thumbnail: "/images/merelymade-cover.avif",
    thumbnailMobile: "/images/merelymade-cover-mobile.avif",
    coverVideo: "/videos/merelymade-cover-v3.mp4",
    coverVideoMobile: "/videos/merelymade-cover-mobile-v3.mp4",
    coverVideoPoster: "/images/merelymade-cover-poster.avif",
    coverVideoPosterMobile: "/images/merelymade-cover-poster-mobile.avif",
    coverVideoPosterTime: 1.25,
    workCoverStill: true,
    overview:
      "The challenge\n\nMerely Made is a fashion brand from Seoul, sold in 32 stores worldwide, from Printemps in Paris and End Clothing in London to Tokyo and California. Its webshop ran on SixShop, a Korean platform that left little room to grow: changes were hard to make, and the store was hard to edit without technical help. Merely Made needed a store with the same calm feeling as the clothes, one its own team could run.\n\nOur approach\n\nWe migrated the complete store, back office included, from SixShop to Shopify, and designed and developed the new storefront together with Merely Made's own teams in France and in Seoul. We started from the identity that was already there and made negative space the main design tool, so the clothes and photography lead and the interface stays out of the way.\n\nWhat we built\n\nA custom Shopify store with a home page, lookbook, shop, product pages and a stockist page that lists all 32 stores by region. Every part is built as sections with settings, so people without a technical background can change images, text and collections themselves. Prices show in US dollars or Korean won, and the store ships worldwide from Seoul. The old site stayed online until the switch, and old URLs still lead to the right pages.",
    outcomes: [
      "Complete store and back office migrated from SixShop to Shopify",
      "Designed, built and live in one month",
      "No downtime: the old store stayed online until the switch",
      "Old URLs still work, so existing links keep leading to the right page",
      "The team edits the store itself, without a developer, through sections and settings",
      "One store selling worldwide, in US dollars and Korean won",
    ],
    customAlt: true,
    customSeo: true,
    ogImage: "/images/og-merely-made.jpg",
    cleanGallery: true,
    gallery: [
      "/images/merelymade-web-hero.avif",
      "/images/merelymade-shop.avif",
      "/images/merelymade-lookbook.avif",
      "/images/merelymade-product.avif",
      "/images/merelymade-new-arrivals.avif",
      "/images/merelymade-mobile.avif",
    ],
  },
  {
    slug: "biyu",
    title: "BIYU",
    category: "Digital",
    tags: ["UX Design", "Mobile App", "Web Design", "Dashboard"],
    year: "2022",
    url: "https://www.biyu.world/",
    thumbnail: "/images/biyu-cover.avif",
    // Portrait cut of the app-in-hand photo; the landscape tablet cover
    // crops to an unreadable sliver on phones.
    thumbnailMobile: "/images/biyu-cover-mobile.jpg",
    overview:
      "In 2022 BIYU had an office on the Overtoom in Amsterdam, and that's where you'd find me most days. The idea was refreshingly down to earth: why buy a drill you use twice a year? At BIYU you just rented one, along with carpet cleaners, DJ sets or a poffertjes maker, often delivered to your door the same day. Do more. Own less.\n\nI mostly worked on the digital side. On the app, where you find a product, pick your rental period and see when it arrives. On the website, with every category from DIY to kitchen. And on the dashboard behind the scenes, where the team kept track of orders, stock and deliveries. The partner portal, where other businesses could rent out their own gear through BIYU, got the same purple and hexagons as the rest of the brand.\n\nA rental company in the city leaves little room for hassle: if someone booked a pressure washer for Saturday, it had better be there. That's what the screens were for.\n\nAnd look where they are now. After five years of running their own rentals, with their own warehouses and delivery, BIYU now builds the software other brands use to run rental, subscriptions and resale. Homie and Reflower are among those running on it. From an office on the Overtoom to the engine behind other brands. Nice to see.",
    outcomes: [],
    customAlt: true,
    customSeo: true,
    ogImage: "/images/og-biyu.jpg",
    cleanGallery: true,
    galleryWide: [2],
    gallery: [
      "/images/biyu-app.avif",
      "/images/biyu-partner-portal.avif",
      "/images/biyu-campaign.avif",
    ],
  },
];

/** Zoom-to-grid section hero image — grid tiles now use each project's own
 * `thumbnail` directly instead of a separately curated image list, so a
 * tile can never show a different project's photo than the one it links to. */
export const zoomToGridData = {
  heroImage: "/images/mobilestelz.avif",
};

export const aboutImage =
  "https://images.unsplash.com/photo-1707598973296-255b29445512?crop=entropy&cs=tinysrgb&fit=max&auto=format&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMHRlYW0lMjBvZmZpY2UlMjBvdmVyaGVhZCUyMHZpZXd8ZW58MXx8fHwxNzcxNTA4NTE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral";
