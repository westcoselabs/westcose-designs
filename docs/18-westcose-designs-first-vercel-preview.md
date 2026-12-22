# First Vercel preview

Owner update, 13 November 2026: there is no Vercel project for this site yet. The next hosting milestone is a private preview on a generated Vercel URL. The existing WordPress domain and DNS stay in place until the recorded public cutover.

## Prepared configuration

- Suggested project name: `westcose-designs`, subject to availability in the connected account/team.
- Framework: Next.js. Project root: the repository root, not `studio/`.
- Build: `npm run build`, already recorded in `vercel.json`; this runs the release prebuild guard.
- Node: use a host-supported version satisfying the repository's `>=22.12.0` requirement. The local checks used Node 24.
- Source: the current reviewed workspace contains uncommitted work. Do not import the remote GitHub default branch and assume it matches this candidate. `npm run release:package` now captures the exact current application into a separate candidate, with per-file SHA-256 hashes. The package and `.vercelignore` include only runtime/build sources, public assets, selected private proof derivatives, the review PDF and the release/migration contracts. Client archives, design sources, SEO exports, review reports, credentials and dependency/build caches are excluded.
- Access: configure the app's preview credentials before the first deployment. Native Vercel deployment protection may also apply depending on the account configuration; verify both anonymously and through the intended review path.

Set these values for the preview environment before deploying:

| Variable | Value |
|---|---|
| `WESTCOSE_CONTENT_SOURCE` | `local` |
| `WESTCOSE_INTERIOR_PREVIEW` | `1` |
| `WESTCOSE_PREVIEW_USER` | A dedicated review username |
| `WESTCOSE_PREVIEW_PASSWORD` | A unique strong password, stored privately |
| `WESTCOSE_INTERIOR_PUBLIC` | `0` |
| `SITE_INDEXABLE` | `0` |
| `WESTCOSE_ANALYTICS_ENABLED` | `0` |
| `WESTCOSE_SPEED_INSIGHTS` | `0` |

Resend credentials are not needed to view the design. Leave delivery unconfigured until the actual sending domain and inboxes are confirmed; the brief will retain entered answers and show its existing unavailable-service state. No Sanity or Neon setup is needed for this preview. Do not enable a paid plan, buy a domain or alter DNS as part of project creation without the owner's direction.

## Prepared source candidate

Run `npm run release:package` from the repository root. `output/release/preview-package.json` records the candidate's `site` directory and sibling `manifest.json`. Both live under `.git/westcose-preview-packages/`; they are local preparation artifacts, not public URLs. A candidate includes current uncommitted application changes. It contains selected private media because the authenticated preview serves them; it does not contain the source client archive.

Before uploading, run `npm run release:package -- --check MANIFEST` from the repository root using that exact manifest path. This rejects changed workspace or package bytes. A source change requires a new candidate and appropriate verification. Keep local environment files out of the package and configure preview values in the host before deployment. A successful local build does not establish that the remote environment or access protection is configured.

The isolated build found that the homepage imported `hero4.png` from the source archive, with a Windows/Git directory-casing mismatch. The exact approved image bytes are now copied to `public/experience/hero/coastal-hero-desktop.png`, and its one import points there. This removes the runtime archive dependency without moving or changing the source artwork. The homepage artwork, layout and motion are unchanged; the entire source archive remains excluded from deployment.

From the candidate's `site` directory, a fresh dependency install and `npm run build` verify that no omitted archive or report is required. The package deliberately carries only the build's release-check script; development, asset-authoring and other release tools are run from the original repository. Deploy the candidate directory only after connecting the intended account and configuring its private-preview environment. Keep its manifest outside the upload root as the record of the submitted source.

The upload allowlist follows [Vercel's `.vercelignore` documentation](https://vercel.com/docs/deployments/vercel-ignore). It is an upload boundary, not a substitute for runtime authentication or the release gate.

## December 22, 2026 update

The [protected redesign](https://westcose-designs-pcklogoks-westcoselabs.vercel.app) now runs in Preview under the existing westcoselabs/westcose-designs project. The production environment serves a separate [recovery release](../recovery/README.md). Automatic production domain assignment is disabled. Do not promote the full redesign while its release checks are pending.

Vercel team sign-in and the application's reviewer login are both required. The local review login is in the owner's ignored `.env.westcose-preview.local` file. Keep it private. For the hosted check, use the linked candidate's local development token and the exact generated preview URL. From the workspace root in PowerShell run

```powershell
$site = (Get-Content -LiteralPath output/release/preview-package.json -Raw | ConvertFrom-Json).site
$oidcFile = Join-Path $site '.env.local'
node --env-file=.env.westcose-preview.local --env-file=$oidcFile scripts/check-hosted-release.mjs --vercel-preview --mode preview --url https://westcose-designs-pcklogoks-westcoselabs.vercel.app
```

Refresh the short-lived development login in the linked candidate directory when it expires. The old PDF endpoint now returns 410. Review the current HTML page at /capabilities/. See the [recovery log](../seo/phase-1-recovery.md) for results.

## Original connection notes before deployment

A Vercel plugin was found and suggested in chat. The stored local CLI token could not read the account, current team or projects (403 responses); no project, environment variable or deployment was created. Connect the intended Vercel account/team before continuing hosting work. Do not paste access tokens or passwords into chat.

Once connected:

1. Inspect the available account/team and existing project names, then create or select the intended project.
2. Configure private-preview environment values, prepare the exact reviewed source candidate, and verify its manifest against the current workspace.
3. Deploy to a generated preview URL and inspect build/runtime logs. Keep custom-domain attachment and public indexing off.
4. Run `npm run release:hosted -- --url https://PREVIEW-URL --mode preview` with credentials supplied privately through the environment. Confirm anonymous requests cannot read pages, media or the PDF.
5. Review desktop/phone layouts on the actual host, repeat the loading checks, and then configure and explicitly test delivery. Record evidence in Phase 7; do not mark public release approved merely because the preview deploys.

Vercel references: [link a local project](https://vercel.com/docs/cli/link), [preview deployment](https://vercel.com/docs/cli/deploy), and [environment configuration](https://vercel.com/docs/cli/env).
