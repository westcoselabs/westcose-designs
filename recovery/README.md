# WestCose Designs recovery release

Keep this smaller build available for rollback. The [full Next.js redesign](../seo/phase-2-launch.md) is the first choice for the domain. Use `npm run design:package` for the full site. The commands below reproduce the smaller fallback only.

## Review the Greenfield revision locally

Run `npm run design:package -- --review` for a private check of the four studies, media fingerprints, directory, sitemap and redirects. The report goes to `output/recovery/greenfield-review.json`. This check leaves the release pointers and earlier selections in place.

The revised design requires a separate selection. After the owner reviews the proposed stories and clears the artwork for publication, use the existing one-time `npm run design:package -- --record-selection` workflow to pin `recovery/greenfield-selection.json`. Inspect the new package locally before deployment. Keep the earlier recovery package for rollback. The source revision immediately before the four-study change is `5150e90`.

## Reproduce the approved release

Use Node 24 with the repository's locked npm dependencies and full Git history including the reviewed project revision `d23efb1`. From the repository root, run the following in PowerShell.

```powershell
npm ci
npm run recovery:package
$site = Get-Content -LiteralPath output/recovery/candidate.txt
Push-Location -LiteralPath $site
npm ci
npm run build
npm run start -- -H 127.0.0.1 -p 3406
```

In another terminal at the repository root, run `npm run recovery:check` and `node node_modules/@playwright/test/cli.js test --config recovery/playwright.config.ts`. Install the Playwright Chromium test browser if needed. The tests verify both the public hostname and the staging indexing restriction. To check the real public domain after DNS propagation, run `npm run recovery:check -- https://westcosedesigns.com`.

The package script writes a new isolated directory on each run. Use the latest candidate. Do not include its parent directory or any files under `output/recovery` in Git. Keep inspection reports and the per-file source receipts private. The package contains only the approved projects, required components, public images, fonts, site routes, configuration and build dependencies. It has no order database, CMS draft endpoints or contact submission API.

## How portfolio approval works

[Owner selection](approval.json) fixes 27 project slugs and the three missing audience assignments. [Selection fingerprints](selection.json) bind the reviewed pages, directory, 26 related pieces and public media bytes to this version. The standalone stories use the seven newer presentations in the work preview. Artwork from a linked piece appears under the corresponding core project. The rest of the preview is excluded. WestCose Illustration is listed directly.

The build checks media against the recorded output hashes or original reviewed Git blobs. It classifies owner-supplied exports with previously unspecified authorship as sourced, keeps existing credit and provenance information, and validates the published stories using the shared document checks. If reviewed content changes, inspect the selection and artwork changes before recording a new snapshot. The one-time `--record-selection` switch refuses to replace an existing fingerprint file.

## Deployment and rollback

Use the existing [WestCose project](https://vercel.com/westcoselabs/westcose-designs) under the team `westcoselabs`. Leave automatic production domain assignment disabled. Only deploy the candidate folder above. Check `vercel project inspect westcose-designs --scope westcoselabs` and the linked project identity before deploying.

```powershell
Set-Location -LiteralPath $site
vercel link --project westcose-designs --scope westcoselabs --yes
vercel deploy --prod --skip-domain --archive=tgz --scope westcoselabs
```

Check the resulting protected production build at its unique URL. Verify the homepage, contact methods, sitemap, legacy aliases, old product status and project stories before promoting that exact build. Standard Vercel-generated addresses must stay protected or noindex. Use the existing authenticated Vercel session for review. A Vercel CLI curl check can create a persistent automation bypass on first use. Revoke any temporary access introduced for testing.

Promote the tested deployment using the dashboard or `vercel promote <deployment-url> --scope westcoselabs`. Keep the previous verified recovery deployment available to promote again if contact, indexing or routing breaks. Pointing back to the suspended host would restore the outage. No second DNS migration is necessary when the finished redesign replaces this site.

See the [recovery log](../seo/phase-1-recovery.md) for the hosting checks and Search Console monitoring schedule.
