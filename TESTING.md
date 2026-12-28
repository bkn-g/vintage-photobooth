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

## 3. Film filters and PNG export

npm run check passed with 16 unit tests and a production build. npm run test:e2e passed with 14 Chromium tests. No browser console errors. Windows blocks local WebKit. See the Linux workflow for WebKit. Real devices still need testing.

1. iPhone Safari. Choose Classic strip, Keep, Sepia and Print. Check the four crops match the preview.
2. Android Chrome. Try Six up, Faded and Save. Expect a 1200 × 1800 PNG.
3. Computer. Switch between each filter and Original. The original color should return unchanged. Save either strip and check for 1200 × 3600 pixels.

## 4. Nine frames and the sticker editor

npm run check passed with 16 unit tests and a production build. npm run test:e2e passed with 16 Chromium tests. No browser console errors. Windows blocks local WebKit. See the Linux workflow for WebKit. Real devices still need testing.

1. iPhone Safari. Pick Denim & lace. Add a heart and drag it on the print. Expect the decoration to follow your finger.
2. Android Chrome. Move the round handle to turn and resize the sticker, then tap Undo. Check the earlier shape returns.
3. Computer. Try the frames, enter a caption, toggle Date and Print. The saved file should match the preview.

## 5. Private local gallery and print sheets

npm run check passed with 16 unit tests and a production build. npm run test:e2e passed with 18 Chromium tests. No browser console errors. Windows blocks local WebKit. See the Linux workflow for WebKit. Real devices still need testing.

1. iPhone Safari. Tap Save and choose Save Image when offered. Otherwise hold the large image or use Download PNG. Check the saved file.
2. Android Chrome. Tap Share, cancel and return to Your photo. The last picture should still open.
3. Computer. Download Print sheet. Verify two copies and a thin cut line on strips. Delete a test image and refresh. It should stay deleted.

## 6. Installable booth with offline assets and updates

npm run check passed with 16 unit tests and a production build. npm run test:e2e passed with 24 Chromium tests. No browser console errors. Windows blocks local WebKit. See the Linux workflow for WebKit. Real devices still need testing.

1. iPhone Safari. On Start, use Share and Add to Home Screen. Open the icon. The installation hint should disappear.
2. Android Chrome. Use Install when offered. After one complete online visit turn off the network, reopen and make a strip.
3. Computer. Leave a tab open across a deployment, revisit the booth and look for Update on Start. The prompt should stay out of the camera and editor.

## 7. Booth mode, motion, keyboard access and gallery previews

npm run check passed with 16 unit tests and a production build. npm run test:e2e passed with 32 Chromium tests. No browser console errors. Windows blocks local WebKit. See the Linux workflow for WebKit. Real devices still need testing.

1. iPhone Safari. Enable Settings → Booth mode. Open Start, leave the layout board untouched and tap I'm here on the warning. Repeat without tapping and check the front returns after one minute.
2. Android Chrome. Take a strip with sound on. Expect countdown tones, a shutter click and a stepped paper feed. Turn off Sound and check that the next run is quiet.
3. Computer. Start with Enter, press Escape to go back, then shoot with Space. Test Fullscreen if offered. Enable reduced motion in the OS and check that the curtain and paper animations stop.

The Windows build passed an extra offline save and reload test with simulated video, using the normal animation timings. The first Phase 6 Linux WebKit job could not reopen a saved strip. Phase 7 stores the original PNG bytes separately from small previews and waits for queued writes. The regression coverage includes re-downloading the full image, evicting the oldest of 31 prints and deleting the entire gallery. See [copy inventory](COPY.md) for added wording and [Actions](https://github.com/bkn-g/vintage-photobooth/actions) for the Linux results.

## Camera layout and iPhone print update

The layout board no longer lists prices. The gallery and result use Your photo. The shutter is below the centered viewfinder in both orientations. The small top-right countdown leaves the middle clear. The result reuses the editor canvas while the PNG loads. If a full-size export fails, the booth offers a labeled smaller copy. Failed attempts keep the edits for a retry.

Local checks passed with 16 unit tests and 40 Chromium cases. The tests include a compact landscape window, iPhone-style file sharing, direct download, delayed image rendering, a rejected large PNG and recovery after two failed encodes. The previous build also updated successfully through the front panel and reopened offline in Chromium. Native iOS share UI and real cameras require physical device testing.

1. iPhone Safari. Scan the same QR code, use Update on the front panel if present and check Your photo. Take a new set, tap Print and check that the edited picture stays visible. Tap Save and select Save Image in the system menu. Check Photos.
2. Android Chrome. Turn the phone sideways, take a sequence and check that the small countdown stays in the top right. The live preview should keep its size.
3. Computer. Resize the window to a short landscape shape. Confirm that the shutter stays under the middle of the camera and the saved image excludes the timer.
