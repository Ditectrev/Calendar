# Daily Plan: Week Day Calendar

A phone calendar for iOS and Android, built with React Native and Expo. The first version keeps the day on the device. There is no account and no server.

The repository is [Ditectrev/Daily-Plan-Week-Day-Calendar](https://github.com/Ditectrev/Daily-Plan-Week-Day-Calendar).

## What this version does

- Light, dark, and system themes. System follows the phone.
- The month opens as a paper card: a coral header, the day in large type, the month name, and a labeled weather stub. Today’s list is not on that card.
- Two taps mark a range of days. The range fills, days under it fall away, and a row of task colors slides in. Picking a color sweeps it across those days from the left. Reset sends the color off to the right and deletes that span. The span is stored on the phone.
- Today is a separate screen. Its header grows open, a search field slides its placeholder aside, and a timeline lists the day. Tapping a row raises a frosted sheet with the time and the place.
- One sentence creates an event or a task. English dates and times parse. The guessed fields stay on the screen so they can be corrected before save.
- A microphone on that sentence fills the same box, in English, using the phone's speech recognizer. The heard words appear before save so they can be edited. On the web, the browser's speech recognition is used when the browser has it, and the microphone is hidden when it does not. The phone microphone needs a development build, not Expo Go.
- Save and discard are explicit. Closing the composer drops the draft. Nothing is stored under the title "New Event".
- Completing a task draws the circle away, scales in a check, and strikes the title. A repeating task then shows its next open day. An unfinished task from an earlier day stays on today until it is completed.
- The calendar is stored on the phone: SQLite on iOS and Android, `localStorage` on web.

## Not in this version

- **Weather** is a labeled stub on the month card (`Not connected`). It is not a forecast.
- **Appwrite email OTP** is omitted. Signing in would need an Appwrite project, and this app does not invent a backend. An account is not required.
- Google, iCloud, and Microsoft calendars are not connected. Widgets, a week grid, and notification delivery are not in this version. An alert lead parsed from a sentence is saved on the item and is not scheduled.

## Run

```bash
npm install
npm test
npm run typecheck
npm start
```

`npm start` opens Expo. `npm run web` runs the same app in a browser. `npm run ios` and `npm run android` need a simulator or a device. The microphone uses the phone speech recognizer, so it needs a development build rather than Expo Go.
