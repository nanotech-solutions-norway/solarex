# SolarEX cinematic visual candidate — source and implementation
29 December 2026. Parent: PR #51 empirical SVG scenes (38dd5cf2ed7fe15a866af0de4fba13563cb81ddf); previous public preview and production remain unchanged until specific approval.

Native 3D source: engine.js and recipes.js. The actual locally bundled runtime imports Three.js 0.188.0 (MIT license included in the public folder), downloaded from npm verified SHA-512 integrity:
sha512-GaivmqgAanchd5Jcw3qV2BY6HwWjkJsYDIuG7MHFNAiVFqrJJjgUtZR+wfCNNIfoWb7pFGcI5nywzfeyvCamYg==
Build with esbuild 0.28.2, bundled ESM, minify and legal comments inline. Node/npm package `three@0.188.0`; use an isolated checkout or build directory, never change production runtime packages. The bundle is served same-origin; no CDN. Bootstrap is loaded on each of the 21 content routes and dynamically imports the bundle only when the figure enters the viewport and motion/data preferences permit it.

The 21 recipes use distinct scene type, camera path, effect states, geometry and captions. Page evidence and fallback: docs/visual-mechanism-evidence-20261229.md, source-validated 13 independent studies; additionally Hassan et al. 2020 https://pmc.ncbi.nlm.nih.gov/articles/PMC7479117/ supports pinning and residual grains in tested hydrophobic glass (not exact Quartz). Contextual product grades remain unqualified. No product performance metrics, fixed angles, thickness, energy claims, actual reaction rate or guarantee. Camera and physical effects are educational illustrations, not a scientific simulation. Stage 3 resets after explicit caption before replay, not a reversal of chemistry. No actual customer/CRM/financial records are represented. Product copy, same-origin manual calculator, claims release and DNS unchanged.

Fallback: PR #51 vector board/caption remains in HTML; do not remove. Explicit pause/play/replay and scrubbing. Keyboard-operable controls, pointer drag and native mobile vertical scrolling. Animation frame work stops on offscreen, hidden, pause, context loss, reduced-motion. Canvas is aria-hidden; stage labels, adjacent source captions and controls provide text alternative. WebGL unavailable/failed initialization retains the original SVG board. Do not claim hardware/mobile performance from software-renderer QA.

Independent rebuild using the official npm package and esbuild command reproduced the exact runtime byte-for-byte, SHA-256 c309ae40d99b726962a8fec99d621b028acb4c2bd43a0d299395b484396ed5df. The earlier contact gate intentionally rejects HTML forms and form controls; the scrubber is a local ARIA slider with keyboard/pointer semantics, **not** an HTML input or form. Gate unchanged; all prior mailto destinations retained.

## Coating-identity revision
The previous bundle hash above belongs to PR #52. The separate Quartz and Titan variant scenes for Home, Technology and FAQ are now built from the updated engine.js and recipes.js. Three.js version/integrity and esbuild version unchanged. New bundle SHA-256 d618f2962c40814ca97304cb260fc4064be761e18b90faaab43ef9c6878495ee, independently reproduced byte-for-byte. See COATING-IDENTITY.md.

## Water-first mechanism refinement
The previous hash belongs to #53. New bundle SHA-256: 220de93c0a7362519fb66c19ecebd8268c22e703d841a71c7e4272849cd209d8.
Pure trajectory module water-path.js is bundled locally; run `node docs/cinematic/test-water-path.mjs` for deterministic contact and timing regression. The same 8 product scenes share physical rules with distinct camera routes. Context scenes retain prior actions. No changes to product claim copy, provider integrations, form handling or production.

## Optical and motion realism revision
After #54: bundle SHA-256 d4ac14842893c9328e200c0a96d389e33c66a8ef41fe706530b4d101ecc7e834. Water and dirt trajectories retain deterministic separate mechanisms. Magnified sample view, curved water caps, fine particle clusters, organic residue films, water-first wetting and schematic UV, realistic module cell layout and contextual detail magnification share the same local Three.js runtime. No external textures, video, audio, provider calls, product grade claim or production change. Review EVIDENCE-REALISM.md for reference and acceptance boundaries.

## Rain-runoff and flat-film UV clarification
Bundle SHA-256: 83f7f651f6df3e510fddfba3d523c9f2f649d4632b58e65fdfd8d7f9f0fe1b11. Reuses local Three.js and unchanged contextual animation paths and calculator. Product-only changes use new contact-runoff and organic response functions in water-path.js. No production, grade claim, external provider or DNS change.

## Natural small-rain refinement
Bundle SHA-256: 932b6287ab7b3e822b00a497b3b085f69c72a183c8336cb9e59d6e8fa56021b0. New deterministic, staggered small-droplet paths and precomputed contact lookup in water-path.js, two instanced liquid geometries; run `node docs/cinematic/test-small-rain.mjs`. Only Quartz scenes and fallback boards change; no continuous strips or oversized drops. Titan, context scenes, calculator and release gates remain unchanged.

## 1,000 micro-droplet revision
Bundle SHA-256: a5dcc49ba376b058712f0c2c061780919a7242b5394fe559f59be3a2f7125d29. Each Quartz scene now uses exactly 1,000 staggered droplets and a 0.10 radius multiplier (diameter also one-tenth) relative to #57. Two instanced draws, lower tessellation at micro scale. Original static fallbacks present representative snapshots. Titan and contextual motion unchanged.

## 2,000-droplet refinement
Bundle SHA-256: 4e8e436a404e2825e734f364bb1e767cc0ddc30158eba33fc2c98dd4781c8d1b. Each Quartz scene now uses exactly 2,000 staggered droplets at radius multiplier 0.15 (1.5× diameter and radius relative to #58). The same two instanced draws, contact paths, pinned residue, and independent Titan scenes are retained. Static boards represent the denser population.
