# Flight and train status on a trip event

Checked 20 December 2026 against the public pages listed at the end. This is a later paid idea for Daily Plan. No price. Charging waits until the app has users. The first phone release stays free. This note does not add the feature to the app.

A trip event can show a delay, a new time, or a gate or platform change. The saved event stays the person's plan until they accept the change. The event needs a flight or train number. The person accepts a change before the saved time moves.

Daily Plan keeps events on the phone and has no calendar server. A status lookup would still need a provider API and a key. The key should not sit in the phone app.

No checked provider covers both flights and trains. Daily Plan would need one flight API and one train API. Train APIs are national. One train API does not cover every country.

## Recommendation

**Flight: Aviationstack.** Look up the flight by number. The public glossary and FAQ say the flights response includes delay in minutes, scheduled and estimated times, and the departure and arrival gate. Aviationstack covers flights. It does not cover trains. A free key exists for personal, non-commercial use. Commercial use needs a paid key. The pricing page lists Basic at $49.99 a month.

**Train: National Rail Darwin, Live Departure Board.** The public docs name the scheduled time, the estimated time, a delay reason, and the platform. Darwin covers trains in Great Britain. It does not cover flights. A token is required. National Rail says Darwin data feeds are openly available, and that SOAP feeds are free up to 5 million requests per 4-week railway period. Above that, high-volume use is charged.

Dutch trains need NS. German trains need Deutsche Bahn OpenBoards. French trains need SNCF. Those are separate operator APIs.

## Flight APIs checked

### Aviationstack

- **Provider.** Aviationstack, an APILayer product.
- **Returns.** Delay in minutes (`departure.delay`, `arrival.delay`). Scheduled, estimated, and actual times. Departure and arrival gate. Status values include scheduled, active, landed, cancelled, incident, and diverted. A null delay means no delay has been published.
- **Covers.** Flights. The public docs describe global real-time flight status. They do not mention trains.
- **Key and price.** An access key is required. The free plan is $0, 100 requests a month, and marked personal use and non-commercial. Paid plans start at $49.99 a month for commercial use.

### FlightAware AeroAPI

- **Provider.** FlightAware.
- **Returns.** Departure and arrival delay in seconds. Scheduled, estimated, and actual gate times. Departure gate and arrival gate. A human-readable status.
- **Covers.** Flights. The public pages do not mention trains.
- **Key and price.** An API key is required. Personal tier: personal or academic use, per-query fees, up to $5 free a month, no monthly minimum. Standard tier: business or business-to-consumer use, $100 a month minimum, plus per-query fees. `GET /flights/{ident}` is listed at $0.005 per result set.

### AeroDataBox

- **Provider.** AeroDataBox.
- **Returns.** Flight status, including Delayed. Scheduled, revised, and predicted times. Gate, when the live feed has it. Live updates and gate depend on airport coverage.
- **Covers.** Flights. The public pages describe aviation and flight data. They do not mention trains. Coverage is described as the majority of commercial flights, not every flight. The coverage table dated 3 June 2026 lists live status coverage as 100% for the Netherlands, 93% for Germany, 79% for France, and 71% for the United Kingdom.
- **Key and price.** An API key is required. The pricing page lists a free RapidAPI Basic plan and paid plans from $7.50 a month on API.Market, $8 a month on RapidAPI, and $19 a month direct. The plan table marks commercial use as not allowed on the free Basic plan and allowed on the paid plans.

### Cirium FlightStats

- **Provider.** Cirium, FlightStats APIs.
- **Returns.** Scheduled, estimated, and actual departure and arrival times. Delay calculations. Terminal and gate. The public status page says it answers how long the delay is and what the departure or arrival gate is.
- **Covers.** Flights. The public pages do not mention trains.
- **Key and price.** An application ID and application key are required. Evaluation is free for 30 days, up to 20,000 requests. The commercial plan is billed monthly with volume-based pricing. The public evaluation page does not print a per-request dollar rate, so the commercial price is unclear from that page.

### Amadeus On-Demand Flight Status

- **Provider.** Amadeus.
- **Returns.** Older developer guides describe departure and arrival times, terminal, gate, and delay. Those guides belong to the Self-Service offer.
- **Covers.** Flights. The older guides do not mention trains.
- **Key and price.** Amadeus's own developer-guides README says the Self-Service offer has been deprecated. Amadeus's statement says the Enterprise portal and Enterprise APIs remain available. A public Self-Service price is no longer the path. Enterprise price is not on the public pages checked, so it is unclear.

## Train APIs checked

Train numbers are operator numbers. A flight-style worldwide lookup by number was not found on the public pages checked.

### National Rail Darwin, Live Departure Board

- **Provider.** National Rail, Darwin.
- **Returns.** Scheduled departure time, estimated departure time, actual departure time, delay reason, and platform, when the station board has platform information. Real-time fields are for train services.
- **Covers.** Trains in Great Britain. Not flights. Not Dutch, German, or French trains.
- **Key and price.** A token is required. National Rail says the feeds are openly available after registration on the Rail Data Marketplace. SOAP feeds are free up to 5 million requests per 4-week railway period. High-volume use above that is charged. The public Darwin page lists the JSON Live Departure Board as the public feed.

### NS

- **Provider.** NS, the Dutch railways, through the NS API portal.
- **Returns.** The public portal says NS has current travel information. The detailed API definitions sit behind login. Delay and platform fields could not be confirmed from a public page that does not require an account.
- **Covers.** NS describes Dutch rail travel information. The public pages checked do not claim other countries, and they do not mention flights. Coverage outside the Netherlands is unclear from those pages.
- **Key and price.** A subscription key is required. The public FAQ says use of the NS APIs is free, with a call limit that differs by product. Whether a later paid Daily Plan feature needs a separate commercial agreement is unclear from that FAQ.

### Deutsche Bahn OpenBoards

- **Provider.** Deutsche Bahn, DB API Marketplace.
- **Returns.** Planned and predicted arrival and departure times, and platforms, for trains at German stations. Also cancelled stops, delay reasons, and disruption text. The product page uses the ICE 57 platform as an example.
- **Covers.** Heavy rail at stations in Germany. Not flights. Not Dutch, British, or French trains.
- **Key and price.** A DB API Marketplace account and API key are required. The OpenBoards page lists a Free plan: free use, 24/7, 10 requests a second.

### SNCF

- **Provider.** SNCF.
- **Returns.** SNCF's developer documentation says the API includes theoretical and real-time train data. Whether that real-time data includes a platform change is unclear from the pages that could be read. The SNCF startup API page dropped the connection on this check.
- **Covers.** Theoretical data for TGV, TER, Transilien, and Intercités. Real-time data for TGV, TER, and Intercités. Not flights. Other countries are not claimed on that page.
- **Key and price.** An authentication key is required. A public price was not on the documentation page that was read, so the price is unclear from that page.

### Navitia

- **Provider.** Navitia.
- **Returns.** Real-time disruption effects include significant delays, and stop times can move when real-time is requested. Real-time is available only where the operator feeds it. A platform field was not confirmed on the public Navitia docs checked.
- **Covers.** Public transport in the regions Navitia lists. Not a worldwide train-number lookup. Not flights.
- **Key and price.** Navitia's public docs describe the API. A current public price was not confirmed on the pages checked, so the price is unclear.

## What Daily Plan would still need

The event needs a flight or train number, and a date. A lookup can then show a delay, a new time, or a gate or platform change. The saved time stays until the person accepts the change.

A flight lookup can use one commercial flight API. A train lookup needs the operator API for that country. NS, Darwin, Deutsche Bahn, and SNCF do not replace each other.

This stays later. It is not part of the free first phone release.

## Sources

Checked 20 December 2026.

1. Aviationstack pricing. https://aviationstack.com/pricing
2. Aviationstack FAQ. https://aviationstack.com/faq
3. Aviationstack API glossary, updated 10 October 2026. https://aviationstack.com/api-glossary
4. Aviationstack API documentation. https://docs.apilayer.com/aviationstack/docs/api-documentation
5. FlightAware AeroAPI. https://www.flightaware.com/commercial/aeroapi/
6. FlightAware AeroAPI OpenAPI. https://www.flightaware.com/commercial/aeroapi/resources/aeroapi-openapi.yml
7. AeroDataBox pricing. https://aerodatabox.com/pricing
8. AeroDataBox FAQ. https://aerodatabox.com/faq
9. AeroDataBox data coverage, table dated 3 June 2026. https://aerodatabox.com/data-coverage
10. Cirium FlightStats flight status. https://developer.cirium.com/apis/flightstats-apis/flight-status
11. Cirium FlightStats evaluation account. https://developer.cirium.com/apis/flightstats-apis/get-evaluation-account
12. Amadeus developer-guides README. https://github.com/amadeus4dev/developer-guides
13. Amadeus statement on the developer portal. https://amadeus.com/en/industry-messaging/statement-regarding-amadeus-for-developers-portal
14. National Rail Darwin data feeds. https://www.nationalrail.co.uk/developers/darwin-data-feeds/
15. National Rail LDBWS documentation. https://realtime.nationalrail.co.uk/OpenLDBWS/documentation.aspx
16. National Rail LDBWS JSON documentation. https://realtime.nationalrail.co.uk/LDBWS/docs/documentation.html
17. NS API portal. https://apiportal.ns.nl/
18. NS API portal starter guide. https://apiportal.ns.nl/startersguide
19. NS API portal FAQ. https://apiportal.ns.nl/content/html_widgets/x4rtf.html
20. Deutsche Bahn OpenBoards. https://developers.deutschebahn.com/db-api-marketplace/apis/product/open-boards
21. Deutsche Bahn API Marketplace start. https://developers.deutschebahn.com/db-api-marketplace/apis/start
22. SNCF API documentation. https://github.com/SNCFdevelopers/API-trains-sncf/blob/master/source/integration.rst
23. Navitia documentation. https://doc.navitia.io/
