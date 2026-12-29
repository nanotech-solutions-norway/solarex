# SolarEX v5.0 Website Build

Generated: 22:00, 12.06.2026 Europe/Oslo  
Deployment workflow added: 00:55, 13.06.2026 Europe/Oslo

This repository contains the controlled SolarEX v5.0 static website baseline generated according to the SolarEX v5.0 Automated Website Creation Playbook.

## Test site

GitHub Pages test URL:

https://nanotech-solutions-norway.github.io/solarex/

The current deployment workflow builds the preview from the main working tree, excluding repository/validation/internal files, and rewrites root-relative HTML paths for the `/solarex/` test route. The historical ZIP is not the deployment source.

## Runtime

- Static GitHub Pages-compatible website
- The public contact, technical-review, partner and documentation routes use the approved email address. No form submission or public admin navigation is included. Backend activation remains separately gated.
- No credentials or private backend configuration included
- ROI calculator is a frontend screening tool
- Visual and source-claim acceptance remain separate from static route QA.

## Validation

```bash
npm run validate
node --test validation/build-release-candidate.test.cjs
node validation/build-release-candidate.cjs > /tmp/solarex-candidate-manifest.json
```

The final command creates a new temporary **QA-only** root-domain candidate using an explicit file allowlist. It never publishes, uses the root-relative source unchanged, records exact file SHA-256 values and lists observed placeholder, form and admin-link review gates. Review the output directory and manifest; do not upload it until all release criteria and the owner’s explicit publication approval are satisfied.

## Publication rule

Final production publication to `solarex.no` / `www.solarex.no` requires explicit approval after QA gates pass. When the production domain is connected, staging path rewriting should be removed or replaced with production-root deployment settings.
