---
cursor:
  subagentId: "bc-21adacb2-7f9a-5bde-a80c-db3a8768930e"
---

# Mobile stack

Checked 11 December 2026 against the must-haves in [daily-plan-requirements.md](daily-plan-requirements.md). The plain comparison is the table below. NativeScript, Ionic, Flutter, Swift, and Kotlin do not replace React Native on Expo for Daily Plan.

**Pick: React Native, on Expo.** One TypeScript app ships the iPhone and Android views and the create/edit path in the same release. The same project also owns the two home-screen widgets, the Google / iCloud / Microsoft sync client, and the English and Portuguese sentence parser.

## The choices, in plain language

Read this table first. Later sections keep the technical detail and do not change the pick.

| Option | One codebase or two | Who writes the widgets | Custom design and animation | Why it does or does not replace Expo for Daily Plan |
| --- | --- | --- | --- | --- |
| React Native on Expo | One. The iPhone app and the Android app are the same project. | The same team, inside that project. The widgets are a simpler day list and a simpler month, not a copy of the screens, and the iPhone widget and the Android widget are laid out separately. | Yes for the screens. Day, week, month, and their motion are designed once in the app. The widgets are a smaller, separate design. | This is the pick. Both phones ship together, and the widget work stays in the same project. |
| NativeScript | One for the screens on both phones. | Not the app's screens. The iPhone widget is a Swift layout. The Android widget is an Android home-screen layout. | The screens stay in the one app. The widgets do not use that design. | It does not replace Expo. Daily Plan's widgets would leave the shared app, and Expo already keeps them in the project. |
| Ionic | One. Both phones show the same web screens. | Not the web screens. The widgets are written as normal phone widgets, or as a separate picture placed in a widget. | The screens and their motion stay in the web app. The widgets sit outside it. | It does not replace Expo, because the widgets are no longer part of the app's design. |
| Flutter | One. Flutter draws both phones itself, so the screens match. | Not Flutter. The iPhone widget is written in Swift. The Android widget is written in Android's own widget layout. | Yes for the screens, and that match is Flutter's strength. The widgets are outside that drawing. | It does not replace Expo. The two widgets would be built again, outside the app. |
| Swift | One, and it is iPhone only. | The same Swift app. The widgets can follow the app's look. | Yes, on iPhone. There is no Android app to share that design with. | It does not replace Expo. Daily Plan has to reach Android in the same first release. |
| Kotlin | One, and it is Android only. | The same Kotlin app. The Android widgets can follow the app's look. | Yes, on Android. There is no iPhone app to share that design with. | It does not replace Expo. Daily Plan has to reach iPhone in the same first release. |

## Why React Native

The constraint that decides it is the first release: both phones, the same day, week, and month, and the same composer. The requirements doc calls out a polished calendar that still is not on ordinary Android phones, and an Android path that already lost a created event. Swift + Kotlin builds that split into the schedule. Flutter and React Native both avoid it.

Flutter is the stronger painter for a dense week grid. It loses the widget constraint. The two v1 widgets are a list of today's events and a month of colored marks. Those layouts fit Expo's widget components (rows, columns, text, and backgrounds on Android; SwiftUI on iOS). Flutter would implement the same two widgets again in SwiftUI and in Android layouts. Native would implement them in the platform APIs, and would also implement the whole app twice.

The sync client and the sentence parser then sit in the same language as the screens. One pending-write state, one zone model, and one parser ship to both stores. Google and Microsoft are ordinary OAuth and REST from that client. iCloud is CalDAV on both phones, which is what a shared write path requires.

## Where it is weak

**Widgets are a second UI, with two layouts.** A `'widget'` component cannot render the app's day or month view, and it cannot fetch calendars. iOS code uses `@expo/ui/swift-ui`. Android code uses a fixed Compose subset (`Column`, `Row`, `Box`, `Text`, `LazyColumn`, background, corner radius); anything else draws the text "View not found." The timeline widget and the month widget are each written twice, once per component set, from one shared snapshot. iOS can schedule future timeline entries. Android cannot: `updateTimeline` is iOS-only, and the app calls `updateSnapshot` when a sync finishes or the day rolls. That refresh depends on background work. Until it runs, the Android widget shows the last snapshot.

**The language default will corrupt time zones if it is used as the event.** A JavaScript `Date` stores an instant. Changing the zone on an instant moves the clock, which is the Miami and Seattle bug in the requirements. Start and end need a civil time and a zone id each. Recurrence and alerts expand in the event's zone. Hermes does not make `Temporal` the default, so the civil-time type is an explicit dependency.

**iCloud sign-in stays a CalDAV credential on both phones.** Google and Microsoft have normal OAuth. iCloud, for a third-party app that owns the write, is CalDAV, typically with an app-specific password. React Native does not remove that. Using EventKit on iPhone only would make sign-in smoother there and would give Android a different write path, different recurrence behavior, and a different error when a save fails.

**The in-app week and month are custom grids.** Flutter's renderer would give pixel-level parity and cheap clipping of month titles. React Native needs a virtualized grid so a full week of events stays smooth. That cost is one grid, shared by both phones.

**Alerts are still a native schedule underneath the TypeScript app.** Per-calendar on, silent, or off, a custom lead time, dismiss of one occurrence, and a snooze longer than two hours are local notifications the app owns. Opening the app must not clear them, so a React effect on launch cannot be the owner. iOS keeps a small queue of pending local notifications, and the scheduler has to refill it. That limit is the operating system.

## NativeScript

NativeScript should not replace Expo. It can ship one TypeScript interface to iPhone and Android in the same release, so the shared views and the create/edit path are available. The widgets are a step back. From NativeScript 8.9 (27 February 2025), `ns widget ios` generates a WidgetKit extension whose home-screen layout is a Swift file. The 9.x line through 9.0.5 (6 March 2026) still has no Android version of that command. Android widgets follow NativeScript's own sample: a RemoteViews XML layout, an `AppWidgetProvider`, and a manifest receiver. The provider can be a TypeScript subclass. The layout cannot be the app's day or month screen. Expo writes both widget layouts in the project.

Google, iCloud, and Microsoft stay HTTP and CalDAV from shared TypeScript either way. NativeScript can call EventKit from TypeScript on iPhone. That call has no Android counterpart, and it hides the sync state this app has to show, so it does not improve the shared write path.

## Ionic

Ionic should not replace Expo. With Capacitor, one web UI ships to both phones in the same release, so the day, week, month, and composer can match. Google Calendar, Microsoft Graph, and iCloud CalDAV are HTTP from that page. `ical.js` runs in the WebView. That is the same client the Expo app uses, not a better one.

The widgets do not run in that WebView. Home-screen widgets are a WidgetKit process on iOS and a Glance or `AppWidgetProvider` process on Android. The Ionic app can write a snapshot and ask the system to reload. `capacitor-widget-bridge` does that handoff, and the widget layout stays Swift and Android layout code you add yourself. A third-party plugin can also draw an SVG template inside a native widget extension. That template is a separate layout from the Ionic screens, and a list of event titles plus a month of colored marks is a text layout, which Expo already writes in the app project.

## How active the code is

Read from the public GitHub repository API on 11 December 2026, in the evening Europe/Amsterdam. Stars are `stargazers_count`. Last push is `pushed_at`, converted here from UTC to Europe/Amsterdam (UTC+1). Commit counts are the default-branch commits API since 11 November 2026, 00:00 UTC. That API returns at most 100 commits per page. A row marked 100+ filled the page, and the date span is the oldest and newest commit on that page, so there are more commits before the start of the span. No download counts are listed. None of these pages published one.

| Stack | Repository | Stars | Last push | Commits since 11 Nov 2026 | Latest published release |
| --- | --- | --- | --- | --- | --- |
| Flutter | [flutter/flutter](https://github.com/flutter/flutter) | 181,641 | 11 Dec 2026, 18:49 | 100+ (9–11 Dec) | Stable 3.50, live on the docs site on 11 Nov 2026. GitHub Releases for this repo are not the stable channel. |
| React Native | [react/react-native](https://github.com/react/react-native) | 127,099 | 11 Dec 2026, 18:38 | 100+ (6–11 Dec) | [0.89.0](https://github.com/react/react-native/releases/tag/v0.89.0), 9 Dec 2026, 18:27 |
| Swift | [swiftlang/swift](https://github.com/swiftlang/swift) | 70,688 | 11 Dec 2026, 18:50 | 100+ (9–11 Dec) | [6.4.3](https://github.com/swiftlang/swift/releases/tag/swift-6.4.3-RELEASE), 20 Nov 2026, 20:07 |
| Expo | [expo/expo](https://github.com/expo/expo) | 54,112 | 11 Dec 2026, 18:53 | 100+ (10–11 Dec) | Package tags, not one SDK tag. Newest page published 9 Dec 2026, 23:32, including an "SDK 59 branch cut" note. |
| Kotlin | [JetBrains/kotlin](https://github.com/JetBrains/kotlin) | 53,792 | 11 Dec 2026, 18:51 | 100+ (10–11 Dec) | [2.5.0](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0), 2 Dec 2026, 12:33 |
| Ionic | [ionic-team/ionic-framework](https://github.com/ionic-team/ionic-framework) | 52,794 | 11 Dec 2026, 18:23 | 100+ (12 Nov–11 Dec) | [9.1.0](https://github.com/ionic-team/ionic-framework/releases/tag/v9.1.0), 9 Dec 2026, 20:27 |
| NativeScript | [NativeScript/NativeScript](https://github.com/NativeScript/NativeScript) | 25,716 | 11 Dec 2026, 09:06 | 96 (12 Nov–10 Dec) | Prerelease `@nativescript/vite@8.4.0-next.2` on 8 Dec 2026, 02:03. Newest non-prerelease on the first page is `@nativescript/webpack@5.0.43` on 2 Dec 2026, 21:23. Core 9.1.4 was 13 Nov 2026, 01:09. |
| Capacitor | [ionic-team/capacitor](https://github.com/ionic-team/capacitor) | 17,268 | 11 Dec 2026, 18:46 | 47 (11 Nov–11 Dec) | [9.2.0](https://github.com/ionic-team/capacitor/releases/tag/9.2.0), 11 Dec 2026, 18:16 |

Every repository was pushed on 11 December 2026. Flutter, React Native, Swift, Expo, and Kotlin each landed at least 100 default-branch commits in a few days of that month. Ionic's page also filled at 100, spread back to 12 November. NativeScript's 96 commits and Capacitor's 47 are the whole window. That pace does not change the pick. The widgets and the shared create path still decide it.

## Sources

1. Proposed v1 must-haves in [daily-plan-requirements.md](daily-plan-requirements.md), in particular items 1, 3, 5, 8, 10, and 11.
2. Expo, "iOS widgets and Live Activities are stable in Expo SDK 56," 18 June 2026. https://expo.dev/blog/ios-widgets-and-live-activities-in-expo
3. Expo SDK 59, Expo Widgets. https://docs.expo.dev/versions/v59.0.0/sdk/widgets/
4. Google, "Adding a Home Screen widget to your Flutter App," codelab updated 13 November 2026. https://codelabs.developers.google.com/flutter-home-screen-widgets
5. wanasit/chrono, English by default, partial Portuguese. https://github.com/wanasit/chrono/
6. `ical.js`, the iCalendar library used by Thunderbird. https://github.com/kewisch/ical.js
7. Dart `caldav` 1.5.0, published 9 January 2026. https://pub.dev/packages/caldav
8. Dart `firstfloor_calendar`. https://pub.dev/packages/firstfloor_calendar
9. NativeScript, iOS widgets (`ns widget ios` generates a Swift WidgetKit extension). https://docs.nativescript.org/guide/widgets-ios
10. NativeScript changelog: `ns widget ios` added in 8.9.0 (27 February 2025); later widget fixes are iOS-only, through 9.0.5 (6 March 2026). https://github.com/NativeScript/NativeScript/blob/main/CHANGELOG.md
11. NativeScript, sample Android widget (XML layout, `AppWidgetProvider`, manifest). https://github.com/NativeScript/sample-Android-Widgets
12. HybridMob, "Home screen widgets and iOS Live Activities for Ionic apps." The widget does not run in the WebView. https://hybridmob.com/tutorials/ionic-widgets-live-activities-capacitor
13. `capacitor-widget-bridge` for Capacitor 9. Shared storage and a timeline reload. The WidgetKit extension and the Android `AppWidgetProvider` are still yours to create. https://github.com/kisimediaDE/capacitor-widget-bridge/
14. `@capgo/capacitor-widget-kit`. SVG template widgets or a full native Swift/Kotlin widget, still outside the Ionic UI. https://github.com/Cap-go/capacitor-widget-kit
15. GitHub repository, commits, and releases APIs for the eight repositories in the activity table, read 11 December 2026. Commit window starts 11 November 2026, 00:00 UTC. Flutter's GitHub Releases list is not used as the stable version.
16. Flutter docs, "What's new," entry "11 November 2026: Release 3.50." https://docs.flutter.dev/release/whats-new and the stable list at https://docs.flutter.dev/release/release-notes
