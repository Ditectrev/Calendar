# Daily Plan

A phone calendar for iOS and Android, built with React Native and Expo. The first version keeps the day on the device. There is no account and no server.

## What this version does

- Light, dark, and system themes. System follows the phone.
- A month grid that shows event and task titles, clipped, with a mark when the day is busy.
- A today list. An unfinished task from an earlier day stays there until it is completed or moved.
- One sentence creates an event or a task. English and Portuguese dates and times both parse. The guessed fields stay on the screen so they can be corrected before save.
- Save and discard are explicit. Closing the composer drops the draft. Nothing is stored under the title "New Event".
- Completing a task draws a strike through the title. A repeating task then shows its next open day.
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

`npm start` opens Expo. `npm run web` runs the same app in a browser. `npm run ios` and `npm run android` need a simulator or a device with Expo Go.
