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
