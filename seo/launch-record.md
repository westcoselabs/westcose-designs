# WestCose Designs production launch

December 22, 2026. All times are Pacific. The public host is [westcosedesigns.com](https://westcosedesigns.com/).

## Release history

| Time | Observation |
| --- | --- |
| December 21 | Googlebot encountered the previous host’s suspension page. Keep this outage separate from the redesign in traffic comparisons. |
| December 22, 2:07 and 2:25 pm | [Start a Project and Contact Us](phase-2-launch.md) delivered their studio notices and customer receipts to the owner's Gmail Inbox using Resend. References were `WC-B0C6CBB8` and `8C476E75`. |
| 3:07 pm | Promoted [the full redesign](https://vercel.com/westcoselabs/westcose-designs/6mj9qSv6TPxHxWs1SLLRyW4xMGPY). Both custom domain alias records returned `dpl_6mj9qSv6TPxHxWs1SLLRyW4xMGPY`. |
| 3:08–3:09 pm | Changed the two web entries at Bluehost. The before-and-after comparison in the DNS editor matched the other 53 records. DNS caches and the Bluehost nameservers initially returned mixed answers. |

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

## Repeat a release

Use `npm run design:package` and deploy only the folder named in `output/recovery/design.txt`. Verify it is linked to `westcoselabs/westcose-designs`. Keep automatic domain assignment off. Set these public values in both the build and runtime environments of the intentional production deployment. The production Resend credentials remain in Vercel.

```text
WESTCOSE_INTERIOR_PUBLIC=1
WESTCOSE_INTERIOR_PREVIEW=0
SITE_INDEXABLE=1
WESTCOSE_ANALYTICS_ENABLED=1
GA4_MEASUREMENT_ID=G-2NL548CXW6
```

Run `node scripts/check-analytics.mjs http://127.0.0.1:3434` against a local production rehearsal on that port. The test serves the local build using a simulated public hostname and intercepts vendor requests. Use the [cutover checklist](phase-2-launch.md#cutover) for staging and checks. Verify domain assignments directly with Vercel's alias records after promotion. Routine previews must stay protected and analytics must stay off.

## Rollback and monitoring

If a site-wide release issue requires rollback, the [tested recovery deployment](https://vercel.com/westcoselabs/westcose-designs/ELUDEfkKXcmVmkmriuEZuo5foq9Y) is `dpl_ELUDEfkKXcmVmkmriuEZuo5foq9Y`. Leave DNS on Vercel. Recheck HTTPS, indexing directives, the sitemap, forms and established landing pages after any rollback. An application rollback cannot fix DNS propagation or certificate issuance.

Follow the [90-day recovery checks](phase-2-launch.md#first-90-days). Within 24 hours verify the [sitemap report](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Awestcosedesigns.com), Googlebot access and inquiry delivery. Watch the homepage, Website Design, Logo Design, Illustration, Portfolio and Contact separately from the retired product URLs.
