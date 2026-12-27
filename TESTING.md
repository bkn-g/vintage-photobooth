## 1. Enamel booth and price board

npm run check passed with 5 unit tests and a production build. npm run test:e2e passed with 2 Chromium tests. No browser console errors. WebKit is blocked by Windows Application Control. Real devices and the public deployment still need verification.

1. iPhone Safari. Open the HTTPS site and tap Start. All four formats should be legible.
2. Android Chrome. Turn the phone sideways. Each sample should keep its proportions.
3. Computer. Tab through the formats and press Back. Focus should be visible and the booth should return.
## 2. Camera and retakes

npm run check passed with 8 unit tests and a production build. npm run test:e2e passed with 6 Chromium tests. No browser console errors. Windows blocks local WebKit. See the Linux workflow for WebKit. Real devices still need testing.

1. iPhone Safari. Allow camera access and try Switch camera. The live view should switch without leaving a camera running after review.
2. Android Chrome. Choose 3 s and tap the shutter once. Four photos should appear. Tap Retake 2 to replace only that photo.
3. Computer. Select your webcam, then cancel during the countdown. No further photos should appear. Deny camera access and check the settings hint and Try again.

