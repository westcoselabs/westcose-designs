# WestCose Designs preflight

December 22, 2026 · Full Next.js redesign · Pre-launch snapshot

See the [launch record](launch-record.md) for the subsequent deployment, DNS changes and public checks.

## Decision

Keep the full redesign as the launch target. The protected deployments have noindex enabled. Do not promote a test deployment. Keep the smaller recovery deployment available for rollback. Both public hosts still redirected to Bluehost’s suspended page at the time of the checks.

The [final protected Vercel build](https://vercel.com/westcoselabs/westcose-designs/5JgPrjomLHb5JPetB6nBiw6rVHoC) reached READY without any assigned domains. A signed-in crawl checked 54 pages, 124 migration entries, 19 query-string variants and 491 rendered media paths without failures. All pages were reachable from Home. Anonymous requests to Home and Work required sign-in. Empty submissions to both forms returned 422. The temporary automation credential was revoked. No website DNS changes or sitemap submissions were made.

The shipped package passed TypeScript and ESLint with zero warnings. A broader repository lint run also scanned old prototypes and QA scripts and failed outside the package. The private local preview logged some image optimizer authentication errors. In the separate public-mode rehearsal all 292 optimized image requests succeeded. Recheck image optimization on the actual staged public build.

### Customer inquiries

One real Contact Us card on the [protected production-environment build](https://vercel.com/westcoselabs/westcose-designs/4DgzN15NNGhmCUtWXVUM3NFiURCc) returned HTTP 200. The card displayed receipt `8C476E75`. Gmail showed the studio notice and customer acknowledgment with that reference in the [owner’s Inbox](https://mail.google.com/mail/u/1/#search/in%3Ainbox+from%3Ahello%40briefs.westcosedesigns.com+8C476E75). No outside customer was contacted. The earlier [Start a Project test](phase-2-launch.md) used reference `WC-B0C6CBB8`. Both flows now use the same verified Resend sender.

The studio can reply directly to the visitor. Replies to the confirmation go to westcose.co@gmail.com. Separate mocked tests covered distinct email addresses, provider failures and retry behavior. If only the receipt fails, the visitor sees a warning and the studio keeps the note. The live test preceded small layout and keyboard changes. The delivery handler and templates are unchanged.

### SEO and migration

The release rehearsal used the packaged content and a separate loopback-only fixture to exercise the public settings. The fixture used synthetic approval and no working mail key. It cannot authorize public release. The real approval record is pending.

| Check | Observed result |
| --- | --- |
| Discovery | 54 of 54 canonical pages reachable from Home. Links from Services to Industries and Field Notes restored access to nine previously isolated pages. |
| Content | 27 portfolio projects and eight service pages. Each page has one H1, a distinct title and description, a matching canonical and Organization data. Interior breadcrumbs, service and project markup were checked. |
| Public simulation | All 54 expected sitemap URLs appeared exactly once. Robots allowed public crawling. Each canonical page returned 200 with the apex HTTPS host and no noindex directive. The return policy remained noindex. |
| Aliases | HTTP and www requests for each canonical page returned 308 to HTTPS on the apex host. The 19 legacy 301s led to the expected destinations, including query-string tests without a trailing slash. |
| Legacy paths | All 124 matched the map, including 11 successful responses, 19 permanent redirects, 92 retired paths returning 410, and two expected 404s. |
| Assets and referrals | 1,540 media paths and 292 optimized image requests passed in local tests. Counts overlap. All 17 external WestCose Labs URLs returned 200. |
| Search Console | [Ownership](https://search.google.com/u/1/search-console/settings?resource_id=sc-domain%3Awestcosedesigns.com) verified. The [overview](https://search.google.com/u/1/search-console?resource_id=sc-domain%3Awestcosedesigns.com) reported 25 indexed pages and no mobile or desktop Core Web Vitals data. Google last read the old sitemap on December 17. These figures describe the previous site. |

### Functionality and performance

Six mocked email tests passed. The combined Chromium suite passed 18 checks. WebKit passed all nine postcard tests after the keyboard-focus fix. These include validation, preserving form data, retry behavior, card layouts from 320 to 1440 pixels and a reduced-motion accessibility scan of the card. The Website Design showcase passed keyboard, drag, touch, reduced-motion and WebGL-fallback checks. These are automated browser results.

The following cold-cache Chromium run used a local production simulation with motion enabled. The mobile viewport was 390 × 844 at 2× pixel density, 10 Mbps down, 80 ms latency and 2× CPU slowdown. Desktop was 1440 × 900 with no added throttling. LCP measures when the largest visible element appeared. CLS measures unexpected movement. Transfer sizes include resources requested during the initial observation window. These are individual lab observations. Field performance and actual interaction latency remain unverified.

| Page | Mobile LCP | Desktop LCP | Mobile transfer | Highest CLS in this run |
| --- | ---: | ---: | ---: | ---: |
| Home | 1.42 s | 0.31 s | 1,915 KiB | 0 |
| Contact Us | 1.32 s | 0.68 s | 1,513 KiB | 0.0011 |
| Website Design | 0.53 s | 2.48 s | 1,224 KiB | 0.0010 |
| Logo Design | 0.63 s | 0.40 s | 3,725 KiB | 0 |
| Illustration | 0.94 s | 0.26 s | 1,251 KiB | 0.0213 |
| Portfolio | 1.19 s | 0.35 s | 1,287 KiB | 0 |
| Start a Project | 0.79 s | 0.17 s | 667 KiB | 0.0010 |
| Game Artwork | 1.15 s | 0.33 s | 1,915 KiB | 0.0028 |
| Studio | 1.04 s | 0.30 s | 2,490 KiB | 0.0002 |

The first mobile homepage navigation timed out while other tests were running. Subsequent runs completed. Desktop Contact Us CLS fell from 0.111 to 0.0011 after excluding the mobile stamp row from its initial height calculation. Website Design now prioritizes the appropriate poster and gives the browser a chance to paint before starting the glass effect. WebGL and animation still caused long tasks in headless Chromium, particularly on Website Design, Home and Logo Design. Check scrolling and tap response on real hardware. Logo Design is the largest mobile download in this sample. Defer additional offscreen galleries there before adding new imagery.

Repeat loads of Website Design on desktop produced 2.87 s and 2.51 s, so the priority change alone did not establish a consistent speed improvement. The repeat mobile homepage measured 1.30 s. Contact Us measured 1.41 s on mobile and 0.57 s on desktop.

## Before public traffic

1. Check a real iPhone in Safari and an Android phone in Chrome over cellular. Verify the first screen, service galleries, navigation, scrolling, portfolio filters, both forms and tap-to-call and text. Record results and final sign-off.
2. Back up the Bluehost zone and confirm ongoing authoritative DNS. The owner uses Gmail only. Preserve Google verification and the three Resend records under `briefs`. Both domains were verified in Vercel but still pointed to the old host with a four-hour TTL. Keep automatic domain assignment off.
3. Follow the [cutover checklist](phase-2-launch.md#cutover). Generate a fresh release package after sign-off. Apply the public and indexing switches at **build time and runtime** with preview off. Verify the new staged production build and retain the rollback ID. Recheck the exact domain records in Vercel before any website DNS changes.
4. After promotion and DNS propagation, retest live HTTPS, aliases, robots, sitemap, the migration map and mail delivery. Only then submit the sitemap in Search Console and inspect the six established URLs. Record the recovery time separately from the original suspension.
