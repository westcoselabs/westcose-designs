# WestCose Designs implementation rollout

Updated 13 November 2026. This records the owner-approved rollout and the current implementation checkpoint. Docs 08–12 continue to define scope, art direction, voice and motion budgets.

## Release decisions

- One complete public launch: ten services, eight features, 23 visual projects, three industry pages, four articles and the supporting business pages. Owner update, 14 November: 31 projects after authorship exclusions and ten client additions; nine priority clients lead in iCloud modification-date order. See doc 19. Add Garces only after attribution review. `content/launch-scope.json` is the executable scope record.
- Full premium shortlist: M25–M30, G1–G3, restrained interior navigation polish and optional fine-pointer labels. No expansion of the pin or WebGL budgets.
- Owner update, 13 November: none of the old products or collections will return. The 87 previously pending commerce URLs now receive 410; unknown URLs receive 404. The new `/shop/` information page remains. Two observed old images are preserved byte-for-byte at their existing URLs. See the [retirement decision](../seo/commerce-retirement-2026-11-13.md). This supersedes the earlier returning-product holding-page proposal for these URLs.
- Homepage scenes, styling and behavior remain locked. The authorized metadata, footer-copy and Shop-link exceptions were applied in Phase 7; no other homepage design change was made.
- Owner update, 13 November: continue Phase 5 from versioned local content. A custom editor backed by Neon Postgres moves to Phase 9, after launch and stabilization. Sanity setup is no longer a dependency or a launch requirement. Preserve the existing content contracts and publication controls for the later migration.

## Phases and current status

| Phase | Work and exit gate | Status |
|---|---|---|
| 1. Baseline and isolation | Preserve current work; capture desktop/phone baselines; isolate interiors and protect previews. Homepage matches except for approved changes. | Local checkpoint, screenshots, route group, access protection and route-aware navigation implemented. Remote preview deployment remains pending. |
| 2. Evidence preparation | Asset-level selection and provenance for 24 projects; final legacy URL decisions, including returning/retired products. Four proofs have usable source material. | Proof asset selection implemented. The 24-project review queue is initialized; the full content and migration inventory remains open. |
| 3. Four proofs | Portfolio, Brand Identity, Greenfield and World, built with typed review fixtures. Review opening, middle and close at desktop and phone sizes. | Owner authorized proceeding to Phase 4. Asset publication review remains separate and pending. |
| 4. Shared kit | Extract reviewed patterns and a source-independent content model; keep private previews and publication gates. | Shared renderers and local contracts implemented. The offline Sanity experiment is retained for reference; its live-account checks are superseded. |
| 5. Complete content | Remaining services, projects, business pages, PDF, three sectors and four articles, authored in versioned local files. Approved copy/media and complete SEO relationships are the release gate. | Private implementation: ten services, eight features, 23 visual projects, three industries, four articles, business pages and a six-page PDF. One school project is held for attribution; copy/media approval and real delivery remain open. See doc 15. |
| 6. Full premium pass | Finish M25–M30 and G1–G3; navigation polish; final type, crops, spacing and responsive composition. | Implemented for private review: complete interaction shortlist, artwork comparison, halftone study, film accent, actual topology reveal and interior navigation polish. See doc 16 for verification and review locations. |
| 7. Release verification | Production performance, accessibility, content, migration, delivery and analytics checks; backup/rollback; final owner preview; coordinated cutover. | Local release tooling, content review and isolated preview packaging implemented. Owner curation sets a 31-project scope and retirement of all old commerce content; all 122 known URLs have decisions. Cutover still requires content/asset approval, complete URL evidence, host/delivery configuration, device/performance checks and final approval. See doc 17. |
| 8. Stabilization and shop | Immediate technical review, then 7/28/90-day evidence reviews. Direct equivalent redirects when the new shop opens. | Pending launch. |
| 9. Custom content studio | Build a private editor backed by Neon Postgres; migrate local content without changing routes or presentation. Prove draft/revision/approval/publish, rollback, access control and backup restoration before switching the live reader. | Planned; no database or paid services provisioned. See doc 15. |

Asset and migration research may proceed alongside the proofs. Bulk production does not proceed until the four compositions are reviewed together. Publication approval is separate from composition approval.

The owner authorized Phase 4, then explicitly deferred the CMS in favor of a later custom Neon implementation and instructed Phase 5 to proceed. [Doc 14](14-westcose-designs-cms.md) remains the historical Sanity implementation record; its setup instructions are inactive. [Doc 15](15-westcose-designs-phase5-and-neon.md) is the current content and CMS decision. Neither instruction is approval to publish.

## Review the implemented proofs

Run `npm run dev -- --hostname 127.0.0.1 --port 3011`.

| Proof | Local URL | Review focus |
|---|---|---|
| Portfolio | http://127.0.0.1:3011/portfolio/ | Ink register, offset feature pair, plates/index views, AND filters, browser history and empty state. Twenty-three current review projects; one school attribution hold, with no artificial 24-project count. |
| Brand Identity | http://127.0.0.1:3011/services/brand-identity/ | Paper opening, deliverables, five user-selected demonstrations from distinct named projects, real case link, process and FAQs. |
| Greenfield | http://127.0.0.1:3011/portfolio/greenfield/ | Original district seal/signatures, factual annotations, six complete school marks, role/scope and credits. No client performance claims. |
| World | http://127.0.0.1:3011/portfolio/westcose-world/ | Labeled promotional opening, actual capture reel, original artwork, four sign stages, on-demand model, interface evidence and source credits. |

The existing homepage work is backed up under `.git/westcose-baselines/20261113-141100/`, with hashes and the pre-edit git status for 65 previously changed/untracked files. Do not restore that checkpoint over subsequent owner work without comparing it first.

Review captures and test reports live in ignored `scrollcraft/builds/interiors/qa/`. `proofs/four-proofs.png` compares the desktop openings; `proofs/` also contains desktop and phone opening, close and full-page captures. The deterministic reduced-motion homepage opening, Scene 03 and Scene 07 captures matched pixel-for-pixel at 1440px and 390px after the initial implementation/dependency update. Animated captures vary with timing and need visual interpretation; this is not a claim of pixel identity for animation.

## Implementation contracts

- `lib/interior/routes.ts` owns canonical routes and service slugs. HTML paths use trailing slashes. The legacy redirect map will be introduced only with verified launch mappings.
- `lib/content/model.ts` and `lib/content/repository.ts` now own the structured content contract and source adapter. `lib/content/publication.ts` gates pages, relationships and the public manifest. Every fixture remains `review`; Sanity publishing alone cannot bypass asset approval.
- `content/proof-media-manifest.json` records selected sources, SHA-256 hashes, dimensions, derivative sizes and provenance. `content/proof-motion-manifest.json` records the model/reel sources and transformations. Neither is a public content payload.
- Selected review media lives outside `public/`. The allowlisted API routes return 404 unless preview access is enabled. Ordinary production builds also block proof HTML at the proxy, before page execution.
- A hosted preview requires `WESTCOSE_INTERIOR_PREVIEW=1`, `WESTCOSE_PREVIEW_USER` and `WESTCOSE_PREVIEW_PASSWORD`. Access protection applies to the entire deployment, including private media and APIs. Missing credentials fail closed.
- `SITE_INDEXABLE=1` is reserved for the verified cutover. Preview headers and metadata remain noindex. The current sitemap contains only the homepage.
- The dedicated brief reuses the existing schema and endpoint. Four project types were added without removing existing values. Known service slugs preselect the matching value; unknown values remain open. Existing homepage mailto actions are retained.
- The artwork inspector uses native dialog/focus behavior, demand-loaded full artwork, loading/failure feedback and a direct original-image link. Phase 6 retained this implementation without adding a zoom dependency. No Pencil extension source or third-party registry styling was copied.
- Video and model source URLs attach only after activation. The 9.8-second reel is a silent, trimmed derivative of the actual Labs walkthrough. The model is the existing packaged pier sign, not the complete game runtime.
- The viewer aborts loading on unmount, pauses offscreen and disposes controls, textures, geometry and renderer resources. It offers keyboard-accessible rotation, wireframe and reset controls.

## Validation and remaining release work

Current Phase 6 checkpoint: production build, lint, TypeScript, 33 tests and production access gates pass. See doc 16 for the premium interaction pass and doc 15 for the expanded content inventory, six-page PDF, selected media, school-attribution hold and the later Neon CMS phase. The older Phase 4 results below remain the historical baseline.

Commands: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:interiors`, `node scripts/verify-production-gates.mjs`, `node scripts/capture-interior-proofs.mjs`.

Phase 4 checkpoint results: lint, TypeScript, production build and all 21 Playwright checks pass. Production access checks pass: ordinary production hides proof pages/media; configured preview requires authentication, serves private media and excludes proofs from the sitemap. Editorial preview requires a same-origin POST and secret; the signed webhook is verified independently of Basic auth. Studio types and the offline schema/build are checked separately. The file-hash comparison preserves every pre-existing homepage scene/style/Pencil change; the existing footer retains its Phase 3 route-aware interior links.

The automated suite covers rendering, canonical/noindex state, phone overflow, filter history, inspector demand loading/focus, tab keyboards, lazy video/model loading, viewer teardown, form preselection/failure retention, media ranges, contact POST normalization and publication rules. Automated axe checks found no violations within the main content of the four proofs and brief page under the WCAG 2 A/AA and 2.1 AA tags; this is not a full accessibility audit. With JavaScript disabled, the portfolio renders and filters through a native GET form, all demonstration steps remain readable, and the brief disables submission with an email fallback. Contact delivery is mocked in browser tests; no email is sent by the suite. Real inbox delivery, real-device Safari, field performance and final launch crawling remain release checks.

The dependency audit found pre-existing critical Next.js advisories. Next/eslint-config-next were updated to 16.4.6, Zod to 4.6.7, the asset CLI to 4.5.1 and the nanoid override to 3.3.20, with compatible transitive fixes. The production audit reports zero vulnerabilities. Ten moderate development-tool dependency findings remain; a forced CLI downgrade was not applied. Reassess those dependencies before release.

No `.env.local` or Vercel project configuration was present at this checkpoint. Hosted preview access, delivery credentials, GA4 and Speed Insights still need configuration in their implementation phases. CMS credentials are deferred to Phase 9. Local access protection tests do not establish that a remote deployment is configured.

Phase 7 adds a checked local release path and an explicit Vercel build command, but no project linkage or remote credentials. [Doc 17](17-westcose-designs-phase7-release-verification.md) and `output/release/readiness.md` are the current cutover record; the earlier checkpoints above remain historical results.

The [owner decision packet](../output/release/owner-review.md) now groups the remaining commerce, content and attribution decisions. Regenerate it with `npm run release:review`; it records evidence without granting approval. `npm run release:package` prepares a hash-verified source candidate for the first protected hosted preview, excluding private archives and business exports. These are Phase 7 preparation steps, not completion of the public cutover.

Before public cutover: finish asset approvals and copy, the capabilities PDF, all launch routes, the URL-level migration map and media inventory, product return/retirement classification, actual email delivery, analytics, security headers and rollback rehearsal. A CMS is not a launch prerequisite. Possible paid backlinks require actual referring/target URL evidence; no disavow file has been created or submitted.
