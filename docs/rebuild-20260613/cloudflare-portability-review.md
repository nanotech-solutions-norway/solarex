# SolarEX — Cloudflare portability / local pilot qualification

Status: SOURCE-ONLY REVIEW; no deployment. Work item: SOLAREX-1.

- Preserve the 22-route static source, current design structure, existing visual placeholders and claims registry. Do not revive the rejected historical package. Do not introduce a framework merely for hosting portability.
- Restore npm route, SEO and link checks; run `npm run validate` and `node --test validation/common.test.js`. These checks do not certify rendered UX, external links, visual assets, structured data eligibility or production readiness.
- Generate a local-only, non-transmitting review artifact with `node validation/build-local-review.js`. Serve its directory using a local loopback-only static server (for example `python3 -m http.server 4173 --bind 127.0.0.1 --directory .solarex-local-review`). Noindex and CSP are defense-in-depth, not authentication. This artifact intentionally excludes unapproved media and disables live form/iframe/network behavior. Do not publish it to the internet.
- ChatGPT Site pilot: use the accepted page sources and original matched visual references; compare screenshots for each route at desktop, tablet and mobile widths. All eight Home slots remain pending until matched assets and actual rendering are verified.
- Hosting candidate: Cloudflare Workers Static Assets, subject to owner approval and actual account/deployment qualification. Domeneshop remains registrar. Keep existing production/DNS and Pages workflow untouched; do not merge this branch until impact on the existing Pages workflow is reconciled.
- Before a protected staging deployment: qualify explicit target, artifact hash, access policy (negative anonymous and positive owner tests), no live forms, budget, CI, health, and rollback. Before production: verify final visual/content acceptance, legacy URL redirects, canonical hostname, email/MX/SPF/DKIM/DMARC/DNSSEC, HTTPS, Search Console/Bing ownership, robots/sitemap/JSON-LD, and separately approve form activation and claims. Do not upload unpublished product documents.
- Product mechanisms: passive SiO₂ Quartz; active UV-supported TiO₂ Titan. Preserve study-specific results and scenario assumptions. No new claims.

Existing source structure and release holds are unchanged.