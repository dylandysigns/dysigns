# DYSIGNS website

Website van DYSIGNS (dylandysigns.com), het bureau van Dylan voor webdesign, Shopify-maatwerk, branding en content. Tweetalig: Nederlands en Engels.

## Stack en structuur

- Vite + React 18 + React Router 7, GSAP voor animatie.
- `npm run dev` start de devserver, `npm run build` bouwt naar `dist/` en prerendert de pagina's voor SEO (`scripts/prerender.mjs`).
- Hosting: Cloudflare Pages. Serverfuncties staan in `functions/api/` (contactformulier via Resend, FAQ-chat, geo). Netlify wordt niet meer gebruikt.
- Pagina's: `src/app/pages/`, routes: `src/app/routes.ts`, SEO en schema: `src/app/seo/`.
- Copy: Markdown in `content/` (`*.md` Engels, `*.nl.md` Nederlands; diensten in `content/services/`, cases in `content/work/`, artikelen in `content/insights/`) en vertaalde UI-teksten in `src/app/hooks/useLanguage.tsx`.
- Schrijf elke tekstwijziging in beide talen.

## Werkwijze

- Werk op een feature-branch, nooit direct op `main`.
- Commit en push tussendoor, zodat er geen werk verloren gaat.
- Commitberichten in het Engels, in de stijl van de bestaande geschiedenis (`feat(...)`, `fix(...)`, `copy(...)`).

## Schrijfregels (gelden voor alle tekst: site, commits, PR's, documenten)

- Gebruik nooit het bolletje `•` of het middenpuntje `·` in tekst. Dit leest als AI-tekst.
- Gebruik nooit een em dash `—` of en dash `–`, ook niet als gedachtestreepje. Schrijf de zin om met een komma, punt of dubbele punt. Bereiken schrijf je als "€10 tot €50" of "10-12".
- Een gewone markdown-lijst (`- `) mag wel. Als scheidingsteken: komma, punt, dubbele punt of verticale streep (`|`).
- Noem nooit "0" als getal, statistiek, teller of kopcijfer in DYSIGNS-materiaal. Ook geen nummering met voorloopnul (01, 02, 03). Beschrijf "geen X" in woorden of laat het weg.
- Schrijf nooit dat klanten kunnen langskomen of op kantoor kunnen komen: er is geen kantoor om te bezoeken. Afspreken op locatie (in Almere, Amsterdam of bij de klant) mag wel.
