# WestCose Designs recovery log

The owner chose the [full Next.js launch](phase-2-launch.md) and confirmed Gmail is the only inbox. The earlier sequence for publishing a temporary site and testing Bluehost mail is historical. Keep the baseline below for comparison.

## December 22, 2026

The previous WordPress site and its robots and sitemap endpoints redirected to a Bluehost account suspension notice. Google Search Console showed Googlebot fetching the notice on December 21. The last index coverage report, dated December 17, showed 25 indexed pages and 88 excluded. Google's security and manual action reports were clear on December 22. The suspension date itself is unknown.

The baseline in the [Search Console Web performance report](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Awestcosedesigns.com) for December 16, 2025 through December 15, 2026 was 155 clicks, about 36,100 impressions, 0.4% click-through rate and average position 22.5.

| Landing page | Clicks | Impressions |
| --- | ---: | ---: |
| Home | 113 | 17,681 |
| Website Design | 5 | 11,637 |
| Logo Design | 10 | 4,409 |
| Illustration | 0 | 281 |
| Portfolio | 4 | 1,225 |
| Contact | 1 | 1,102 |

Website Design received 571 impressions in the December 13–19 report, compared with 219 the week before. Both weeks had zero clicks on that page. Keep this URL and measure qualified website inquiries separately from the design studio. All six historical Image Search clicks were associated with retiring products. Some loss of old store visibility is expected.

### How to measure recovery

The [November Web export](search-baseline-2026-11-13.md) provides two clean four-week periods before the confirmed suspension crawl. The chart recorded 10 clicks and 2,274 impressions from September 16 through October 13, then 10 clicks and 2,558 impressions from October 14 through November 10. The latter period had a 0.39% click-through rate. These sitewide figures include the old shop, so track the six continuing landing pages separately. A single click changes a ten-click month by 10%.

In Search Console, select Web and compare complete 28-day windows. Filter by exact page, then inspect its Queries tab. Record clicks, impressions, click-through rate and position separately for each landing page. Compare mobile with desktop and separate queries containing Bakersfield from broader US searches. Keep the week of the hosting change separate. Confirm any sustained decline against URL Inspection and the crawl history before rewriting copy.

| Priority | What to improve after recovery | What to measure |
| --- | --- | --- |
| Graphic design and logos | Keep the large creative copy intact. Use the visible eyebrows, introduction and project links to explain Bakersfield service and online delivery. Add a client-approved example showing why a mark changed between a small patch and a sign. | Track the homepage and Logo Design separately for “graphic design bakersfield” and “logo design bakersfield”. Count qualified local design briefs. |
| Website Design | Keep Simply Decorated as the first example. Expand the story with the actual mobile navigation decisions, then link to Labs projects and the direct website inquiry. | The earlier export recorded 3,339 impressions for “web design bakersfield” across the property. Check which URL ranks and whether completed Labs conversations grow. |
| Illustration and apparel | Connect an approved sketch, a print detail and the finished item to the matching service. Cover print preparation and supported deliverables. | Compare Web and Image impressions separately. Track requests for original artwork separately from previous orders. |
| Portfolio and specialist services | Link an appropriate project back to each new service once its page exists. Give each service its own examples, scope, deliverables and buyer questions. Keep city and service variants together where the offer is the same. | Check that the intended page ranks for each subject. Investigate pages that repeatedly exchange positions for one query before adding another URL. |

Use a private tally of new inquiries, qualified briefs and booked projects by service, Bakersfield or other US location, and referral source when known. Count Labs conversations separately. A click to call or compose an email alone does not establish a lead. Keep customer information out of this log. Revisit the [backlink findings](backlinks-and-site-audit-2026-11-13.md) with source and destination URLs before changing any additional redirect. Recover links from real clients and collaborators where relevant.

## Routing

The [migration map](migration-map.json) is the current authority. It contains 124 paths, including the 105 distinct saved WordPress sitemap destinations, all 42 rows of the earlier landing-page export and two articles discovered outside the sitemap. The response totals are 11 preserved or support URLs, 19 permanent redirects, 92 deliberate retirements and two recorded missing URLs. The old articles and categories lead directly to Services or Illustration. The older inventory and its proposed Insights destinations are historical.

The interim sitemap includes 36 canonical pages, including all 27 projects. The previous-order help page stays available with noindex. Keep the former product and account URLs out of the sitemap. Keep both historical WebP URLs functional. Maintain permanent aliases and test the same exact URLs against the full redesign before promoting it.

## Vercel staging and promotion

The [production build](https://vercel.com/westcoselabs/westcose-designs/ELUDEfkKXcmVmkmriuEZuo5foq9Y) was promoted in Vercel on December 22. The [earlier tested release](https://vercel.com/westcoselabs/westcose-designs/9JjqZtLsUgPpo4JKKtPEaiYRseTB) is the fallback. Automatic production domain assignment remains disabled. The temporary access created by the staged HTTP checks was revoked. The protected deployment returned 36 sitemap URLs, correct canonical pages for the three established services, contact, shop and portfolio, 301 on /work/, 410 on the retired product sample and 404 on the excluded project. Local checks covered the 124 exact URL records, 37 distinct titles and descriptions including past order support, 762 image and media responses, simulated production host routing and mobile and desktop navigation.

At staging, Vercel recommended two root A values, 216.150.1.1 and 216.150.16.1, and the www CNAME 06db01d6d3110358.vercel-dns-016.com. Recheck before editing. Hosting a production build on Vercel does not establish that public traffic has switched.

The [full redesign preview](https://westcose-designs-pcklogoks-westcoselabs.vercel.app) built separately in [Vercel Preview](https://vercel.com/westcoselabs/westcose-designs/3qhrUUt18GAwweoewUfQYUWiTHud). Both production domain assignments still pointed to the recovery build afterwards. The preview passed 36 hosted checks, including Vercel sign-in, the app login, noindex, the two historic images, robots, the preview sitemap and the retirement of the old PDF. The active Capabilities page is HTML. The preview is for internal review only.

The public apex and www names still returned the Bluehost suspension redirect at the pre-cutover check. The Google verification TXT record was present. Bluehost DNS listed mail.westcosedesigns.com as MX, with its own A record at 162.241.252.140. Website contact actions use Gmail, phone and SMS. Domain mailbox delivery is unverified.

### Provider and Search Console checks on December 22

- The [domain](https://www.bluehost.com/my-account/domain-center-update/details?domain=westcosedesigns.com) is active to December 16, 2027. Bluehost reported that WordPress hosting expired on December 16, 2026. That date is separate from the first known suspension crawl. The domain showed no independent paid email connection. The presence of MX and DKIM cannot verify inbox access or forwarding.
- The Bluehost zone export was saved privately before changes. It contains 54 records, including both nameservers, the Google verification TXT and both DKIM records. The export's default TTL is 3,600 seconds. Record the actual website TTL separately because Bluehost and public DNS both showed 14,400 seconds. The shortest option in the portal was 15 minutes.
- The original webmail, cpanel and ftp aliases pointed at the website root. IMAP, POP and SMTP point at mail, which has a separate address. Decide how to preserve the first three aliases before editing the website root. The root SPF entry has a bare `a` mechanism that follows website addresses, plus `mx` and the provider include. Review any change with the owner. See [RFC 7208 sections 5.3 and 5.4](https://datatracker.ietf.org/doc/html/rfc7208#section-5.3).
- The [Search Console settings](https://search.google.com/u/1/search-console/settings?resource_id=sc-domain%3Awestcosedesigns.com) showed verified ownership. The existing sitemap index at /sitemap.xml was last read December 17. All six WordPress child files reported an error on December 19. Google classified [the old page sitemap](https://search.google.com/u/1/search-console/sitemaps/info-drilldown?resource_id=sc-domain:westcosedesigns.com&sitemap=https:%2F%2Fwestcosedesigns.com%2Fpage-sitemap.xml&parent=https:%2F%2Fwestcosedesigns.com%2Fsitemap.xml) as HTML. Resubmit the same top-level URL once the replacement returns XML and 36 canonical locations over public HTTPS. The new XML directly lists pages and has no dependency on child files.
- Both production hostnames still needed DNS verification and a valid certificate at Vercel's edge. Check [Vercel provisioning](https://vercel.com/docs/domains/set-up-custom-domain) immediately after DNS changes. The release checker verifies the www hostname, legacy redirects and XML content type against the public site.

## Cutover

The WordPress host is unavailable. Use the tested Vercel recovery build for rollback. Retain any available historic WordPress files and customer records in private storage, outside this repository. No historic database or order data is needed to serve this website.

1. Save the full Bluehost zone privately, confirm the active mail service, and keep the nameservers, mail address record, MX, Google verification, DKIM and DMARC records intact. Review the root SPF record with the mail provider because its bare `a` mechanism follows the website address. Do not assume domain mail works just because the mail DNS resolves. Public inquiries use the owner's Gmail address directly.
2. Confirm the production build and backup deployment in [Vercel](https://vercel.com/westcoselabs/westcose-designs). Recheck the exact [domain values](https://vercel.com/westcoselabs/westcose-designs/settings/domains). Reduce the website TTL where possible. The old root TTL was four hours, so earlier answers can remain cached.
3. Change only the root website A records and www CNAME at Bluehost. Verify both names through external resolvers, certificate validity, the single canonical HTTPS host, and the redirect and coverage tests. Check domain mail in both directions separately.
4. Record the first confirmed public response time, deployed revision, backup deployment and mail result here. Keep a separate date for the future full redesign. Never record passwords, access tokens, DNS verification tokens or customer information.

## Monitor from confirmed cutover

| Checkpoint | Evidence and action |
| --- | --- |
| Immediately | Verify real pages from an unauthenticated session. Submit [sitemap.xml](https://westcosedesigns.com/sitemap.xml) in [Search Console](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Awestcosedesigns.com). Inspect Home, Logo Design, Website Design, Illustration and Portfolio. Request indexing for restored priority pages after a successful live test. |
| First 24 hours | Recheck HTTPS, the sitewide link and status tests, email, phone and SMS destinations, and [Googlebot crawl examples](https://search.google.com/search-console/settings/crawl-stats?resource_id=sc-domain%3Awestcosedesigns.com). Check for redirects to the suspension page. Roll back immediately for a sitewide noindex, redirect loop, inaccessible homepage or widespread 5xx responses. |
| Days 2–7 | Check new crawl dates, sitemap processing, selected canonicals and indexing daily. Separate expected 410s from lost service pages. Log Web and Image results independently. Ignore incomplete reporting days. |
| Days 8–30 | Compare complete weeks for graphic design Bakersfield, logo design Bakersfield and web design Bakersfield. Compare clicks, impressions and position by query and page against pre-outage weeks. Record qualified design leads and Labs referrals manually. The interim release uses no advertising or analytics tags. |
| Days 31–90 | Review weekly. Improve low-click titles with stable impressions, add approved project examples and publish the five specialist services in the completed redesign. Maintain established canonicals and direct links. Use distinct customer questions and examples on each service. Review relevant local partnership and earned-link opportunities. |

[Google hosting migration guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes) · [Recrawl requests](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) · [Vercel staged production](https://vercel.com/docs/deployments/promoting-a-deployment)
