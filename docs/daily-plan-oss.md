---
cursor:
  subagentId: "bc-8f6e8c7f-7675-5ad1-ac32-95551bfcde94"
---

# Open source a React Native calendar can rely on

Checked 11 December 2026 against the must-haves in [daily-plan-requirements.md](daily-plan-requirements.md) and the Expo pick in [daily-plan-stack.md](daily-plan-stack.md). The search was GitHub repository search, repository metadata, and the README or package files named below. Star counts are GitHub `stargazers_count` from that lookup. A "last push" is the repository `pushed_at`, converted to Europe/Amsterdam, unless the row says the date is a commit on one path. Nothing below is a download count or a claim that the library was installed in this app.

The app wants one TypeScript client on iPhone and Android: day, week, and month with event titles, two home-screen widgets, Google plus iCloud CalDAV plus Microsoft, and one sentence in English and Portuguese. The libraries below cover those pieces. A full calendar app is the wrong dependency, and none of the maintained ones found here are an Expo app that already does all of this.

## Short list

| Job | Library | License | Last public update (Europe/Amsterdam) | Expo |
| --- | --- | --- | --- | --- |
| Day, week, and month, with titles | [afonsojramos/super-calendar](https://github.com/afonsojramos/super-calendar) | MIT | 5 December 2026, 19:12 | Yes, with a dev build. The example says Reanimated worklets are absent from Expo Go. |
| Same views, smaller dependency set | [acro5piano/react-native-big-calendar](https://github.com/acro5piano/react-native-big-calendar) | MIT | 10 November 2026, 09:41 | The published `package.json` depends on `calendarize` and `dayjs` only. No native module of its own. |
| Home-screen widgets, both phones | [`expo-widgets`](https://github.com/expo/expo/tree/main/packages/expo-widgets) in [expo/expo](https://github.com/expo/expo) | MIT | 10 December 2026, 12:51, last commit on `packages/expo-widgets` | It is an Expo module. Package version on the default branch is 59.0.0. |
| iCloud CalDAV | [natelindev/tsdav](https://github.com/natelindev/tsdav) | MIT | 29 November 2026, 16:49 | Fetch client. The README lists browsers, Node 18+, Bun, Deno, and Cloudflare Workers. It does not mention React Native. |
| iCalendar parse and recurrence | [kewisch/ical.js](https://github.com/kewisch/ical.js) | MPL-2.0 | 8 December 2026, 11:41 | No dependencies. The README shows a browser import and a Node install. |
| Google and Microsoft sign-in | [`expo-auth-session`](https://github.com/expo/expo/tree/main/packages/expo-auth-session) in expo/expo | MIT | Package version 59.0.0 on the default branch. A separate last-commit date for this package was not recorded. | Expo module. Named providers in the package exports are Google and Facebook. |
| Microsoft calendar HTTP | [microsoftgraph/msgraph-sdk-javascript](https://github.com/microsoftgraph/msgraph-sdk-javascript) | MIT | 9 December 2026, 10:14 | Browser build exists. `engines` says Node `>=22`, and there is no `react-native` entry. See below. |
| One sentence, English and Portuguese | [wanasit/chrono](https://github.com/wanasit/chrono) | MIT | 3 November 2026, 05:10 | TypeScript, no native code. Portuguese is a locale folder, and the casual dates it matches are listed below. |
| Zone on the event | [moment/luxon](https://github.com/moment/luxon) | MIT | 9 August 2026, 14:44 | Pure JavaScript. |
| RFC 5545 repeat expansion beside ical.js | [jkbrzt/rrule](https://github.com/jkbrzt/rrule) | 3-clause BSD in `LICENCE`. GitHub's license field is `NOASSERTION`. | 23 November 2026, 21:40 | JavaScript. No native module. |

Google Calendar itself is HTTPS after that sign-in. The official Node client is the wrong package for this runtime, and that is spelled out under accounts.

## Day, week, and month

**[super-calendar](https://github.com/afonsojramos/super-calendar)** (212 stars). MIT. Last push 5 December 2026, 19:12. TypeScript. The README's mode list is month, multi-week, week, day, 3-day, custom, year, and schedule. A single-day event is a chip in the month cell, a multi-day event is a bar, and overflow becomes a `+N more` label. Week and day are a time grid with an all-day lane. `renderEvent` receives the title. The package for the phones is `@super-calendar/native`. Peers named in the README are Reanimated, Gesture Handler, `@legendapp/list`, and date-fns. The Expo example in the repo says a custom dev build is required because Reanimated worklets are absent from Expo Go. `eventsInTimeZone` is documented as display-only: the returned dates carry the zone's wall clock for drawing, and the source events stay the ones you save. `expandRecurringEvents` covers daily, weekly, monthly, and yearly, plus interval, count, until, and weekdays. That is the v1 repeat list. A rule such as "the last Friday of the month" is outside that helper, and ical.js is the parser for a rule that arrives in an invite.

**[react-native-big-calendar](https://github.com/acro5piano/react-native-big-calendar)** (587 stars). MIT. Last push 10 November 2026, 09:41. The README describes a Google Calendar / Outlook style component. `mode` in the props table is `'month' | 'week' | '3days' | 'day' | 'schedule' | 'custom'`. Month cells take events, `maxVisibleEventCount` defaults to 3, and the overflow string defaults to `{moreCount} More`. Published dependencies are `calendarize` and `dayjs`. Peers are `react` and `react-native`. super-calendar's own comparison, which is that project's claim, says this library renders every date rather than virtualizing, and that drag-to-move is declined upstream. It is the lighter grid when the gesture peers are more than the first screen needs. The README read here does not say "Expo" in so many words. The dependency list is what makes it a JavaScript component an Expo app can import.

**[wix/react-native-calendars](https://github.com/wix/react-native-calendars)** (10,329 stars). MIT. Last push 6 December 2026, 09:18. The README says it is pure JavaScript, compatible with Expo without ejecting, and shows `Calendar`, `CalendarList`, and `Agenda`. Marking is dots, periods, and custom day content. Agenda is a list of titles under a month. The stock month in that README is a marked month, which is the grey-dot gap the requirements call out. Custom day rendering can draw a title, and that drawing is app code. Use this for a marked month and an agenda list. The titled week grid is the two libraries above.

**[howljs/react-native-calendar-kit](https://github.com/howljs/react-native-calendar-kit)** (661 stars). MIT. Last push 10 October 2025, 07:53. The README's view list is day, 3-day, and week, plus all-day events, resources, drag, pinch zoom, and time zones. It documents `npx expo install` for Gesture Handler, Reanimated, and optional `expo-haptics`. A month of titled cells is absent from that feature list. The last push is fourteen months before this note, and the repository is not archived.

**[MarceloPrado/flash-calendar](https://github.com/MarceloPrado/flash-calendar)** (1,501 stars). MIT, stated in the README and on the GitHub license field. Last push 5 March 2026, 00:46. The README badge says it runs with Expo. super-calendar's README calls it a headless date picker with no event model. It is the picker, when a picker is all a screen needs.

**[hoangnm/react-native-week-view](https://github.com/hoangnm/react-native-week-view)** (331 stars). MIT. Last push 21 November 2024, 06:38. Week view only, and the code push is two years before this note. The repository `updated_at` is later, which is metadata, not a code push.

**[Jaganath-MSJ/CalendarSimple-Native](https://github.com/Jaganath-MSJ/CalendarSimple-Native)** (1 star). MIT. Last push 9 December 2026, 22:28. The description says month, week, day, and schedule, pure TypeScript, Expo Go. One star and a first push in October 2026 is too thin to take as a dependency.

## Widgets

**`expo-widgets`** is the match for the two widgets. It lives at `packages/expo-widgets` in [expo/expo](https://github.com/expo/expo) (the monorepo has 54,110 stars and was pushed 11 December 2026, 10:31; that push is the monorepo, so the widget date below is the path commit). The `package.json` on the default branch says version 59.0.0 and license MIT. The latest commit that touches `packages/expo-widgets` is 10 December 2026, 12:51, and that commit is an iOS Live Activity change (`[widgets][ios] Add Live Activity props...`, `f9255d44`). It is evidence the package is moving. It is not evidence the Android widget renderer changed that day. The stack note already records what the widget runtime can draw: SwiftUI on iOS, a fixed Compose subset on Android, no React Native `View`, and a snapshot the app pushes. That is the widget implementation, and this package is where it lives.

**[sAleksovski/react-native-android-widget](https://github.com/sAleksovski/react-native-android-widget)** (899 stars). MIT. Last push 4 December 2026, 22:37. The description is "Build Android Widgets with React Native." The language on the repository is Java. It is Android only, and it draws widgets with React Native components. The Expo widget runtime refuses that. It is a maintained Android library for an app that is willing to leave Expo's widget model.

**[bndkt/react-native-widget-extension](https://github.com/bndkt/react-native-widget-extension)** (564 stars). The GitHub license field is empty and there is no `LICENSE` file in the root. `package.json` says `"license": "MIT"`, version 0.3.0, and describes an Expo config plugin for widgets and live activities. The published `files` list is `ios` plus the plugin. Last push 25 May 2026, 21:45. It depends on `@expo/config-plugins` `~56.0.0`. One phone, and an older config-plugins line than the SDK 59 packages read above.

## Google, iCloud, Microsoft

**Sign-in.** [`expo-auth-session`](https://github.com/expo/expo/tree/main/packages/expo-auth-session) version 59.0.0, MIT, description "Expo module for browser-based authentication." The package exports name Google and Facebook providers. A Microsoft authorize URL is the same browser session with a request the app configures. This note did not find a Microsoft provider file in that exports map.

**Google Calendar.** After the token, the calendar API is HTTPS. [googleapis/google-api-nodejs-client](https://github.com/googleapis/google-api-nodejs-client) (12,308 stars, Apache-2.0, last push 10 December 2026, 17:22) describes itself as "Google's officially supported Node.js client library." That is the wrong runtime for the phone app. Leave it on a server, if a server exists. The phone calls the Calendar REST API with `fetch`.

**iCloud.** [natelindev/tsdav](https://github.com/natelindev/tsdav) (364 stars). MIT. Last push 29 November 2026, 16:49. CalDAV, CardDAV, and WebDAV, with Basic, OAuth, and Bearer helpers. The README's Apple sample is CardDAV against `contacts.icloud.com` with an Apple ID and an app-specific password. The README's CalDAV sample is Google. The same client is what you point at Apple's CalDAV endpoint. This note did not find an iCloud calendar URL in the README that was read. [nextcloud-libraries/cdav-library](https://github.com/nextcloud-libraries/cdav-library) (75 stars, AGPL-3.0, last push 3 December 2026, 20:19) is a maintained JavaScript CalDAV client. AGPL-3.0 is a poor license for this app's client. [KlautNet/ts-caldav](https://github.com/KlautNet/ts-caldav) (30 stars, MIT, last push 28 November 2026, 17:18) describes itself as a CalDAV client for Node.js.

**iCalendar.** [kewisch/ical.js](https://github.com/kewisch/ical.js) (1,190 stars). MPL-2.0. Last push 8 December 2026, 11:41. It parses RFC 5545 and expands recurrence. The README says the stock build registers no time zones, and timezone conversion needs `ical.timezones.js` or the `TZID` data inside the file. MPL-2.0 shares changes to the library's own files. The app around it stays under the app's license. [peterbraden/ical.js](https://github.com/peterbraden/ical.js) (315 stars, Apache-2.0) last pushed 10 January 2023, 00:14. The active parser is kewisch's.

**Microsoft.** [microsoftgraph/msgraph-sdk-javascript](https://github.com/microsoftgraph/msgraph-sdk-javascript) (835 stars). MIT. Last push 9 December 2026, 10:14. `package.json` on the default branch is `@microsoft/microsoft-graph-client` 3.1.0. It has a `browser` entry that points at `lib/es/src/browser/index.js`, optional peers `@azure/msal-browser` and `@azure/identity`, and `"engines": { "node": ">=22.0.0" }`. There is no `react-native` field. Metro will not automatically treat this as an Expo module. The safe phone path is `expo-auth-session` for the token and `fetch` for `graph.microsoft.com`. Use the SDK only after the browser build is what the bundle actually loads. `@azure/msal-browser` is a browser auth library, and it is the wrong sign-in for Expo.

**The phone's own calendar database.** [`expo-calendar`](https://github.com/expo/expo/tree/main/packages/expo-calendar) version 59.0.0, MIT, description "Provides an API for interacting with the device's system calendars, events, reminders, and associated records." That is EventKit and the Android calendar provider. The stack note already says that path hides the sync state this app has to show. It can sit beside the app. It is not the write path for Google, iCloud, and Microsoft.

## One sentence

**[wanasit/chrono](https://github.com/wanasit/chrono)** (5,305 stars). MIT. Last push 3 November 2026, 05:10. TypeScript. Locales on `master` include `en` and `pt`. `src/locales/pt/index.ts` registers `PTWeekdayParser`, `PTTimeExpressionParser`, `PTMonthNameLittleEndianParser`, and, in the casual configuration, `PTCasualDateParser` and `PTCasualTimeParser`. The casual date pattern in `PTCasualDateParser.ts` is `agora|hoje|amanha|amanhã|ontem`. `parseDate` returns a JavaScript `Date`. Title, location, a repeat, and an alert are a grammar in front of this parser. The requirements ask for that grammar in both languages, and chrono's Portuguese folder is the date and time half.

## Time zones and repeats

**[moment/luxon](https://github.com/moment/luxon)** (16,461 stars). MIT. Last push 9 August 2026, 14:44. The README topics include time zones. A `DateTime` keeps a zone id with the wall time, which is the record the stack note asks for. A bare `Date` does not.

**[js-temporal/temporal-polyfill](https://github.com/js-temporal/temporal-polyfill)** (801 stars). ISC. Last push 22 September 2026, 21:28. The description is "Polyfill for Temporal (under construction)."

**[fullcalendar/temporal-polyfill](https://github.com/fullcalendar/temporal-polyfill)** (795 stars). Last push 29 November 2026, 18:42. GitHub's license field was empty and there is no root `LICENSE` file. The workspace `package.json` says `"license": "MIT"`. The description is "A lightweight polyfill for Temporal, successor to the JavaScript Date object." `Temporal.PlainDateTime` plus a zone id is the civil-time type the stack note says Hermes will not provide on its own.

**[date-fns/date-fns](https://github.com/date-fns/date-fns)** (36,655 stars). The README says "MIT © Sasha Koss." GitHub's license field on the repository was empty, and there is no `LICENSE` file at the root. Last push 26 October 2026, 05:11. The README says it runs in a browser and Node.js and that it uses native `Date` values. The opening line announces date-fns v4 with time zone support. super-calendar's install line asks for it, for labels and locales. The event's stored zone still belongs on a Luxon or Temporal value, because this library's own README centers on `Date`.

**[jkbrzt/rrule](https://github.com/jkbrzt/rrule)** (3,760 stars). Last push 23 November 2026, 21:40. The `LICENCE` file is the 3-clause BSD text (source notice, binary notice, no endorsement). GitHub reports the SPDX id as `NOASSERTION`. It expands iCalendar recurrence rules. ical.js already expands them and parses the rest of the component, so rrule is the library to add when the repeat logic should be separate from the parser. **[ggaabe/rrule-temporal](https://github.com/ggaabe/rrule-temporal)** (127 stars, MIT, last push 6 December 2026, 19:39) is the Temporal-shaped one, and it is younger and smaller.

## Cal.diy

**[calcom/cal.diy](https://github.com/calcom/cal.diy)** (50,745 stars). MIT. Last push 13 November 2026, 20:35. The repository description is "Scheduling infrastructure for absolutely everyone." The README calls it the community-driven, fully open-source scheduling platform, a fork of Cal.com with the enterprise code removed, and a self-hosted Next.js app (tRPC, Prisma, PostgreSQL, Docker). Google Calendar and Microsoft Graph appear as server OAuth apps, with redirect URLs under `/api/integrations/googlecalendar/callback` and `/api/integrations/office365calendar/callback`, so the booking site can read availability. The README's integration list has no iCloud or CalDAV entry, and the stack is a web server, not an Expo client: no React Native day, week, or month, and no home-screen widgets. This phone app does not take it as a dependency.

## What this search left out

Full calendar applications showed up in broader queries and were set aside. The useful maintained code is the libraries above. Native CalDAV stacks such as DAVx5 and `dav4jvm` are Kotlin or Java and do not run inside the Expo JavaScript client. Go and PHP CalDAV servers are the same kind of miss.

## Sources

1. GitHub repository metadata and the files cited above, read 11 December 2026. Star counts and `pushed_at` values are from that read.
2. [daily-plan-requirements.md](daily-plan-requirements.md), proposed v1 items 1, 3, 5, 8, and 10.
3. [daily-plan-stack.md](daily-plan-stack.md), the Expo pick and the widget, CalDAV, and chrono notes.
4. super-calendar README, including the Expo example note and the comparison with react-native-big-calendar and flash-calendar. https://github.com/afonsojramos/super-calendar
5. react-native-big-calendar README props table and `package.json` dependencies. https://github.com/acro5piano/react-native-big-calendar
6. wix/react-native-calendars README, Expo compatibility paragraph. https://github.com/wix/react-native-calendars
7. howljs/react-native-calendar-kit README, Expo install steps and view list. https://github.com/howljs/react-native-calendar-kit
8. tsdav README, runtimes and the Apple CardDAV sample. https://github.com/natelindev/tsdav
9. ical.js README, RFC 5545, time zones, MPL-2.0. https://github.com/kewisch/ical.js
10. expo/expo `packages/expo-widgets/package.json`, `packages/expo-auth-session/package.json`, `packages/expo-calendar/package.json`, and the latest commit on `packages/expo-widgets` (`f9255d44`, 10 December 2026, 12:51 Europe/Amsterdam). https://github.com/expo/expo
11. microsoft-graph-client `package.json` (`browser`, `engines`, license MIT). https://github.com/microsoftgraph/msgraph-sdk-javascript
12. google-api-nodejs-client repository description. https://github.com/googleapis/google-api-nodejs-client
13. chrono `src/locales/pt/index.ts` and `src/locales/pt/parsers/PTCasualDateParser.ts`. https://github.com/wanasit/chrono
14. rrule `LICENCE`. https://github.com/jkbrzt/rrule
15. date-fns README license line. https://github.com/date-fns/date-fns
16. Luxon repository metadata. https://github.com/moment/luxon
17. fullcalendar/temporal-polyfill workspace `package.json` license field. https://github.com/fullcalendar/temporal-polyfill
18. cal.diy README (scheduling platform, Next.js, Prisma, PostgreSQL) and repository metadata, read 11 December 2026. https://github.com/calcom/cal.diy
