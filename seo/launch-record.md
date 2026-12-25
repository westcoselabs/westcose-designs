# WestCose Designs production launch

December 22, 2026. All times are Pacific. The public host is [westcosedesigns.com](https://westcosedesigns.com/).

## Release history

| Time | Observation |
| --- | --- |
| December 21 | Googlebot encountered the previous host’s suspension page. Keep this outage separate from the redesign in traffic comparisons. |
| December 22, 2:07 and 2:25 pm | [Start a Project and Contact Us](phase-2-launch.md) delivered their studio notices and customer receipts to the owner's Gmail Inbox using Resend. References were `WC-B0C6CBB8` and `8C476E75`. |
| 3:07 pm | Promoted [the full redesign](https://vercel.com/westcoselabs/westcose-designs/6mj9qSv6TPxHxWs1SLLRyW4xMGPY). Both custom domain alias records returned `dpl_6mj9qSv6TPxHxWs1SLLRyW4xMGPY`. |
| 3:08–3:09 pm | Changed the two web entries at Bluehost. The before-and-after comparison in the DNS editor matched the other 53 records. DNS caches and the Bluehost nameservers initially returned mixed answers. |
| 5:03 pm | Vercel issued the apex certificate. Both hostnames passed HTTPS. A mobile Chromium session loaded the requested GA4 tag after opt-in and Google accepted the canonical page view for stream `G-2NL548CXW6` with HTTP 204. |
| 5:08–5:11 pm | On the Vercel destination, the production crawl passed all 54 canonical pages, 124 migration entries and 1,614 media URLs. All 108 HTTP and www redirect checks passed. The two form endpoints returned 422 for empty briefs. DNS still varied by network. Two of 16 authoritative A lookups returned the previous host, and one Chrome session reached its suspension page. |
| 5:10–5:12 pm | Google's live inspection fetched the redesigned homepage and marked it available for indexing. A separate live test retrieved the XML sitemap with redesigned URLs. Search Console then confirmed successful submission. The sitemap report displayed December 22 as the submission date and December 17 as the last processed read. The new discovery count was pending. |

The live mobile performance run measured largest contentful paint at 3.44 seconds on Home and 2.84 seconds on Contact. The other seven tested routes ranged from 0.92 to 1.56 seconds. These were single lab measurements. Review real-user data as it becomes available.

## DNS

The [55-record inventory and cleanup assessment](dns-audit.md) includes the before-and-after comparison, inconsistent authoritative DNS results and the provider support note.

| Type | Name | Previous | Current | New TTL |
| --- | --- | --- | --- | --- |
| A | @ | 162.241.252.140 | 216.150.1.1 | 900 seconds |
| CNAME | www | westcosedesigns.com | 06db01d6d3110358.vercel-dns-016.com | 900 seconds |

The previous TTL was four hours. The original 55-record zone export with nameservers and SOA is stored outside Git at `output/recovery/bluehost-pre-cutover.json`. Bluehost continues to serve DNS. Preserve the Google verification TXT, the three Resend records under `briefs`, and the existing mail records. Inquiries go to westcose.co@gmail.com. Legacy FTP, cPanel and some mail aliases still follow the apex. Review those and the legacy SPF policy separately before decommissioning any remaining Bluehost services.

## Evidence and limits

The [preflight report](redesign-preflight.md) covers performance, layouts and delivery. Approval followed the owner's instruction to launch. Chromium and WebKit mobile emulation were used for this release. I moved real iPhone and Android testing to follow-up because no physical phone was connected. Check scrolling and tap responsiveness over cellular, especially Website Design, portfolio filters and the two inquiry forms.

The deployed package passed ESLint and TypeScript. Six simulated mail tests and seven release tests passed. Repository-wide lint also scans prototype and QA files excluded from deployment and still reports errors. The protected production crawl passed 54 pages, 124 legacy entries, 19 additional query-string variants and 491 rendered media paths. Both form endpoints returned 422 on empty submissions. The temporary Vercel test credential was revoked.

## Automatic production releases

Push to `main` to release to [westcosedesigns.com](https://westcosedesigns.com/). The Vercel project `westcoselabs/westcose-designs` automatically assigns the production domains after a successful build. Other branches use protected previews.

In the Vercel production checkout, `scripts/prepare-vercel.mjs` runs the approved design packager before `npm run build`. Packaging checks the reviewed catalog and media, strips draft routes and prepares public assets. The release checker then validates that package before Next.js builds it. A failed check leaves the last good release live. Investigate the first failing check in the deployment logs before retrying.

Keep these values scoped to Production in Vercel for both build and runtime. The production Resend credentials remain in Vercel.

```text
WESTCOSE_INTERIOR_PUBLIC=1
WESTCOSE_INTERIOR_PREVIEW=0
SITE_INDEXABLE=1
WESTCOSE_ANALYTICS_ENABLED=1
GA4_MEASUREMENT_ID=G-2NL548CXW6
```

To rehearse locally, run `npm run design:package` and use the isolated folder named in `output/recovery/design.txt`. Run `node scripts/check-analytics.mjs http://127.0.0.1:3434` against a local production rehearsal on that port. The test uses a simulated public hostname and intercepts vendor requests. For a manual recovery deployment, use only the packaged folder and verify the linked project first. Keep previews protected with analytics off.

## Rollback and monitoring

If a site-wide release issue requires rollback, the [tested recovery deployment](https://vercel.com/westcoselabs/westcose-designs/ELUDEfkKXcmVmkmriuEZuo5foq9Y) is `dpl_ELUDEfkKXcmVmkmriuEZuo5foq9Y`. Leave DNS on Vercel. Recheck HTTPS, indexing directives, the sitemap, forms and established landing pages after any rollback. An application rollback cannot fix DNS propagation or certificate issuance.

Follow the [90-day recovery checks](phase-2-launch.md#first-90-days). Within 24 hours verify the [sitemap report](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Awestcosedesigns.com), Googlebot access and inquiry delivery. Watch the homepage, Website Design, Logo Design, Illustration, Portfolio and Contact separately from the retired product URLs.
