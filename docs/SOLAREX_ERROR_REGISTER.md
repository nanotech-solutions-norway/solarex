# SolarEX Error Register — 11:10, 11.12.2026 Europe/Madrid

**Work ID:** SOLAREX-1  
**Record state:** Current-session issues and still-open prior gates; source-only, no production effects.

| ID | Category | Finding | Status / next action |
|---|---|---|---|
| E-001 | IMAGE_PLACEHOLDER_ERROR / SOURCE_ASSET | The named Home visual recovery ZIP is not available in the current workspace, NTSN Drive search or Library title search. The attached SolarEX-pres ZIP is a different file. Prior issue #1 records a locally recovered hero, but its binary is not available for current readback. | OPEN / BLOCKS binary transfer and Home visual integration. Retrieve the exact archive through an authorized source, then verify its original asset hashes. |
| E-002 | HERO_SECTION_ERROR / VISUAL_FIDELITY | Desktop test-site Home hero has a blank dark background and a left/right workflow layout; the approved hero reference is full-bleed PV glass with centered title and badges. | OPEN / compare approved source and implement source-faithful visual treatment while preserving accessible HTML. |
| E-003 | MOBILE_ERROR / DESKTOP_ERROR | Only the current desktop Cloud Browser viewport was available. Tablet and mobile layouts were not rendered or accepted in this session. | OPEN / use a qualified responsive viewport or independent device/browser evidence. |
| E-004 | VALIDATION_ERROR | Route targets are visible in Home navigation, but navigation destinations, forms, downloads, animations, ROI Calculator and SEO/AEO/GEO behavior were not exercised in this session. | OPEN / run the approved focused checks after the visual source is restored; do not infer acceptance from the desktop page load. |

No error in SolarEX-Final-recreate, SQL/backend service or production configuration was investigated or changed.
