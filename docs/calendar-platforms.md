# Daily Plan platforms

Written 18 December 2026, updated 19 December 2026. This note says where Daily Plan ships, how each place is distributed, what Expo covers, and what else the Expo codebase needs.

Expo builds apps for iPhone, iPad, Android, and the web. It does not build a Mac app, a Windows app, a browser extension, an Apple Watch app, or a Wear OS app.

## First release

### iPhone and Android

The iPhone app is distributed on the App Store. Expo builds that iOS app from this project and can upload the signed build to App Store Connect. The extra pieces are an Apple Developer account and the App Store listing in App Store Connect.

The Android app is distributed on Google Play. Expo builds that Android app from this project and can upload the signed app bundle to Google Play Console. The extra pieces are a Google Play developer account and the Play listing.

### Tablets

iPad uses the same App Store app. Expo already marks the iOS app as supporting tablets. Android tablets use the same Google Play app. Tablets do not get a separate project or a separate store listing. No extra technology is needed beyond those same Expo apps.

## Later

Later releases stay on the Expo project, except Apple Watch and Wear OS.

### Desktop web

The web app is distributed as a website. It is for desktop browsers only: Chrome, Firefox, Opera, Safari on Mac, and Edge on Windows. Expo builds the web export from this project. The extra piece is a web host that serves that export.

### Mac and Windows

The Mac app and the Windows app are distributed as a desktop shell. Expo does not build a Mac app or a Windows app. Expo does build the web export. The desktop shell is not chosen yet. Electron and Tauri are the two ways. Each opens the Expo web export in a Mac or Windows window.

### Browser extension

The browser extension is distributed for Chrome, Firefox, and Edge, through each browser's extension store. Expo builds the web export. Expo does not build a browser extension. The extra piece is an extension package for each of those three browsers.

### Apple Watch

Apple Watch comes later as a separate Swift app, not the Expo project. It is distributed with the iPhone app on the App Store. It shows a short today list. Changes still need the iPhone nearby. Expo covers the iPhone app. The extra technology is Swift and watchOS, plus the link from the watch to that iPhone app.

### Wear OS

Wear OS comes later as a separate watch app, not the Expo project. It is distributed with the Android app on Google Play. It shows a short today list. Changes still need the Android phone nearby. Expo covers the Android app. The extra technology is Kotlin and Wear OS, plus the link to that Android app.

## Not shipped

Linux: no separate Linux download. Someone on Linux opens the website.

Safari: no Safari extension. Someone on Safari on a Mac opens the same website. Chrome, Firefox, and Edge are the only browsers that get the toolbar button.

Gmail: Daily Plan does not add a button inside Gmail. A meeting already on a connected calendar would show up through the calendar connection, which is still later. A mail add-on is only for a plan that is still an email, and it is not in this plan.

Outlook: Daily Plan does not add a button inside Outlook. A meeting already on a connected calendar would show up through the calendar connection, which is still later. A mail add-on is only for a plan that is still an email, and it is not in this plan.
