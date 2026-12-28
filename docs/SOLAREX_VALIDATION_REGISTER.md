# SolarEX Validation Register — 11:16, 11.12.2026 Europe/Madrid

**Work ID:** SOLAREX-1  
**Baseline:** main b2c35225a373d11544ba79f4931463e1864bf701  
**Scope:** source provenance and current public test-site desktop observation only.

| ID | Check | Result | Evidence / limit |
|---|---|---|---|
| V-001 | Confirm required learning-register paths on current main | PASS — all eight paths were absent. | Recursive GitHub tree readback at the exact main commit. |
| V-002 | Confirm named recovery ZIP availability | BLOCKED — no matching file in current workspace source list, NTSN Drive search or Library title search. | Current provider search/read results; previous issue #1 entry is historical and does not provide current binary bytes. |
| V-003 | Hash supplied source ZIPs and Home source-reference PNGs | PASS — the two SolarEX-pres.zip attachments match each other; source PNG hashes are recorded in PROJECT_LEARNING_LOG.md. | SHA-256 computed over supplied ZIP bytes and selected ZIP members. Does not verify the separate recovery ZIP or recovered photograph. |
| V-004 | Verify Home visual placeholders remain pending | PASS — the published source plan lists eight target paths as pending binary upload/layout treatment; assets/img/home is absent on main. | GitHub main source readback; not a visual acceptance result. |
| V-005 | Observe public GitHub Pages Home | PARTIAL — page loads with SolarEX title, navigation, accessible heading/text and visible Quartz SiO₂ / Titan TiO₂ pathway distinction. The hero image is absent and the observed layout differs from the approved hero reference. | Cloud Browser desktop viewport only; current test endpoint, not production. No persistent screenshot artifact was added to the public repository. |
| V-006 | Responsive and functional acceptance | NOT RUN / NOT ACCEPTED. | Native computer APIs and viewport resizing were unavailable. No route, form submission, download, animation, ROI interaction or metadata crawl was completed. |

| V-007 | GitHub CI on initial documentation PR head | PASS — Security baseline, CodeQL and Dependency review succeeded at cd43fd9ac845ec155f45c1c4ca228c45a9898f98. | Runs 48761512515, 48761512469 and 48761512408. These checks do not exercise website visual, responsive or user-flow acceptance. |

## Acceptance boundary

A source read, CI result or single desktop page load does not establish tablet/mobile, functional, visual, production or owner acceptance. Keep the eight visual gates and production/backend HOLDs open.


## 15:54, 11.12.2026 — Continuation source preflight

| ID | Check | Result |
|---|---|---|
| V-008 | Learning-register merge readback | PASS — PR #34 merged at `3920dd7d9dc13f4c8afe4f3450049bd799d16fa0`; all eight required files read. |
| V-009 | Recovery archive and original media identity | PASS — ZIP CRC; 3/3 manifest SHA-256 values match original stored media. |
| V-010 | Smaller binary write response | PASS — evidence blob `8c176c680c5938859f032457da2e839dc95c833e`, process blob `b86b08b518c45c1d2f44e0f2485a3736418de8d3`; independent path/byte readback required after commit. |
| V-011 | Original hero transfer | FAILED — body-read transport error and exact expected blob 404; original remains intact locally. |
| V-012 | Current browser connector | BLOCKED — originating browser context unavailable; prior desktop observation remains historical evidence only. |

No final visual slot, rendered layout, functional flow or release accepted by these checks.

## 28.12.2026 — PR #39 post-merge responsive and preview verification

Baseline tested: `b94a25f2dcbb53d7ca9823890a6014852d7272ba` (PR #39). Three main push workflows passed (Security baseline 52343999816, CodeQL 52343999829, preview deployment 52343999817). No production or backend change.

| Check | Result and evidence |
|---|---|
| Exact preview HTML | PASS — 22/22 staging route HTTP responses 200, byte-identical to main HTML after the current workflow's root-path rewrite. Home SHA-256 `91bbe9406c6ea70ad2a97928af61e95edaf320d534166d823ad92baf1172f8ea`. Live rebuild CSS SHA-256 `837d7abca0c89e029b366e4ca01efdeaeaa58a778ee4414e3889708c02195de0` equals source. |
| Home responsive local | PASS (bounded Chromium 158) — 320, 375, 390, 760, 768, 1024, 1060, 1061, 1440px; no document or process-card horizontal overflow, correct five ordered stages, 1/3/5-column breakpoints, seven implemented native visual slots and hero loaded; mobile navigation open/close/Escape and FAQ expansion checked. Evidence image intentionally replaced by stacked HTML at narrow widths; image loaded at tablet/desktop. Full-page desktop/tablet/mobile screenshots inspected; no formal owner visual-parity sign-off. |
| Other local routes | 42/44 render attempts across all 22 routes at 390 and 1440px passed HTTP, one H1, document width and no observed page/request errors. Two ROI handoff attempts could not render external target in isolated browser (ERR_EMPTY_RESPONSE); independently confirmed the canonical standalone target returned HTTP 200. Calculator inputs/results remain untested. |
| Source validation entry point | Prior `npm run validate` failed because three referenced scripts were absent. Restore checks against current sitemap and actual HTML (not stale June package mappings): routes 22, unique titles/metas/canonical 22, local links/assets/fragments 1,172, ROI redirect and fallback present. Three negative controls reject missing route, duplicate title and missing local link. The validators do not assess live external links, form submissions or technical claims. |
| Remaining acceptance | Cross-browser, reference parity and individual on-site user flows, exact current claims/grades/rights and publication consent remain outstanding. No real form submissions, calculator completion, DNS or backend activation. |
