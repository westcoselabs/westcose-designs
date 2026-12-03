# Search and traffic baseline — westcosedesigns.com

**Taken:** 13 November 2026, from the exports in `docs/google-data/`.
**Use:** the "before" picture for the migration, and the evidence behind the URL decisions in [`legacy-url-inventory.md`](legacy-url-inventory.md).

## Sources and limits

| Source | Period | Notes |
|---|---|---|
| Search Console, Performance on Search | 11 November 2025–10 November 2026, web search | Actual dates in `Chart.csv`; exported 13 November 2026. Pages, queries, countries, devices. |
| Search Console, Page indexing | To 8 November 2026 | Indexed and not-indexed counts |
| Google Analytics 4, Pages and screens | 1 January to 13 November 2026 | By page title, not by URL |

- The query export names 633 queries covering 33 clicks and 23,595 impressions. It is not a complete account of the chart total. Page rows total 159 clicks/44,993 impressions; chart, country and device totals are 158/35,097. Preserve these different aggregations rather than adding them together.
- The supplied page and query tables are separate. They do not identify which query landed on which page. A page-filtered query export is needed for that attribution.
- Search type is **Web (text-based)**. There is no Image-search export here; the data cannot establish that old image URLs have no search or referral value.
- Analytics is grouped by page title. Two URLs with the same title are counted together.
- The Analytics export records zero key events; the account's event configuration was not inspected. There is no usable inquiry baseline here, so the site's current lead rate is unknown.

## The headline

Search brings about **158 clicks a year** from about **35,100 impressions**, at an average position near 22. That is roughly 13 visits a month.

Recorded search clicks are modest and concentrated. Commercial value is unmeasured: a small number of visits can still produce valuable work. The export provides a preservation baseline, not a revenue estimate or a forecast of growth.

## Where the clicks go

| Page | Clicks | Impressions | Avg. position |
|---|---:|---:|---:|
| `/` | 119 | 18,137 | 22.0 |
| `/logo-design/` | 8 | 3,463 | 31.5 |
| `/website-design/` | 5 | 11,152 | 33.1 |
| `/portfolio/` | 2 | 1,354 | 6.3 |
| `/contact-us/` | 2 | 1,253 | 11.8 |
| `/illustration-design/` | 0 | 289 | 9.4 |
| `/privacy-policy/` | 0 | 63 | 8.6 |
| `/graphic-design-articles/` | none recorded | none recorded | — |
| Store pages (`/shop/`, `/tees/`, products, cart, returns) | about 23 | about 9,300 | — |

- **The homepage earns three of every four search clicks.**
- The design pages together earn about 136 clicks. The store earns about 23.
- `/graphic-design-articles/` has no search impressions at all.
- Two image files under `/wp-content/uploads/` show one web-search impression each. Audit Image search, backlinks and actual asset use before deciding which media URLs to preserve or redirect.

## What people search for

Named queries grouped by subject:

| Subject | Queries | Clicks | Impressions | Avg. position |
|---|---:|---:|---:|---:|
| Web design and development | 163 | 7 | 15,378 | 27.2 |
| Graphic design | 98 | 11 | 3,315 | 6.8 |
| Store products | 159 | 4 | 2,158 | 19.9 |
| Logo design | 86 | 6 | 1,941 | 43.6 |
| Brand name | 14 | 2 | 191 | 30.4 |
| Illustration | 4 | 0 | 165 | 14.7 |
| Branding and identity | 17 | 0 | 46 | 10.6 |
| Packaging, apparel design, signage | — | 0 | close to none | — |

Three quarters of named impressions (17,635 of 23,595) come from local searches: Bakersfield, nearby towns, or "near me".

### Already on page one

| Query | Clicks | Impressions | Position |
|---|---:|---:|---:|
| graphic design bakersfield | 9 | 296 | 9.4 |
| graphic design bakersfield ca | 1 | 428 | 9.9 |
| logo design bakersfield | 3 | 186 | 6.2 |
| website designer bakersfield | 0 | 49 | 7.8 |
| illustration design bakersfield | 0 | 78 | 10.6 |

### Close, with real demand

| Query | Impressions | Position |
|---|---:|---:|
| web design bakersfield | 3,339 | 28.9 |
| website design bakersfield | 1,352 | 24.7 |
| bakersfield web design | 986 | 28.0 |
| web design bakersfield ca | 902 | 21.2 |
| bakersfield website development services | 678 | 24.3 |
| web design services in bakersfield | 541 | 21.7 |
| website design bakersfield ca | 504 | 19.9 |
| web design company in bakersfield | 474 | 17.9 |
| website design company in bakersfield | 415 | 13.6 |

### Weak

"Near me" logo searches (logo designer near me, logo design near me) show 1,000+ impressions at positions 35 to 60.

## What this means for the rebuild

1. **"Graphic design Bakersfield" is the largest named query by clicks in this export: nine.** The homepage separately earns 119 clicks. The files do not prove that this query supplies most homepage traffic or any revenue. Keep the owner-approved local metadata and footer clarification without changing homepage scenes.
2. **Website-related terms form the largest group of named-query impressions, with seven clicks.** Several local queries have reported average positions around 17–30. This supports testing a stronger `/website-design/` page, with implementation inquiries routed to Labs; it does not establish which service will generate the most valuable clients.
3. **Logo design has stronger reported average positions for Bakersfield than for "near me".** The export alone cannot diagnose the cause. Keep accurate business details and inspect page/query/device/location context before prescribing a fix.
4. **Branding, packaging, apparel design, signage and game art have almost no impressions today.** The new service pages for these start from zero. They are expansion, and will take time; nothing is being preserved there.
5. **The store records about 23 web-search clicks in the export period.** Its sales, customer-support, backlink and Image-search value are not measured here; the store closure is the owner's business decision.
6. **Device split is even** (79 desktop, 78 mobile clicks), but mobile converts impressions to clicks more than four times as well (1.28% against 0.28%). Mobile presentation of the new pages matters as much as desktop.

## Indexing

25 pages indexed, 95 not indexed. Of the 95: 63 discovered but not indexed, 14 crawled but not indexed, 8 blocked by robots.txt, 4 marked noindex, 3 redirects, one 404, one 403, one alternate with canonical.

Most of the site Google knows about is not in its index. The new site should have fewer, stronger URLs.

## Visits by page (Analytics, 2026 to date)

| Page title | Views | Users |
|---|---:|---:|
| Homepage | 2,033 | 911 |
| Get in Touch (contact) | 555 | 238 |
| "Graphic Design Studio \| Logo Design California" (the articles page's title) | 360 | 182 |
| Shop | 292 | 108 |
| Portfolio | 268 | 82 |
| Logo design | 191 | 84 |
| Website design | 128 | 57 |
| Illustration design | 116 | 54 |
| Page not found | 111 | 46 |

- **Contact is the second most visited page.** People arrive and look for how to reach the studio. The contact page and the brief deserve as much care as the portfolio.
- The articles page's title records 360 views despite no impressions in this web-search export. This title-based report does not establish the traffic source; direct, referral, internal and other sources remain possible. Preserve the planned redirect for visitors using old links.
- 111 views landed on "Page not found". The broken URLs are not in this export; a 404 report from the server or Analytics would identify them before launch.
- Portfolio, logo, illustration and website design pages hold attention longest (28 to 50 seconds per user). The homepage holds it for about 12.

## Numbers to beat after launch

| Measure | Baseline |
|---|---|
| Search clicks, 12 months | about 158 |
| Search impressions, 12 months | about 35,100 |
| Average position | about 22 |
| "graphic design bakersfield" | position 9.4 |
| "logo design bakersfield" | position 6.2 |
| "web design bakersfield" | position 28.9 |
| Indexed pages | 25 |
| Inquiries | not measured |

Set up inquiry measurement at launch (brief sent and confirmed, email link used, capabilities download) so the next comparison includes leads, not only visits.
