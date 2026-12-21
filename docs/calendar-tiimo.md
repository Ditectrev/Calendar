# Tiimo as Daily Plan’s look

Checked 21 December 2026 on Tiimo’s site, FAQ, product pages, US App Store listing, Mac App Store listing, and Google Play listing. Daily Plan is the local phone calendar. This note records what Tiimo is, where it ships, which typeface the public pages actually show, how the focus timer works, and which other visible details are worth keeping for Daily Plan’s look. TickTick is named only as a platform-count reference. Google Calendar, Apple Calendar, Outlook, TimeTree, Calendars by Readdle, Business Calendar 2, Any.do, and Cozi are not design references here.

## What Tiimo is

Tiimo is a visual daily planner from Tiimo A/S in Frederiksberg, Denmark. The FAQ calls it a visual daily planner designed to support neurodivergent brains, and useful for anyone who wants structure, reminders, and flexibility. The same FAQ says it combines calendar planning, to-do lists, focus tools, gentle nudges, and AI planning.

The US App Store listing describes a color-coded daily overview with drag-and-drop tasks, a to-do list, a focus timer, Apple Calendar and Reminders sync, and widgets. The Google Play listing describes a visual daily planner, a focus timer, reminders, and Google Calendar integration. The homepage calls it a visual AI planner and says Tiimo won the iPhone App of the Year award at the 2025 App Store Awards.

## Platforms

These are the places the public pages actually name.

- **iPhone, iPad, and Apple Watch.** The US App Store listing is titled Tiimo: To-Do List Planner. It lists iPhone, iPad, and Apple Watch. Compatibility on that page: iOS 18.0 or later, iPadOS 18.0 or later, watchOS 10.0 or later.
- **Apple Vision.** The same App Store compatibility block lists Apple Vision, visionOS 2.0 or later. Tiimo’s FAQ device list does not name Vision.
- **Mac.** The FAQ lists Mac. The App Store listing is marked Designed for iPad, and its compatibility block says Mac requires macOS 15.0 or later and a Mac with an Apple M1 chip or later. That is the iPad app on Apple silicon, not a separate Mac app. The Mac App Store page for the same listing also says Designed for iPad.
- **Android.** The current Google Play listing is Tiimo: Daily To Do List, package `com.tiimo.androidappreactnative`, updated 14 December 2026, with 100K+ downloads. Tiimo’s 4 May 2026 relaunch post says the Android app was rebuilt from scratch. The older Play package `com.tiimoapp.androidapp` returned 404 on this check.
- **Web.** The FAQ says the web planner works in any browser. The homepage lists iOS, iPadOS, watchOS, Android, and Web. The FAQ says the free version is on the iOS and Android apps only, and that the web app needs an active trial or Pro subscription.

The FAQ device list is iOS, Apple Watch, iPad, Android, Mac, and Web. It does not list Windows, Linux, Wear OS, or a browser extension. No Windows app was found. A Wear OS listing was not found on the current Play page or the FAQ.

The 4 May 2026 Android relaunch post listed Google Calendar integration as coming next. The Play listing checked on 21 December 2026 names Google Calendar integration, so that May note is out of date. Tiimo’s widget help, checked the same day, still walks through iPhone, iPad, and Apple Watch only. The Play listing checked that day does not name widgets.

## The font

Tiimo’s own marketing site uses Recoleta.

On 21 December 2026 the stylesheet at `https://www.tiimoapp.com/` loaded these files from Tiimo’s Webflow CDN:

- `Recoleta Regular.otf`
- `Recoleta Medium.otf`
- `SF-Pro-Text-Regular.otf`
- `SF-Pro-Text-Semibold.otf`

The same CSS sets headings in `Recoleta Regular` and `Recoleta Medium`, with Georgia as the fallback, and sets much of the body and button text in `SF Pro Text Regular (New)` and `SF Pro Text - Semi Bold (New)`. The downloaded Recoleta files name themselves Recoleta Regular and Recoleta Medium. The copyright line in both files is `Copyright © 2018 by Jorge Cisterna. All rights reserved.`

Latinotype’s Recoleta page says Recoleta is a commercial typeface by Jorge Cisterna, published in 2018. It is a soft serif: rounded terminals, low stroke contrast, and 1970s display shapes drawn from Cooper and Windsor. Latinotype says it is not free for commercial use. An app licence is separate from a desktop or web licence. Daily Plan cannot ship those Recoleta files from Tiimo’s site.

The native iPhone and Android apps were not unpacked, so this check does not prove the in-app font files. The web planner at `webapp.tiimoapp.com` returned a Vercel security checkpoint, so its CSS was not read. App Store and Google Play screenshots do show a high-contrast serif on the day name, the task title on the focus screen, and the large marketing headlines. Those letterforms match Recoleta Regular more closely than Recoleta Medium. That is a screenshot comparison, not a file inspection.

The closest freely licensed font Daily Plan can ship is **Fraunces**, from Undercase Type, on Google Fonts, under the SIL Open Font License 1.1. Fraunces is a warm, low-contrast serif with a Soft axis. With weight around 400, Soft raised, and Wonk off, it sits in the same soft-serif range as Recoleta. It is not Recoleta. Recoleta’s W, y, and figures stay more even; Fraunces is a different drawing, and it includes italics that Recoleta does not. Daily Plan currently uses the platform system font. Shipping Recoleta would need a Latinotype app licence. Shipping Fraunces does not.

Tiimo’s customization help says the person can switch to a dyslexia-friendly font. That page does not name either the default font or the dyslexia-friendly font.

## The focus feature

The person starts one task and stays with a countdown.

On a scheduled task, Tiimo’s focus-timer help says the timer starts automatically when the task begins. The person opens the Focus tab to stay on that task, taps Pause for a break and Play to resume, taps +1 to add a minute or several, and can drag the timer to the end to check the task off if it finishes early. All-day tasks no longer appear in the Focus tab or the widget; they stay on Today.

On an Anytime or to-do task, the person taps the task, taps Start task, and the timer opens the Focus tab.

The Focus tab is one current task. App Store and Play screenshots show the task name in large serif type, the time range under it, a circular progress ring around a task icon, a large remaining-time figure, a +1 or +5 control, and a pause button. Subtasks sit under the ring as a short checklist. One iPhone screenshot shows a Lo-fi beats control on that screen. The May 2026 Android post listed focus tunes as coming next on Android; the Play screenshots checked on 21 December 2026 did not show that control.

The person can switch tasks from the Focus tab. Other timers keep running. The timer can also stay visible on a home-screen widget, a Lock Screen Live Activity, the Dynamic Island on iPhone, the web planner, a watch, or a tablet. On the web planner the timer sits in a corner and can be dragged.

Tiimo’s homepage says the free version includes planning tools, to-do lists, and the focus timer. A Tiimo post updated 18 March 2025 also lists the focus timer among free tools. The web planner, including its timer, needs Pro or a trial, because the whole web app is a Pro feature. Custom widgets are named on the homepage as a Pro unlock.

## Other details worth keeping for Daily Plan’s look

Only what the public pages and store screenshots show.

**Day layout.** Today is a vertical list, not an hour grid. The day name sits large at the top left. A short week strip sits under it, with the selected day marked. Tasks are grouped as Anytime, then Morning, Noon or Day, Afternoon, and Evening. Each row is a rounded card: a colored circle with an icon or emoji, the title, the time range or a duration, and a circle to mark it done. A finished row is struck through. Dark appearance on the Play screenshots keeps the same cards on a near-black ground.

**Color.** The marketing site CSS uses near-white `#fcfcfc`, near-black `#161212`, purple `#bcaaff`, light purple `#e2daff`, pink `#ffb2da`, orange `#ff7e49`, and a muted green `#7f9a7a`. Store screenshots show a pale lavender marketing ground, an off-white app ground, pastel task circles, and a purple progress ring and primary plus button. Tiimo’s customization help says the person can change theme colors and set Light, Dark, or system appearance. Those hex values are from the marketing site, not from an official in-app token list.

**Widgets and glance surfaces.** On iPhone and iPad, Tiimo’s widget help names Home Screen widgets such as To-do and Focus timer, Lock Screen widgets such as Daily overview and Focus timer, Live Activities, and Dynamic Island. Apple Watch widgets can show Today’s plan or the Focus timer. An App Store screenshot shows a Lock Screen Live Activity with the current task and remaining time, a Focus timer home-screen widget, a daily icon widget, and a To-do list widget. The homepage names custom widgets as a Pro unlock. Whether a basic widget is free is not stated on the pages checked.

**Type pairing on the marketing site.** Recoleta carries the large lines. SF Pro Text carries the smaller UI lines. The store screenshots use the same split: serif for the day name and the focus title, sans for times, section labels, and tab labels.

Daily Plan’s first phone release does not yet have a focus timer, a home-screen widget, or a shipped display serif. Those are look-and-feature notes from Tiimo, not a change in this version.

## TickTick, platform count only

TickTick is the reference for how many places one planner can ship. TickTick’s download page lists iOS and iPadOS, Android, Windows, macOS, Linux, a browser extension, and the web app. The US App Store listing for TickTick lists iPhone, iPad, and Apple Watch. The Google Play listing says TickTick syncs across Web, Android, Wear OS Watch, iOS, Mac, and PC. TickTick’s screens are not a design source for Daily Plan.

## Sources

Pages and files read on 21 December 2026.

1. Tiimo homepage. https://www.tiimoapp.com/
2. Tiimo homepage stylesheet. https://cdn.prod.website-files.com/64786b619e5c33d650d5499e/css/tiimo-7c4db1.webflow.shared.a7524ad16.min.css
3. Recoleta Regular, loaded by that stylesheet. https://cdn.prod.website-files.com/64786b619e5c33d650d5499e/64805e0448e07cea39d3a66b_Recoleta%20Regular.otf
4. Recoleta Medium, loaded by that stylesheet. https://cdn.prod.website-files.com/64786b619e5c33d650d5499e/64805e2111766565d95e0996_Recoleta%20Medium.otf
5. Tiimo FAQ. https://www.tiimoapp.com/faq
6. Tiimo, focus timer. https://www.tiimoapp.com/faq/focus-timer
7. Tiimo, widgets and Live Activities. https://www.tiimoapp.com/faq/widgets
8. Tiimo, customize and profiles. https://www.tiimoapp.com/faq/customize-and-add-profiles
9. Tiimo, tasks and to-dos. https://www.tiimoapp.com/faq/manage-tasks
10. Tiimo, Focus Timer product page. https://www.tiimoapp.com/product/focus
11. Tiimo, widgets product page. https://www.tiimoapp.com/product/widgets-live-activities
12. Tiimo, web planner product page. https://www.tiimoapp.com/product/webapp
13. Tiimo, Android relaunch, 4 May 2026. https://www.tiimoapp.com/resource-hub/tiimo-android-relaunch
14. Tiimo, freemium post, updated 18 March 2025. https://www.tiimoapp.com/resource-hub/why-tiimo-went-freemium
15. Tiimo, US App Store. https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328
16. Tiimo, Mac App Store view of the same listing. https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328?platform=mac
17. Tiimo: Daily To Do List, Google Play. https://play.google.com/store/apps/details?hl=en_US&id=com.tiimo.androidappreactnative
18. Latinotype, Recoleta. https://www.latinotype.com/typefaces/recoleta
19. Fraunces, Google Fonts. https://fonts.google.com/specimen/Fraunces
20. Fraunces OFL. https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/OFL.txt
21. TickTick download. https://ticktick.com/download
22. TickTick, US App Store. https://apps.apple.com/us/app/ticktick-to-do-list-calendar/id626144601
23. TickTick, Google Play. https://play.google.com/store/apps/details?hl=en_US&id=com.ticktick.task
