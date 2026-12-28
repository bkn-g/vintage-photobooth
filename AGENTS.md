# Vintage Photobooth

- Use Node 24. Run npm ci, npx playwright install chromium webkit, then npm run dev.
- npm run check runs lint, strict type checking, Vitest and a production build. Follow with npm run test:e2e and npm run test:webkit. Windows Application Control may block the WebKit binaries. Run the Linux CI job too. Leave OS protections on.
- Brand in src/brand.ts and public/logo.svg, English copy in src/copy.ts, reducer in src/state, views in src/screens, rendering in src/canvas. Use CSS Modules, no backend or remote assets. Never send photos over the network.
- No any, @ts-ignore, skipped tests, disabled lint rules, --force, --legacy-peer-deps, unfinished controls or TODOs. Check official docs and commit the lockfile.
- Every phase requires green checks, zero browser console errors, inspected 390×844 and 1440×900 screenshots, fixes and a commit. Report limitations, real-device steps and expected results in Mongolian. The owner requested all seven phases without pauses. Document recurring mistakes here.
- Keep PNG export checks consistent across flows. Wait for the full-size encoder, assert that no export alert appeared and verify that Save is enabled. Exercise the gallery on WebKit with binary records and a separate preview.
