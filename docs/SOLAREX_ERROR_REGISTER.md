# SolarEX Error Register — 11:16, 11.12.2026 Europe/Madrid

**Work ID:** SOLAREX-1  
**Record state:** Current-session issues and still-open prior gates; source-only, no production effects.

| ID | Category | Finding | Status / next action |
|---|---|---|---|
| E-001 | IMAGE_PLACEHOLDER_ERROR / SOURCE_ASSET | The named Home visual recovery ZIP is not available in the current workspace, NTSN Drive search or Library title search. The attached SolarEX-pres ZIP is a different file. Prior issue #1 records a locally recovered hero, but its binary is not available for current readback. | OPEN / BLOCKS binary transfer and Home visual integration. Retrieve the exact archive through an authorized source, then verify its original asset hashes. |
| E-002 | HERO_SECTION_ERROR / VISUAL_FIDELITY | Desktop test-site Home hero has a blank dark background and a left/right workflow layout; the approved hero reference is full-bleed PV glass with centered title and badges. | OPEN / compare approved source and implement source-faithful visual treatment while preserving accessible HTML. |
| E-003 | MOBILE_ERROR / DESKTOP_ERROR | Only the current desktop Cloud Browser viewport was available. Tablet and mobile layouts were not rendered or accepted in this session. | OPEN / use a qualified responsive viewport or independent device/browser evidence. |
| E-004 | VALIDATION_ERROR | Route targets are visible in Home navigation, but navigation destinations, forms, downloads, animations, ROI Calculator and SEO/AEO/GEO behavior were not exercised in this session. | OPEN / run the approved focused checks after the visual source is restored; do not infer acceptance from the desktop page load. |

No error in SolarEX-Final-recreate, SQL/backend service or production configuration was investigated or changed.

## Required error categories

Use the playbook categories when adding future records:

- LAYOUT_ERROR
- MOBILE_ERROR
- DESKTOP_ERROR
- HERO_SECTION_ERROR
- IMAGE_PLACEHOLDER_ERROR
- CTA_ERROR
- MENU_FOOTER_ERROR
- FORM_ERROR
- LINK_ERROR
- SEO_ERROR
- AEO_GEO_ERROR
- PRODUCT_CLAIM_ERROR
- EMAIL_ADDRESS_ERROR
- DEPLOYMENT_ERROR
- GITHUB_ACTIONS_ERROR
- SOURCE_CONTRADICTION
- USER_CORRECTION


## 15:54, 11.12.2026 — Continuation delta

- E-001 archive availability: RESOLVED in this session; do not reopen extraction. Exact named archive and all three original component hashes verified.
- E-005 IMAGE_PLACEHOLDER_ERROR / binary transport: two smaller original PNG blob writes returned expected hashes. Original hero transfer (7,645,468 bytes; Base64 10,193,960 characters) failed with HTTP/2 body-read error; exact Git object lookup returned 404. Root cause limited to the failed large-payload transport; no service-wide outage or exact size limit established. Use a qualified authenticated binary host for the unchanged original. Do not retry blindly or substitute imagery.
- E-006 GITHUB_ACTIONS_ERROR: draft PR #33 exact head `0ced5f52c2830efd0cec69dbf7a77b37a85df4f3` reports CodeQL failure; other observed job checks succeed. Investigate separately; no inference that the analysis itself failed.
- E-002 visual reference correction: text is left-aligned within the full-bleed hero composition. Existing two-column workflow cards must not be mistaken for approved hero layout. Preserve content and CTAs in an accessible layout when the hero can be transferred.
