---
cursor:
  subagentId: "bc-21adacb2-7f9a-5bde-a80c-db3a8768930e"
---

# Skills for the Expo calendar

Checked 11 December 2026 on [skills.sh](https://www.skills.sh). Nothing from that directory was installed. The app is the React Native on Expo calendar: a light and dark UI at the cal.com bar, day, week, and month on the phone, two home-screen widgets, and Google, iCloud, and Microsoft on one timeline.

The leaderboard on the site is mostly video, Azure, Lark, and Remotion. The shortlist below is from searching the directory for this app.

## Useful

- [expo-ui](https://www.skills.sh/expo/skills/expo-ui). Native controls, and the SwiftUI and Compose components the home-screen widgets are written in, on SDK 56 and later.
- [expo-native-ui](https://www.skills.sh/expo/skills/expo-native-ui). In-app structure and semantic colors for day, week, month, and the composer.
- [expo-design-system](https://www.skills.sh/expo/skills/expo-design-system). One light and dark token theme for those screens.
- [expo-data-fetching](https://www.skills.sh/expo/skills/expo-data-fetching). Offline behavior and request cancellation for the Google, Microsoft, and CalDAV client.

## Skipped

These three overlap an official Expo skill and have almost no installs. Counts are from skills.sh on 14 December 2026.

- [mobile-theming](https://www.skills.sh/tmhsdigital/mobile-app-developer-tools/mobile-theming). Overlaps expo-design-system, and it has 4 installs.
- [ui-taste](https://www.skills.sh/uizze/sh/ui-taste). Overlaps expo-native-ui, and it has 3 installs.
- [mobile-widgets](https://www.skills.sh/realhasanshoaib/mobile-skills/mobile-widgets). Overlaps expo-ui, and it has 8 installs.

Nothing on the site is an Expo day, week, and month grid.

- [booker](https://www.skills.sh/builderio/agent-native/booker) is a web booking flow (month, then a slot, then a form), not an Expo week or month.
- [expo-date-picker](https://www.skills.sh/nickthelegend/expo-ahmedbna-ui-skills/expo-date-picker) is a date picker, not the three views.

The Google, Microsoft 365, and CalDAV skills on the site are agent command-line tools, not the phone client.

- [google-calendar](https://www.skills.sh/zapier/connectors/google-calendar) (Zapier connectors) and [google-calendar](https://www.skills.sh/acedatacloud/skills/google-calendar) (acedatacloud) call the Calendar API with a token the agent already holds.
- [m365-calendar](https://www.skills.sh/probichaux/clawdskills/m365-calendar) is a Microsoft Graph CLI (`m365cal auth`).
- [caldav-sync](https://www.skills.sh/gzlicanyi/mail-skills/caldav-sync) and [CalDAV](https://www.skills.sh/clawic/skills/caldav) drive a local CalDAV tool (`vdirsyncer` and `khal` in the second). iCloud is in their server list. Neither one is the in-app sync engine.

Other near misses:

- [design-mobile-apps](https://www.skills.sh/designed-by-ai/skills/design-mobile-apps) generates Sleek HTML mockups through a paid API. It does not write the Expo screens.
- [expo-ui-swift-ui](https://www.skills.sh/expo/skills/expo-ui-swift-ui) and [expo-ui-jetpack-compose](https://www.skills.sh/expo/skills/expo-ui-jetpack-compose) are the widget component APIs, pinned to SDK 55. The current skill for that job is `expo-ui` above.

The rest of the leaderboard (video generation, Azure, Lark, Remotion, and the web-only taste skills) does not build this app.
