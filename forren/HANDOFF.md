# Portal 42 (OpenScreens fork): where we are, 2026-11-28

**Goal:** control the MacBook (broken screen) from iPhone and Apple Vision Pro, from anywhere, low delay, mirror or main display, a cursor that works. Open source, our own build, shipped through TestFlight.

## State
- **Fork:** itsforren/OpenScreens (upstream burakgon/OpenScreens, MIT). Branch `forren/iphone-vision-setup`. One code change: `SUPPORTS_XR_DESIGNED_FOR_IPHONE_IPAD = YES` so the iPad app installs on Vision Pro.
- **Signing:** `Config/Signing.xcconfig` (gitignored): team HP92ZNAWU9, bundle com.forren.openscreens.
- **App Store Connect:** app "Portal 42", id 6839408440, SKU screen-portal. Build 1.3.0 (5) is on TestFlight. The internal group is "Forren" (7ea7d8c5-06ba-4a63-b959-c826e666def8). It has access to all builds, and Vision Pro builds are on.
- **Mac host:** macOS Screen Sharing is on, for user FORREN only, port 5900. It is reached over Tailscale at 100.126.174.17 (forrens-macbook-pro-1.tailbd0084.ts.net).
- **First test (Forren, 2026-11-28):** installed and tried. His verdict: "needs a lot of work." The details of what broke are not written down yet.

## Adding the Mac in the app
Tap + (Add Computer). Address 100.126.174.17, port 5900, user FORREN plus the Mac password. Tailscale must be on, and Local Network must be allowed.

## Ship a new build
1. Bump `CURRENT_PROJECT_VERSION` in Config/Base.xcconfig. The last build was 5.
2. Archive: `xcodebuild archive -scheme "OpenScreens iOS" -configuration Release -archivePath <out>.xcarchive -allowProvisioningUpdates -authenticationKeyPath $ASC_KEY_PATH -authenticationKeyID $ASC_KEY_ID -authenticationKeyIssuerID $ASC_ISSUER_ID`
3. Export and upload: use `-exportArchive` with an ExportOptions.plist that sets method app-store-connect, destination upload, and teamID HP92ZNAWU9. Use the same key flags.
4. Poll the build until it is VALID: `zsh -lc 'node forren/ascq.mjs GET "/v1/builds?filter[app]=6839408440&sort=-uploadedDate&limit=1"'`

## App Store Connect API gotchas
- The API forbids POST /v1/apps, so the app record has to be made by hand.
- Creating a betaGroup with a betaTesters relationship silently adds nobody. Instead, POST /v1/betaTesters with the email and betaGroups, then POST /v1/betaTesterInvitations.

## Next
1. Get Forren's list of what is wrong. Possible areas: delay, picture quality, cursor, mirror vs main display, Vision Pro feel, keyboard.
2. Rename the app on the device from "OpenScreens" to "Portal 42" (PRODUCT_NAME / CFBundleDisplayName).
3. Security: the Mac firewall is off and Screen Sharing listens on every network. Limit it to Tailscale or turn the firewall on (this needs his admin password).
