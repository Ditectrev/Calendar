---
cursor:
  subagentId: "bc-21adacb2-7f9a-5bde-a80c-db3a8768930e"
---

# Mobile stack

Checked 11 December 2026 against the must-haves in [calendar-requirements.md](calendar-requirements.md). The comparison that produced the pick is React Native, Flutter, and native Swift + Kotlin. NativeScript and Ionic are answered below and do not replace the pick.

**Pick: React Native, on Expo.** One TypeScript app ships the iPhone and Android views and the create/edit path in the same release. The same project also owns the two home-screen widgets, the Google / iCloud / Microsoft sync client, and the English and Portuguese sentence parser.

## Against the constraints

| Constraint | React Native (Expo) | Flutter | Native (Swift + Kotlin) |
| --- | --- | --- | --- |
| iPhone and Android in the first release, with the same views and the same create/edit path | One component tree for day, week, month, agenda, and the composer. Both store builds come from that tree. | One Dart tree, and Flutter paints it itself, so the week grid and the composer match across phones with less per-platform layout code. | Two interfaces. The week grid, the month cells, and the composer (parsed fields, explicit save and discard, reminder and calendar on the first screen) are each built twice. |
| Two home-screen widgets on both phones: today's timeline, and a month that marks busy days in calendar colors | `expo-widgets` (stable for iOS in SDK 56 on 18 June 2026; Android and iOS in the SDK 59 docs) writes both widgets in TypeScript. iOS renders SwiftUI. Android renders a Jetpack Compose subset and is off until `enableAndroid` is set. The widget runs in an isolated runtime: no React Native `View`, no hooks, no network. The app pushes a snapshot of events. | A Flutter widget tree cannot draw a home-screen widget. Google's codelab, updated 13 November 2026, says the widget UI is SwiftUI on iOS and Android layouts in the native projects. Flutter's `home_widget` package shares data with those native layouts. | WidgetKit and Jetpack Glance are the platform APIs. A timeline list and a colored month are ordinary widget work, in the same languages as the two apps. |
| Google, iCloud, and Microsoft 365 on one timeline, including shared calendars, with a visible syncing state and pending local writes | One HTTP client. Google Calendar and Microsoft Graph are REST. iCloud is CalDAV plus iCalendar. `ical.js` (the Thunderbird library) parses iCalendar and expands recurrence with time zones. Pending writes live in that one client, on both phones. | One Dart client can do the same job. `caldav` on pub.dev (1.5.0, January 2026) covers CalDAV CRUD, and `firstfloor_calendar` parses RFC 5545. That stack is younger than `ical.js`, and the sync state machine is still code you write. | `ical4j` is the most complete iCalendar library, and it runs on the JVM. The Swift app needs a second parser, or a shared core added beside the two UIs. EventKit can see calendars the iPhone already has, and it has no Android counterpart. It also hides the sync state this app has to show, so it cannot be the write path. |
| One text field creates the event, in English and Portuguese | `chrono-node` parses casual dates. English is the default. Portuguese is a partial locale: hoje, amanhã, ontem, weekdays, and times. Title, location, a simple repeat, and one alert are a small grammar in front of that parser, and it runs on both phones. Apple Intelligence stays out of this path, because Android has to behave the same way. | The date grammar is app code. There is no maintained casual-date library with English and Portuguese coverage sitting on pub.dev the way `chrono-node` does. | `NSDataDetector` finds some dates on iOS and does not cover a Portuguese event sentence. Android needs its own parser. A shared parser is extra architecture on top of two apps. |
| Time zones on the event: the event's zone and the phone's zone, start zone and end zone may differ, and editing the zone keeps the clock time the user typed | The event record is a civil date and time plus an IANA zone id, stored separately for start and end. `ical.js` already carries `TZID`. That model lives in one module. JavaScript `Date` is an absolute instant, so it stays out of this record. | Dart `DateTime` is UTC or local and has no zone id. The same civil-time record works, and every call site has to remember the parallel zone field. | `java.time` on Android expresses a zoned civil time directly. Swift's `Date` is an absolute instant, so the iOS model needs the same civil-time discipline, written a second time. |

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

## Sources

1. Proposed v1 must-haves in [calendar-requirements.md](calendar-requirements.md), in particular items 1, 3, 5, 8, 10, and 11.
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
