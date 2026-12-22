# AI features for Daily Plan

Written 11 December 2026 from the product requirements for this phone calendar (the complaints, the gaps, and the proposed v1). The app is React Native on Expo. v1 is free. The store title is **Daily Plan: Week Day Calendar**.

The screen to match is Cal.com’s scheduling UI: a quiet month, a column of times, and event blocks that show when they start and end. A parse shows up as fields on the composer. It does not become a chat column, a booking server, a public booking page, or a Cal.com embed. The requirements already forbid that.

A hosted model is out of v1. The sentence has to work on both phones without a subscription. That price wall is why people name natural language and then do not switch. Bracketed numbers are the sources in the requirements note.

## v1

All three run on the phone, in the free app, on iPhone and Android together. None of them call a server to read a sentence. The parser is the on-device grammar the stack already picks (`chrono-node` plus a small grammar for title, location, a simple repeat, and one alert).

1. **One sentence fills the event.** The field sets title, date, start, end or duration, location, a simple repeat (daily, weekly, every weekday, monthly), and one alert. English and Portuguese both have to parse the date and time. The guessed fields stay on screen so a wrong one can be corrected before save. Closing the composer drops the draft. Ground: gap 7, creating an event is a form unless you pay; the February 2026 request for “Call dentist today at 2pm” on a calendar that syncs to Google, in Portuguese, and the reply that a repeat often still needs the event form [35]; Fantastical as the app that already turns a sentence into the event [22, 29]; Apple’s sentence-to-card step only with Apple Intelligence, which needs newer hardware [22, 37]. This is must-have 3, and must-have 13 says it ships free.

2. **A zone is set only when the sentence names one.** The clock time the person typed stays that clock time. Start zone and end zone may differ, so a flight can leave in one and land in another. If the sentence names no zone, the zone field is left alone. Ground: gap 6; a Miami departure shown in Pacific time, and an event that cannot start in one zone and end in another [4]; an Outlook zone edit that did not stick [17]; Fantastical taking a zone from the same sentence [29]. How the zone is stored is must-have 8.

3. **The same field can save a task.** A sentence with a date and no clock range, or one that uses a task word, saves a task on that day instead of an event. A task that is not done stays on today, in the agenda and in the widget, until it is completed or rescheduled. Ground: gap 8, tasks and events are a split brain; Reminders removed beside Tasks [8, 11]; unfinished tasks leaving the iPhone widget [13]; Proton’s most requested items included a to-do list, natural-language entry, and recurring tasks [36]. Staying on today until done is must-have 9. This is the same composer as item 1, not a second form.

## Later

4. **Richer repeats from the same sentence**, such as the last Friday of the month, plus bulk duplicate across a term. Ground: the later list; Proton’s request for that repeat rule [36]; mass duplicate called a critical gap for weekly meetings, lectures, and due dates [31]. v1 stops at the simple repeat in must-have 3. The rule belongs in the form. A model is not required to ship it.

5. **A confirmation or an invite, pasted in, becomes a draft.** The person still sees the fields and taps save. Ground: the later mail-to-event line, and only after create-from-text is solid [22]; an Outlook Accept in Apple Mail that did not create the event [3]; Google descriptions arriving as raw HTML [3], which the draft should show as text. This is not an inbox, and it is not in v1.

6. **A few open slots, copied as text.** After the day view is trustworthy, the app can list free times from calendars already on the phone so the person can paste them into a message. Ground: the later scheduling-links line; Fantastical Openings and Proposals [22, 29]; Snell’s caution that he is not “open for meetings” and that those features had crowded the core app [1]. A link someone else uses to book is that same later item. Hosting the page is out of scope. Daily Plan does not become a booking server.

7. **One line under the agenda titles.** New. Gap 2, and Snell, asked for a denser list and a glance, not a paragraph instead of titles [1, 12, 32]. If this is built, the line sits under the titles, uses only events already on the phone, and does not hide a title.

8. **A calendar chip the person taps.** New. Calendar sets are the control people asked to choose themselves [1, 6, 22, 25]. Guessing the calendar from the title and saving without a tap can put an event on the wrong shared calendar, which is the trust failure in the Outlook reports [16, 17]. Later, and only as a chip that is accepted. Never as an automatic write.

## Not a model

**Overlap is a mark on the week.** Two timed events you can already see that share a minute get a clash on the block, before save. Ground: meetings missing from the Outlook grid produced double bookings [16]; reviewers read coworkers’ calendars for overlap [7]. That is a comparison of start and end. It does not propose a new time or message anyone.

**Leave-now stays where the requirements put it.** Recompute from live travel time and speak up if the person has not left [3]. Apple already has Time to Leave [37, 38, 40]. That is maps and traffic.

**Out of both lists:** a chat assistant, a Copilot-style mail client, a subscription that unlocks the sentence, an upgrade nag on the free composer, a public booking page, and a Cal.com embed. One Outlook user switched for Copilot [18]. This app does not read mail in v1, and the store title stays Daily Plan: Week Day Calendar.
