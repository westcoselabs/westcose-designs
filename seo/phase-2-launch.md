# Launch the approved WestCose Designs site

See the [deployment and DNS record](launch-record.md) for the production deployment, live checks and follow-up. The preflight observations below describe earlier builds.

## Preflight on December 22, 2026

Launch the full Next.js redesign on Vercel when delivery and production checks pass. Use the [smaller site](../recovery/README.md) only if a rollback is needed. Google already saw the hosting suspension, so close the remaining checks promptly. The [Search Console baseline](phase-1-recovery.md) is the reference for recovery. An earlier copy of WordPress is in the owner's possession. It has not been restored or independently tested.

See the [final preflight report](redesign-preflight.md) for Contact Us delivery, the current private build, crawl results and remaining release steps. Earlier preview URLs below are test records only.

| Item | Current state |
| --- | --- |
| Public traffic | On December 22 the apex returned 302 to the Bluehost suspension page. No launch or new sitemap submission has occurred. |
| Full design | [Latest protected deployment](https://westcose-designs-613hqj37t-westcoselabs.vercel.app). Vercel sign-in and local review credentials are required. Search crawlers are blocked. |
| Release content | 54 intended canonical pages including all eight services, 27 approved projects, three industry pages and four articles. The gallery includes seven features and 20 supporting projects, with 26 additional pieces grouped into the work. |
| Legacy links | All 124 entries in the [migration map](migration-map.json) remain in force. There are 11 HTTP 200 responses, 19 permanent redirects, 92 retired URLs and two expected 404s. Keep both legacy image files. Previous-order assistance stays outside the sitemap. |
| Contact | Send public inquiries to westcose.co@gmail.com. Phone and text use (612) 741-7277. The owner uses no domain inbox. Technical web inquiries point to [WestCose Labs](https://westcoselabs.com/contact). |
| Audience | Online service for Bakersfield first, then clients across the US. No walk-in location, public street address or in-person service claims. |
| Safety | Vercel automatic domain assignment is off. The fallback currently assigned in Vercel is `dpl_ELUDEfkKXcmVmkmriuEZuo5foq9Y`. Website DNS has not moved. Do not point traffic there by mistake. |

### Verification

The optimized build passed TypeScript, lint, nine release tests and a simulated Resend batch test. Local HTTP tests checked all 54 pages and 1,540 media URLs. Vercel preview `dpl_F4DxU5RYTj4gpdyeREoF984czxa6` passed all 54 pages, 124 migration checks, 19 query-string variants and 491 rendered media checks. Anonymous requests to its homepage and portfolio required sign-in. Each page had a single H1, a canonical, a distinct title and description, Organization data and an internal link to the page. The audit checked breadcrumbs on interior pages, Service on service pages and CreativeWork on projects. All 19 redirects were also checked without the trailing slash and with a query string. All 17 WestCose Labs links returned HTTP 200.

The browser tests covered 16 routes at 390 and 1440 pixels with reduced motion, then six interactive routes at both widths with motion enabled. They included filtering, opening a project, submitting a mock inquiry, switching studios and loading the game artwork sequence on scroll. These tests use Chromium emulation. Physical phones, the final staged production build, DNS cutover and public indexing still need verification.

| Page | Earlier mobile resource transfers | Optimized mobile resource transfers |
| --- | ---: | ---: |
| Logo Design | 3,477 KiB | 2,936 KiB |
| Apparel & Merch | 4,504 KiB | 2,338 KiB |
| Game Artwork | 6,803 KiB | 2,416 KiB |

These figures sum the resource transfer sizes reported in the 390-pixel reduced-motion browser test before scrolling. They exclude the HTML document, include cache effects and vary by timing. They measure the initial download. They do not establish Core Web Vitals for real visitors. The 3D Studio model now starts loading closer to the tour. Check first-screen images and interactions again on cellular data.

The protected preview serves a restricted sitemap and returns noindex. The production sitemap must contain the 54 approved canonical URLs. Before moving DNS verify those pages on a production build made with indexing enabled.

The small visible eyebrow carries the page heading. The large display copy and navigation are preserved. The gallery and project pages draw from the same reviewed selection. Existing logo, website, illustration, portfolio and contact paths remain canonical even when the navigation groups them under a different label. Keep internal links direct and retain the old aliases indefinitely where practical.

### Start a Project delivery verified on December 22, 2026

At 2:07 PM Pacific, the redesigned Start a Project form running locally sent a single synthetic Brand Identity brief through the [protected Vercel handler](https://vercel.com/westcoselabs/westcose-designs/5ZwEgHDycsRUDzbfRY8GvJztatFo). The browser test routed only that form's POST to the staged endpoint. It used the actual production Resend integration. The endpoint returned HTTP 200 with the original submission ID and the form displayed “Brief received.” The test deployment has public release and indexing disabled. Do not promote it as the website.

- **Inbox evidence** — Resend recorded both messages as delivered. Both arrived in the Inbox of westcose.co@gmail.com with reference `WC-B0C6CBB8`. Gmail showed a signature from `briefs.westcosedesigns.com` and TLS. Both messages were returned to unread.
- **Sender** — The [verified sending domain](https://resend.com/domains/e4730d60-1bbe-400e-84a6-582cb07e0d91) uses one DKIM TXT at `resend._domainkey.briefs` and CNAMEs `rsend.briefs` and `send.briefs` to `rsend.forge.rmta.net` and `send.forge.rmta.net`. Both Bluehost nameservers served the records. Receiving at Resend remains off. The original website and mail records were preserved.
- **Credentials** — The [Vercel production settings](https://vercel.com/westcoselabs/westcose-designs/settings/environment-variables) contain a domain-restricted sending-only `RESEND_API_KEY` stored as a secret, `CONTACT_FROM_EMAIL` set to `WestCose Designs <hello@briefs.westcosedesigns.com>` and `CONTACT_TO_EMAIL` set to `westcose.co@gmail.com`. A temporary Vercel test credential was revoked after use. Never commit credentials or enable this key for general previews.
- **Messages** — [HTML templates](../lib/project-emails.ts) use live text, inline styles and a layout that does not depend on remote images. The studio message includes the project type, name, email, company, summary, budget, timing, production details and reply action. The client receives a short confirmation with a reference. The test used the same Gmail address for both roles. The [mocked test](../scripts/test-contact.mjs) independently checks reply routing with distinct addresses, escaping, retry identity and error handling.
- **Scope** — This test covered Start a Project. A separate test covered Contact Us below. Repeat delivery checks if the mail handler, recipient, credentials or template changes.

### Contact Us delivery verified on December 22, 2026

The [protected Vercel deployment](https://vercel.com/westcoselabs/westcose-designs/4DgzN15NNGhmCUtWXVUM3NFiURCc) served the card and handled a single synthetic Packaging & Labels submission at 2:25 PM Pacific. The form displayed its receipt after HTTP 200. Both [Gmail Inbox messages](https://mail.google.com/mail/u/1/#search/in%3Ainbox+from%3Ahello%40briefs.westcosedesigns.com+8C476E75) matched reference `8C476E75`. The same owner address played both roles. Separate mocked tests verify visitor and studio reply addresses, escaping, deduplication, throttling and provider errors. The visitor receipt omits the private note. The live send used the production Resend credentials. The test credential for Vercel access was revoked.

Both forms now use the same three server settings. A failed receipt after a successful studio send will show a receipt warning without asking the visitor to duplicate their submission. The later keyboard-focus and layout adjustments leave the delivery handler and templates unchanged.

### Prepare the full release

Use Node 24 and the locked dependencies with the reviewed Git revision `d23efb1` available. The repository includes the larger working gallery. Deploy only the generated site directory. The package checks the approved portfolio snapshot, verifies artwork against the source revisions and excludes the draft endpoints. A new package writes a new folder under the ignored `output/recovery` directory.

```powershell
npm ci
npm run design:package
$site = Get-Content -LiteralPath output/recovery/design.txt -Raw
Push-Location -LiteralPath $site
npm ci
npm run release:check
Pop-Location
node --import tsx --test scripts/test-contact.mjs scripts/test-note.mjs
```

The release checker in the generated site should continue to report pending evidence until it is recorded. It checks only variables available to that process. A local shell cannot see the project's production secrets. The automated contact test intercepts all provider requests. See the separate Gmail evidence above for the actual test.

For local preview, run the following from the repository after creating the isolated package. Use only the local, ignored preview file and a loopback address. Do not copy any environment files into a package. The homepage and robots.txt are generated during compilation. Use the same mode at build time and runtime, including on Vercel. The crawler checks for homepage links to catch an accidental single-page build.

```powershell
$site = Get-Content -LiteralPath output/recovery/design.txt -Raw
$review = Get-Content -LiteralPath .env.westcose-preview.local -Raw | ConvertFrom-StringData
$env:WESTCOSE_PREVIEW_USER = $review.WESTCOSE_PREVIEW_USER
$env:WESTCOSE_PREVIEW_PASSWORD = $review.WESTCOSE_PREVIEW_PASSWORD
$env:WESTCOSE_INTERIOR_PREVIEW = '1'
$env:WESTCOSE_INTERIOR_PUBLIC = '0'
$env:SITE_INDEXABLE = '0'
$env:VERCEL_ENV = 'preview'
Push-Location -LiteralPath $site
npm run build
if ($LASTEXITCODE -eq 0) { npm run start -- -H 127.0.0.1 -p 3423 }
```

Run the following checks in a second shell from the repository. For the hosted check, use the same package linked to the approved Vercel project. The generated development OIDC file supplies short-lived access. Do not make a public bypass link.

```powershell
node --env-file=.env.westcose-preview.local scripts/check-design.mjs http://127.0.0.1:3423
node --env-file=.env.westcose-preview.local scripts/check-design-browser.mjs 3423
node --env-file=.env.westcose-preview.local scripts/check-design-browser.mjs 3423 --motion
$site = Get-Content -LiteralPath output/recovery/design.txt -Raw
$oidc = Join-Path $site '.env.local'
node --env-file=.env.westcose-preview.local --env-file=$oidc scripts/check-design.mjs https://westcose-designs-8kcvr9dko-westcoselabs.vercel.app
```

### Cutover

- Confirm the domain assignment, canonical HTTPS host, current DNS zone export and rollback deployment. Record browser evidence and outstanding real-device checks separately. Check mobile Safari and Android Chrome on real devices, including scrolling, filters, service galleries, navigation, text, call, email and form input.
- Generate the approved package again. Apply the [production settings](launch-record.md#repeat-a-release) at build time and runtime for this deployment only. The release checker must pass during the production build. Keep preview builds private, with indexing and analytics disabled.
- From the generated site directory, verify the linked project under `westcoselabs/westcose-designs`. Stage with `vercel deploy --prod --skip-domain --archive=tgz --scope westcoselabs`. Keep automatic domain assignment off. Use the unique deployment URL and confirm it is the same project. Run `node --env-file=$oidc scripts/check-design.mjs $deploymentUrl --staged-production` from the repository root. Verify all 54 sitemap entries, structured data, media, contact delivery and alias responses. Vercel-generated addresses must remain protected.
- Promote the tested deployment. Confirm both custom domains point to its exact ID. Check Vercel's live [assigned records](https://vercel.com/westcoselabs/westcose-designs/settings/domains) before changing only the website A and www CNAME at the current DNS host. Keep Google verification in place. The old root TTL was four hours. Confirm Bluehost DNS service continues with the domain registration even though web hosting ended. Review the legacy SPF `a` mechanism and cPanel, FTP and webmail aliases separately because they follow the root. A nameserver migration or deletion of mail records requires its own change and backup.
- Confirm HTTPS on both names, canonical apex redirects, crawlability and a successful brief. From the repository root run `node scripts/check-design.mjs https://westcosedesigns.com --all-media`. If there is a site-wide routing, indexing or contact failure, restore the tested Vercel fallback and verify the six established paths. Leave DNS pointed at Vercel.
- Only after public checks pass, record the recovery timestamp, submit [the sitemap](https://westcosedesigns.com/sitemap.xml) in [Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Awestcosedesigns.com) and inspect the homepage, Website Design, Logo Design, Illustration, Portfolio and Contact. Keep the suspension crawl, actual recovery and later releases as separate events.

### First 90 days

Check HTTPS, sitemap processing, Googlebot and contact delivery during the first 24 hours. For days 2–7, check indexing and selected canonicals daily. Separate the expected merchandise retirements from lost service pages. During days 8–30, compare complete weeks of Bakersfield queries and the six established landing pages against the pre-outage baseline. Record qualified design briefs and Labs website referrals separately. For days 31–90, compare complete 28-day periods by device and page. Start with website design's high impressions and low clicks, then expand approved examples, article-to-service links and client project stories where they answer actual search questions. Record search performance and inquiries before each change. Rankings can move during recovery even with the same URLs.
