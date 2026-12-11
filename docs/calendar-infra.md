---
cursor:
  subagentId: "bc-06a61baf-2b1d-5891-b1ee-ae04d8f6c796"
---

# Infrastructure and costs

Checked 11 December 2026 against the v1 in [calendar-requirements.md](calendar-requirements.md), the Expo pick in [calendar-stack.md](calendar-stack.md), and the on-device sentence in [calendar-ai.md](calendar-ai.md). Prices are what the vendor page showed that day. They are list prices in US dollars unless the page names another currency. Checkout can add local tax; Apple’s membership page says the dollar amount is also offered in local currency where available, and it does not print a euro figure. Nothing below is a user count, a request forecast, or a revenue estimate.

v1 is a phone app. It reads and writes the Google, iCloud, and Microsoft calendars the person already has. The sentence parser runs on the phone. There is no booking server and no new calendar server. Email sign-in is a separate 6-digit code. That account holds the email and the session. It does not hold the calendar.

## The short picture

| Piece | Published price | What it pays for |
| --- | --- | --- |
| Apple Developer Program | 99 USD per membership year, or local currency where available | The App Store release, certificates, and TestFlight. Once per account, not once per app. |
| Google Play Console | 25 USD once | The Play Store account. Once per account, not once per app. |
| A domain the Google consent screen can verify | 11.81 USD per year for a `.com` on one registrar’s page | Home page and privacy policy on a domain you can prove you own. Another registrar is another number. |
| Google OAuth client, Calendar API on the Standard Tier | 0 | The phone signs in and calls Calendar. |
| Microsoft Entra app registration, Graph calendar | 0 | The phone signs in and calls the person’s calendar. |
| iCloud CalDAV | 0 to the developer | The person uses the iCloud account they already have. |
| On-device sentence parse | 0 | No model API. |
| Appwrite Auth, email OTP only | 0 on the Free plan | The email and the session. Events stay on Google, iCloud, and Microsoft. |

This note does not know whether an Apple membership, a Play Console account, or a domain already exists. An account that already exists is not charged again for this app. If none of the three exists yet, the published list prices add to **25 USD once** and **110.81 USD each year** before local tax. The yearly figure uses Porkbun’s `.com` price for the domain line. Appwrite’s Free plan, below, does not add a line to that sum.

A free app pays no store commission. The commission rates further down apply only if a paid tier is sold later. v1 ships free, so those rates have nothing to multiply. No revenue is estimated here.

## What v1 pays for

### Apple Developer Program

The [membership page](https://developer.apple.com/programs/whats-included/) lists the Apple Developer Program at **99 USD per membership year**, or in local currency where available. The same page includes the App Store, push notifications, and Xcode. Xcode Cloud’s included 25 compute hours a month are part of that membership; v1 does not depend on Xcode Cloud.

The fee is for the account that signs the iPhone build. A second app on the same account does not add a second fee. Eligible nonprofits, schools, and government entities can request a [fee waiver](https://developer.apple.com/help/account/membership/fee-waivers/). A commercial calendar app does not match that waiver as the page describes it.

### Google Play Console

[Get started with Play Console](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) lists a **25 USD one-time registration fee**. Personal and organization accounts both go through that step. A personal account has extra testing and device-verification requirements before the app can ship; an organization account is the type that matches a company. Identity verification can ask for a government ID and a card in the account holder’s name. Google says an invalid submission does not refund the fee. The fee is per developer account.

### A domain, because the consent screen and both stores ask for a public page

Both stores require a privacy-policy URL. App Store Connect requires one for an iOS app ([Manage app privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/)). Google Play requires a public HTTPS page, not a PDF, linked from the store listing and from inside the app ([Prepare your app for review](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en)).

Google’s [brand verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification) guide adds a tighter rule for the OAuth consent screen. The home page and the privacy policy have to sit on the same domain, the home page has to be public and has to describe the app, and Google asks you to verify that domain’s registrable name in Search Console. A Play Store listing does not count as the home page. That domain is a name you control. It is not a calendar server. The page it serves can be a static file.

[Porkbun’s about page](https://porkbun.com/about), which says the breakdown was updated 1 November 2026, prices a `.com` at **11.81 USD**: 10.97 USD wholesale, 0.20 USD ICANN, and 0.64 USD card fee, with no separate hidden fee on that breakdown. That is one registrar’s published price, read on 11 December 2026. It is not a requirement to buy from that registrar. A name you already control and can verify costs nothing more.

### Google OAuth client and the Calendar API

Creating the OAuth client is a Google Cloud project setting. The [Calendar quota guide](https://developers.google.com/workspace/calendar/api/guides/quotas), updated 9 December 2026, says the **Standard Tier is the default and never produces a charge** on a Google Cloud bill. No billing account is required to stay there. The published Standard Tier limits for the Calendar REST API are **10,000 requests per minute per project** and **600 requests per minute per user per project**. This note does not estimate how many requests the app will make.

The same guide dates a later change: from **1 April 2027**, a project that enrolls in the Scaled Tier is billed after a daily allowance of **1,000,000** successful responses per billing account, and every Calendar method is in the Plus bucket at **0.25 USD per 1,000 requests** ([pricing tiers](https://developers.google.com/workspace/guides/quota-pricing)). v1 stays on the Standard Tier. The phone calls the REST API. The Calendar MCP server is a different product: on the Standard Tier it is capped at 5,000 requests per day per project, and on the Scaled Tier it is billed from the first successful request starting 1 April 2027. v1 does not use it.

Calendar scopes are sensitive, which means a review, and they are not on Google’s published restricted-scope list. The [sensitive-scope guide](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification) uses “reading events stored in Google Calendar” as its example of a sensitive scope, and says that review can take up to 10 days. The [Workspace user-data policy](https://developers.google.com/workspace/workspace-api-user-data-developer-policy), updated 3 September 2026, lists restricted scopes as Gmail bodies and mailbox control, Drive files without a per-file grant, Chat content, and Meet audio and video. Calendar is not in that list. The paid security assessment in Google’s [verification FAQ](https://support.google.com/cloud/answer/13463817?hl=en) belongs to restricted scopes. Google says it does not charge that assessment; an assessor would, and the FAQ says the price is between the developer and the assessor. v1 does not request those restricted scopes and does not place calendar data on a server, so that assessment is not part of the v1 bill.

Until the app is verified, an external app in testing is limited to **100 test users**, and a test user’s refresh token expires after **seven days** ([OAuth app state](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview), [Manage App Audience](https://support.google.com/cloud/answer/15549945?hl=en)). Publishing without verification keeps a 100-user cap on unapproved sensitive scopes. Verification removes that cap. The verification pages describe a review, not a fee.

The person’s Google account is the calendar. The developer does not buy a Workspace seat for them.

### Microsoft app registration

[Microsoft Entra ID Free](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/microsoft-entra-id-free), updated 7 October 2026, has **no product charges**. App registration lives in that tenant. The phone is a public client: the person signs in, and the app calls Microsoft Graph with delegated calendar permissions. No Azure hosting, database, or pay-as-you-go subscription is required for that registration.

Graph’s [metered API list](https://learn.microsoft.com/en-us/graph/metered-api-list), updated 3 April 2026, contains one row: SharePoint and OneDrive `assignSensitivityLabel` at 0.00185 USD per call. Calendar methods are not on it. Graph’s [metered overview](https://learn.microsoft.com/en-us/graph/metered-api-overview) says standard APIs, within their published limits, are included with the user license and have no extra charge. The license is the person’s own Microsoft account, free or paid, which they already use for that calendar. This app does not buy seats.

Publisher verification adds a badge on the consent screen. Microsoft’s [overview](https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview) says no charges are associated with the prerequisites. It also requires a verified partner account, a work or school tenant, and a domain that is not `onmicrosoft.com`. The calendar calls work without the badge. v1 does not need it.

### iCloud over CalDAV

Apple does not sell a CalDAV product to third-party apps. The phone signs in to the person’s iCloud calendar. Apple’s support page on [app-specific passwords](https://support.apple.com/en-us/102654), published 8 October 2025, describes that sign-in: the person generates a password for the app, up to 25 active passwords, at no published charge. A second page, [Access your iCloud Mail, Calendar, and Contacts in third-party apps](https://support.apple.com/en-us/121539), published 7 October 2025, describes authorizing a supported app with the Apple Account itself. Either path uses the iCloud account the person already has. The Apple Developer Program fee above is for the App Store, not for CalDAV.

### The sentence, the widgets, and the alerts

The parser is `chrono-node` plus a small grammar, on the phone, in English and Portuguese, as [calendar-ai.md](calendar-ai.md) and [calendar-stack.md](calendar-stack.md) already specify. There is no model host and no per-sentence price.

The two home-screen widgets render on the phone from a snapshot the app already has. Alerts are local notifications the app schedules. Opening the app must not clear them. That design does not send remote push, so it does not add a push server, Firebase, or a messaging bill. Apple’s membership page includes push notifications for the day a remote push is actually sent.

### Expo, if someone wants the cloud builds

The Expo SDK is free and open source. [Expo’s pricing page](https://expo.dev/pricing/), read 11 December 2026, prices the cloud services separately. The Free plan is **0 USD per month** and includes 15 Android builds and 15 iOS builds, a low-priority queue, 60 minutes of CI, store submit, and updates to 1,000 monthly active users. Starter is **19 USD per month** plus usage, with 45 USD of build credit. Production is **199 USD per month** plus usage, with 225 USD of build credit. The Free plan cannot incur overage. A local release build uses Xcode, included with the Apple membership, and the Android SDK. The cloud plans are a choice. v1 does not require a paid Expo plan, and it does not require Expo Update.

## Email OTP: Appwrite

Google and Microsoft still use OAuth on the phone, and iCloud still uses an app-specific password or Apple Account authorization. Events stay in those accounts. Calendar sets, alert choices, and the composer draft stay on the phone. The sentence parser is local code, so there is no model key. The app is free, so there is no subscription flag. Local alerts do not use Firebase Cloud Messaging.

The new sign-in is an email code for the app itself. **Appwrite** is the pick, and only for that code. Events can live only on the device at first; an Appwrite email account is optional, and the app should say that creating that account is what keeps the data if the phone is lost, while a connected Google, iCloud, or Microsoft calendar remains a separate save path.

Appwrite’s [Email OTP](https://appwrite.io/docs/products/auth/email-otp) page sends a 6-digit code and says that code does not need a deep link on a mobile app. [Message templates](https://appwrite.io/docs/products/auth/message-templates) say Appwrite Cloud has a default SMTP server that sends generic emails to get you started. The [pricing page](https://appwrite.io/pricing.md), read 11 December 2026, lists the Free plan at **0 USD**, with **75,000 monthly active users**, 2 projects, and projects that pause after 1 week of inactivity. Usage limits are shared across those projects. The Auth table does not publish a separate count of auth emails. Custom SMTP, which is what changes the template and removes Appwrite’s branding, is marked off the Free plan. The same page includes it on Start, from **10 USD a month**, and on Pro, from **25 USD a month**. The message-templates doc says custom SMTP is available on Pro and higher. Both lines are on Appwrite’s own pages. v1 can send the generic code from the default server. The paid SMTP line is the later step for a branded sender, not a requirement for the code.

Supabase also has a 6-digit email code. Its [passwordless guide](https://supabase.com/docs/guides/auth/auth-email-passwordless), updated 1 December 2026, says the email template decides link or code, and the code is `{{ .Token }}`. The [pricing page](https://supabase.com/pricing) lists the Free plan at **0 USD** with **50,000 monthly active users**, and says free projects pause after 1 week of inactivity. The mail path is why it is not the pick. The [custom SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp), updated 8 December 2026, says the built-in server sends only to addresses on the project’s team, is capped at **2 messages per hour** on every plan, and is not meant for production. Custom SMTP works on the Free plan. Turning it on in the dashboard changes the limit to **30 messages per hour**. A real user needs that second mail vendor before the first code arrives.

Firebase Authentication’s passwordless email is a link, not a code the person types. The [limits page](https://firebase.google.com/docs/auth/limits), updated 9 December 2026, caps email-link sign-in emails at **5 per day** on the Spark plan and **25,000 per day** on the Blaze plan. The [pricing page](https://firebase.google.com/pricing) includes other Authentication services on the no-cost Spark plan and prices phone SMS on its own. A typed email code is not a published Firebase method, and the link has to open back into the app.

Paid entitlement, a server model key, and a booking page are still later, and they are not this Auth project. A later price can be a purchase from the App Store or Google Play, and those stores keep the receipt. A backend record is needed when that payment has to be checked off the device. A hosted model cannot ship its API key inside the app. A link someone else opens needs a place to record the slot they took. Those three are the next section. This note does not put them in the Appwrite project, and it does not pick a vendor for them.

## What a later server would add

The later list in the requirements includes a link someone else can open to take a slot. [calendar-ai.md](calendar-ai.md) keeps that page off v1 and says the app does not become a booking server. A page that person can open, without the app and without an account on the phone, needs a public HTTPS address and a place to record which slot was taken. That is the server v1 does not have. The phone would no longer be the only writer.

Google’s Calendar quota guide also describes push channels for a server-side app that wants to hear about changes instead of polling. Those channels need a public HTTPS endpoint. v1 refreshes from the phone, including pull-to-refresh, so it does not register one.

A hosted model is not part of that server. The sentence stays on the device, and the later ideas in the AI note (richer repeats, a pasted confirmation, a few open slots copied as text) are specified there without a model.

No vendor is chosen, and no traffic is assumed, so this note does not turn a price list into a monthly total. One published list, checked the same day, shows the shape of the bill such a host publishes:

[Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) lists a Free plan at **0 USD**, with 100,000 requests per day and 10 milliseconds of CPU time per invocation. The Paid plan starts at **5 USD per month** and then includes 10 million requests, with **0.30 USD per extra million**, and 30 million CPU milliseconds, with **0.02 USD per extra million**. Requests for static assets are free and unlimited. Workers KV, the key-value store on the same page, is included on the Free plan up to 100,000 reads per day, 1,000 writes per day, and 1 GB stored. The Paid plan includes 10 million reads per month and then **0.50 USD per million**, 1 million writes and then **5 USD per million**, and 1 GB stored and then **0.50 USD per GB-month**. Egress is not charged on that page. Those are list prices. They are not an estimate of this app.

The domain line above would also be the name on that page. The store accounts do not change because a server exists.

## If a paid tier is sold later

v1 is free, so the rates below are not a cost today. They are the published commissions on a digital good, quoted so a later paid tier has a source. No sales figure is assumed.

Apple’s membership page states a **30%** commission on digital goods and services, **15%** if the account is in the [App Store Small Business Program](https://developer.apple.com/app-store/small-business-program/) (proceeds up to 1 million USD in the prior year, and new developers can qualify), and **15%** for qualifying subscriptions.

Google Play’s [service fees](https://support.google.com/googleplay/android-developer/answer/112622?hl=en), for transactions with users in the European Economic Area, the United Kingdom, the United States, Australia, or Japan, list the first **1 million USD** of annual earnings at **10% plus a 5% billing fee** when Google Play Billing is used. Above that, the same table lists **10% plus 5%** for auto-renewing subscriptions, **20% plus 5%** for other transactions on new installs, and **25% plus 5%** for other transactions on existing installs (or 20% when the purchase uses an external web link). The EEA, UK, and US rollout date on that page is 30 June 2026. Other countries stay on the older schedule until Google’s announced rollout: **15%** on the first 1 million USD for developers on that tier, then **30%**, with subscriptions at **15%**. Google’s page says developers who distribute free apps are not charged a service fee.

## Sources

1. Apple Developer Program membership details, including 99 USD per year. https://developer.apple.com/programs/whats-included/
2. Apple Developer Program fee waiver. https://developer.apple.com/help/account/membership/fee-waivers/
3. App Store Small Business Program, 15% and the 1 million USD proceeds line. https://developer.apple.com/app-store/small-business-program/
4. App Store privacy policy URL. https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/
5. Google Play Console registration, 25 USD once. https://support.google.com/googleplay/android-developer/answer/6112435?hl=en
6. Google Play service fees. https://support.google.com/googleplay/android-developer/answer/112622?hl=en
7. Google Play privacy policy requirements. https://support.google.com/googleplay/android-developer/answer/9859455?hl=en
8. Google Calendar API quotas, Standard Tier and the 1 April 2027 Scaled Tier date. Updated 9 December 2026. https://developers.google.com/workspace/calendar/api/guides/quotas
9. Google Workspace API prices, Plus bucket at 0.25 USD per 1,000 requests. Updated 9 December 2026. https://developers.google.com/workspace/guides/quota-pricing
10. Google OAuth brand verification, including the domain rule. Updated 18 November 2026. https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification
11. Google sensitive-scope verification. Updated 18 November 2026. https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification
12. Google OAuth app state, including the 100-user cap. Updated 18 November 2026. https://developers.google.com/identity/protocols/oauth2/production-readiness/overview
13. Google Cloud, Manage App Audience, seven-day test authorizations. https://support.google.com/cloud/answer/15549945?hl=en
14. Google OAuth verification FAQ, including who charges for a security assessment. https://support.google.com/cloud/answer/13463817?hl=en
15. Google Workspace user data and developer policy, restricted-scope list. Updated 3 September 2026. https://developers.google.com/workspace/workspace-api-user-data-developer-policy
16. Microsoft Entra ID Free, no product charges. Updated 7 October 2026. https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/microsoft-entra-id-free
17. Microsoft Graph metered API list. Updated 3 April 2026. https://learn.microsoft.com/en-us/graph/metered-api-list
18. Microsoft Graph metered API overview. https://learn.microsoft.com/en-us/graph/metered-api-overview
19. Microsoft publisher verification, no charge for the prerequisites. https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview
20. Apple, app-specific passwords. Published 8 October 2025. https://support.apple.com/en-us/102654
21. Apple, iCloud mail, calendar, and contacts in third-party apps. Published 7 October 2025. https://support.apple.com/en-us/121539
22. Porkbun, `.com` at 11.81 USD, breakdown updated 1 November 2026. https://porkbun.com/about
23. Expo services pricing. https://expo.dev/pricing/
24. Cloudflare Workers pricing, Free and Paid plans and Workers KV. https://developers.cloudflare.com/workers/platform/pricing/
25. Appwrite Email OTP, a 6-digit code. https://appwrite.io/docs/products/auth/email-otp
26. Appwrite message templates, default SMTP server. https://appwrite.io/docs/products/auth/message-templates
27. Appwrite Cloud pricing, Free plan at 0 USD and 75,000 monthly active users. https://appwrite.io/pricing.md
28. Supabase passwordless email, magic link or OTP. Updated 1 December 2026. https://supabase.com/docs/guides/auth/auth-email-passwordless
29. Supabase pricing, Free plan at 0 USD and 50,000 monthly active users. https://supabase.com/pricing
30. Supabase custom SMTP, 2 messages per hour on the built-in server. Updated 8 December 2026. https://supabase.com/docs/guides/auth/auth-smtp
31. Firebase Authentication limits, email-link sign-in emails. Updated 9 December 2026. https://firebase.google.com/docs/auth/limits
32. Firebase pricing, Spark plan Authentication. https://firebase.google.com/pricing
