# Vintage Photobooth

[Open the booth](https://vintage-photobooth.pages.dev/) on a phone or computer. The page uses the camera only after you select **Allow camera**. It does not request microphone access.

## Take a strip

1. Press **Start** and choose a layout. Choose **Classic strip** for four horizontal exposures or **Tall three** for three almost square portraits.
2. Select **Allow camera** and accept the browser prompt. Choose 3, 5 or 10 seconds per exposure. The sides of the preview are cropped to fit the selected layout. **Mirror** changes the camera image and the saved photo together.
3. Press the round red button once. Use **Cancel** to interrupt a sequence. At **Keep these?**, select an individual shot to retake it or press **Keep**.
4. Start with black and white film. Try **Sepia** with **Black film**, or choose **Frame → Denim & lace**. Add a sticker, drag it and pull its round handle to rotate and resize. The sliders offer another way to adjust it. Add up to 30 characters in **Caption**.
5. **Print** prepares the picture and adds it to **Your photo**. **Save** downloads the PNG. On iPhone, tap **Save** and choose **Save Image** in the native menu. If the browser cannot share files, press and hold the full picture or choose **Download PNG** in the alternate view. **Share** opens the device share menu where file sharing is supported. Other browsers offer the save option.
6. **Print sheet** prepares a PNG for your printer or photo lab. Select 4 × 6 inch paper, portrait orientation and fit the entire image. The button does not send a job to a printer.

| Layout        | Photos |   Saved PNG |   Sheet PNG |
| ------------- | -----: | ----------: | ----------: |
| Classic strip |      4 | 1200 × 3600 | 2400 × 3600 |
| Tall three    |      3 | 1200 × 3600 | 2400 × 3600 |
| Four square   |      4 | 1200 × 1800 | 1200 × 1800 |
| Six up        |      6 | 1200 × 1800 | 1200 × 1800 |

The tall sheets have two copies separated by a cut line. Grids use the full sheet.

The print screen keeps the edited preview in place while the full image loads. If the browser cannot create a full-size PNG, a message identifies the smaller copy. Save that copy first. Press **Back → Print** to try full size again. If both attempts fail, the editor keeps the photos and offers **Try again**.

## Install and use offline

- iPhone or iPad. Open in Safari. Tap **Share → Add to Home Screen → Add**.
- Android. Open in Chrome. Use **Install** when available or look in the browser menu for **Add to Home screen**.
- Computer. Open in Chrome or Edge. Use the install control in the address bar if available.
- Let the initial visit finish online before going offline. If the browser clears site data, open the site online again. Accept **Update** on the front of the booth to load a new version.

If you arrived via a chat app, copy the link and open it directly in Safari or Chrome. Check the browser's site permissions if camera access is blocked. Close other video apps if the camera is busy.

## Shared computers

Open **Settings** to enable **Booth mode**. It requests a screen wake lock where available. Select **Fullscreen** separately on supported devices. Press Space or Enter to start or shoot. Escape backs out or cancels a countdown. A warning appears after 50 idle seconds. Choose **I'm here** to stay. After 10 more seconds the booth clears the current session and returns to Start.

Photos are processed on this device. There are no accounts, analytics, uploads or photo servers. The browser keeps up to 30 recent prints in IndexedDB. New prints replace the oldest when full. People using the same browser profile can see these prints, including after an idle reset. Save important images separately and use **Your photo → Delete all** when leaving a shared machine. Clearing browser data can remove the gallery and offline assets. If storage is unavailable, use **Save** before leaving the print screen.

## Run locally

Install Node.js 24 with npm. In the folder containing package.json, open a terminal and enter these commands.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the localhost address shown by Vite on the same computer. For a phone use the public HTTPS link. The browser camera requires a secure context. To test the offline production version locally, run the following commands and open [the preview](http://127.0.0.1:4173/).

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

## Checks

Stop the preview with Ctrl+C before running browser tests. They start their own server.

```sh
npx playwright install chromium webkit
npm run check
npm run test:e2e
npm run test:webkit
```

The first check includes ESLint, strict TypeScript, Vitest, fonts and a production build. Chromium uses a simulated camera in desktop and phone viewports. WebKit uses a canvas stream. The Linux workflow runs both browser suites. See [testing notes](TESTING.md) for manual checks. Screenshots are written under `test-results/screens` by Playwright.

## Change the booth

- Edit `src/brand.ts` and `public/logo.svg` for name, colors and sign. Run `npm run icons` after changing the sign. The build also regenerates all icon sizes.
- Edit `src/copy.ts` for labels and `src/canvas/layouts.ts` for dimensions. The same renderer makes the preview and PNG. Filters always read from the original captures.
- The four locally generated textures in `public` can be replaced with seamless scans of navy velvet, denim, brushed steel or aged paper. Use the same file names. Sticker artwork lives in `public/stickers`. Fonts are bundled locally from Fontsource.
- React screens live in `src/screens`. The reducer lives in `src/state/session.ts`. The camera and audio use browser APIs. Vite and Workbox configuration lives in `vite.config.mjs`.
- See [deployment](DEPLOY.md) for publishing and rollback.
