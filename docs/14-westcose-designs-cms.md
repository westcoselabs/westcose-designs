> Current decision, 13 November 2026: Sanity setup is superseded. Phase 5 uses versioned local content; a custom editor backed by Neon Postgres is Phase 9, after launch/stabilization. CMS integration is no longer a prerequisite for content expansion or launch. See [doc 15](15-westcose-designs-phase5-and-neon.md). The older CMS details below are historical reference.

# WestCose editorial system — Phase 4

Implementation checkpoint, 13 November 2026. The owner authorized this phase after the four-proof review checkpoint. This does not approve individual assets for public distribution.

## What is implemented

The four proofs now use a shared content adapter and reusable project/service renderers. The same structured model handles Greenfield, World, the five visual projects and Brand Identity. The approved homepage remains outside this system.

- `lib/content/model.ts`: runtime-validated project, service, artwork, SEO and editorial-section contracts.
- `lib/content/repository.ts`: one request-deduplicated source for pages, metadata, collections and relationships. Choose fixtures or Sanity explicitly. A CMS connection failure does not silently substitute fixtures.
- `lib/content/publication.ts`: the publication gate. Documents must be approved, not drafts, and every nested asset—including social imagery and motion—must be approved and available through public delivery. Protected review media never becomes public merely by changing a document's status.
- `components/interior/content-project.tsx`, `content-service.tsx`, `content-sections.tsx`: code-owned compositions and modules. There are no CMS fields for arbitrary CSS, animation timings or scripts.
- `studio/`: a separate Sanity Studio with its own dependencies and build. Its editor code is not included in the website bundle.
- `lib/content/public-manifest.ts`: the approved inventory for later sitemap and capabilities-PDF integration. The current public sitemap still contains only the homepage; launch activation is a later phase.

Studio offers feature and visual-project collections, service documents, image provenance and approval, SEO fields, structured credits, related-work references, demonstrations, galleries, process and FAQs. The Publish action remains disabled while the document or its assets are unapproved. The website independently applies the same requirement, so a write through Sanity's API cannot bypass it.

The existing World video and pier model remain protected review assets. Their captions and placement are editable; migrating them to approved public storage belongs to the premium/release work. No game runtime or additional original client files were imported.

## Configuration still required

No live Sanity project, dataset or read/write token was configured in the repository at this checkpoint. A read-only CLI project-list attempt did not establish account access. No remote project was created, no seed was applied and no content was published. The Studio schema/build and adapter are verified locally; a real editor-to-preview session remains the phase exit requirement.

Use Node 22.12 or later; the current machine uses Node 24. The website and Studio have separate lockfiles.

```powershell
npm ci
npm ci --prefix studio
```

Choose the new or existing WestCose Sanity project, then configure an account-protected editorial dataset. Keep draft/review material private. Add the actual Studio origin to the project's CORS configuration; local Studio runs at `http://127.0.0.1:3333`. Do not buy or upgrade a plan as part of this setup without a separate decision.

Populate root `.env.local` from `.env.example`:

| Variable | Purpose |
|---|---|
| `WESTCOSE_CONTENT_SOURCE=sanity` | Switch the adapter after configuration/import; leave `fixtures` until then. |
| `SANITY_PROJECT_ID`, `SANITY_DATASET` | The actual project and dataset. |
| `SANITY_API_READ_TOKEN` | Server-only token with access to published documents and drafts in that dataset. |
| `SANITY_API_WRITE_TOKEN` | Only needed when explicitly applying the seed; the website never reads it. |
| `SANITY_PREVIEW_SECRET` | Independent random secret of at least 32 characters for editorial draft access. |
| `SANITY_REVALIDATE_SECRET` | A different random secret of at least 32 characters, shared with the webhook. |

Set `studio/.env.local` from `studio/.env.example`: project ID, dataset and `SANITY_STUDIO_PREVIEW_ORIGIN`. Only these non-secret settings enter the Studio bundle. Do not use `NEXT_PUBLIC_` or `SANITY_STUDIO_` prefixes for tokens or secrets. Configure credentials locally or through the host's environment settings, never through chat or tracked files.

For a hosted review deployment, retain `WESTCOSE_INTERIOR_PREVIEW=1`, its Basic-auth username/password and `SITE_INDEXABLE=0`. Missing preview credentials fail closed. Basic auth protects HTML and private media. An editorial session additionally selects the draft perspective; it does not replace deployment access protection.

## Prepare and import the reviewed starting material

```powershell
npm run cms:seed
```

This writes a reviewable NDJSON file to `scrollcraft/builds/interiors/qa/cms/seed.ndjson` and performs no remote mutation. It contains 17 draft documents: seven projects, the complete Brand Identity service and nine incomplete service records for taxonomy/relationships. Incomplete services do not become page routes or artificial portfolio counts.

Once the intended project/dataset and write token are configured:

```powershell
npm run cms:seed -- --apply
```

The script creates only missing drafts. It checks both published and draft IDs and preserves either existing version. It never overwrites an author's work, publishes documents or uploads images. IDs and array keys are deterministic so a repeated import is stable. Keep initial imports separate from later editorial migrations.

`content/editorial-fixtures.json` is the local fallback source until Sanity is selected. It contains the prepared proof copy and safe media URLs, not original filesystem paths. The review catalog contains only selection IDs and labels. Its server-side resolver retains the private filesystem manifest outside page payloads.

## Artwork workflow

Sanity's ordinary dataset asset uploads are publicly accessible on its CDN even when the dataset is private. That is why the seed references the protected review library instead of uploading its images. Existing homepage brand boards retain their already-public repository delivery. [Sanity asset management](https://www.sanity.io/docs/content-lake/manage-assets)

For each new image:

1. Review the actual asset, role, attribution and rights to publish.
2. While pending, use a registered protected review asset. An unfamiliar path or URL is rejected by the adapter.
3. After approval for public distribution, choose **Approved public Sanity image**, mark that asset approved and upload/select its optimized derivative. The upload field stays hidden before approval.
4. Complete alt text, caption and provenance. Supported public formats are PNG, JPEG, WebP and AVIF.
5. Review the complete document before marking its editorial status approved.

Do not upload private source documents or confidential images into ordinary Sanity dataset assets. Private delivery through a different storage service or Sanity Media Library signed URLs would be a separate integration, not a property of this adapter. [Sanity asset visibility](https://www.sanity.io/docs/media-library/asset-visibility)

## Editor preview

```powershell
npm run dev -- --hostname 127.0.0.1 --port 3011
npm run studio:dev
```

Sign into Sanity Studio with the intended account. Open **Greenfield**, **Vested Clothing Co.**, or **Brand Identity & Development**, edit a sentence, and use **Open private preview**. The action opens `/preview/?type=project&slug=greenfield` or the equivalent service selector. The URL contains no credential.

The preview form sends the password by same-origin POST. The server validates the destination, enables Next Draft Mode and issues a signed, HttpOnly, one-hour editor cookie. The read token stays on the server. Draft queries bypass the content cache and use Sanity's `drafts` perspective. The page shows an **Exit draft preview** action; exiting removes both editor-session and Draft Mode cookies. [Sanity perspectives](https://www.sanity.io/docs/content-lake/perspectives), [Next Draft Mode](https://nextjs.org/docs/app/api-reference/functions/draft-mode)

Outside an authenticated draft session, the Sanity adapter uses the published perspective and applies the editorial/asset gate. A fully valid but unapproved document still remains absent. Incomplete records are omitted with a private validation issue; they do not break other valid projects. Duplicate canonical slugs are treated as a configuration error.

When using local fixtures, the existing four proofs remain available without a CMS account. That mode does not demonstrate a live Sanity connection.

## Signed publication webhook

Create a webhook in the intended project/dataset for create, update and delete, with draft and version events disabled:

- URL: the configured preview/production origin plus `/api/cms/revalidate/`.
- Method: POST; JSON body.
- Secret: the matching `SANITY_REVALIDATE_SECRET`.
- Filter: `_type in ["project", "service"] && !(_id in path("drafts.**")) && !(_id in path("versions.**"))`.
- Projection:

```groq
{
  "projectId": sanity::projectId(),
  "dataset": sanity::dataset(),
  "id": coalesce(after()._id, before()._id),
  "type": coalesce(after()._type, before()._type),
  "beforeSlug": before().slug.current,
  "afterSlug": after().slug.current
}
```

Confirm this projection in Sanity's webhook preview before enabling delivery. The handler bounds the raw body, verifies its signature and five-minute freshness window, checks project/dataset, and constrains route types/slugs. Unsigned, tampered, stale or cross-dataset requests are rejected. Draft/version events are ignored. The exact POST webhook route is exempt from preview Basic auth because it authenticates through the signature; other preview routes retain their existing protection. [Sanity webhook practices](https://www.sanity.io/docs/content-lake/webhook-best-practices)

Accepted events immediately expire the shared published-content cache and invalidate affected old/new URLs, the portfolio/services indexes, the interior layout, capabilities route and sitemap. This also handles unpublishing, approval revocation and removed relationships. Public content otherwise has a five-minute cache expiry. All dependent interior pages read the same collection; the homepage remains outside this invalidation. [Next revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)

## Validation and phase exit

```powershell
npm run lint
npm run typecheck
npm run build
npm run test:interiors
npm run studio:typecheck
npm run studio:verify
node scripts/verify-production-gates.mjs
```

`studio:verify` extracts and builds the actual schema with explicit offline test identifiers. It does not create an account/project, sign in, deploy a Studio or validate a remote dataset. Desktop/phone captures after the content refactor are under `scrollcraft/builds/interiors/qa/phase4/`.

The contract suite covers draft imports, editable copy, invalid/incomplete content, nested asset approval, private-note stripping, public inventory, expiring preview sessions, canonical destinations, signed webhooks, rename/delete targets and bounded request bodies. Browser checks continue to cover the four proofs, contact fallback and interactive controls. Actual email delivery is still a later release check.

At this checkpoint, all 21 tests pass, along with lint, the website TypeScript check/build, the Studio TypeScript check and offline schema/build verification. Production access tests verify the editor-cookie exchange and signed webhook handler on local production servers. The website's production dependency audit reports zero vulnerabilities. A scan of browser bundles found no private source-path/hash markers, and the protected homepage files match the phase-start hashes.

Before marking Phase 4 complete, verify these against the real account:

- Import and edit the feature, visual project and service in Studio; confirm those edits in private draft preview.
- Confirm an ordinary viewer cannot retrieve their drafts, review media or private notes.
- On an isolated content test record with approved assets, verify publish, edit, unpublish and approval revocation refresh the expected relationships and routes. Do not publish client material merely to exercise this test.
- Confirm actual webhook delivery, editor roles, dataset access and deployed preview protection.

High-severity findings introduced by the Studio CLI's transitive YAML/TOML dependencies were removed with scoped compatible overrides. Remaining moderate development/Studio-tool findings should be reassessed before deployment; no forced major downgrade was used. The Studio has a separate dependency tree from the website.

The phase-start snapshot of the existing working tree is `.git/westcose-baselines/phase4-start/`. It includes 177 file hashes and copies. Do not restore it over subsequent owner edits without comparison.
