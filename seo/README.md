# SEO migration workspace

Start with the [full Next.js launch](phase-2-launch.md). The [December recovery log](phase-1-recovery.md) contains the Search Console baseline. The [interim release guide](../recovery/README.md) describes the rollback build. Earlier WordPress plans below are historical.

This directory holds the working evidence for the WordPress-to-Next.js migration.

- [Legacy URL inventory](legacy-url-inventory.md): preserved pages, commerce transition, media review and remaining cutover checks.
- [Search baseline](search-baseline-2026-11-13.md): supplied Search Console and Analytics figures, periods and interpretation limits.
- [Backlinks and site audit](backlinks-and-site-audit-2026-11-13.md): Semrush findings and the owner's clarification about possible paid links and a clear Manual actions report.
- [Readiness review](../docs/12-westcose-designs-readiness-and-premium-additions.md): build readiness, remaining evidence and presentation additions.

The [exact migration map](migration-map.json) contains 124 observed/known URLs with no pending decisions. The owner confirmed none of the old products or collections will return; [87 formerly pending commerce URLs](commerce-retirement-2026-11-13.md) now have 410 decisions. Two observed old images are preserved unchanged at their existing paths, recorded in [the media manifest](legacy-media-manifest.json). [The captured sitemap URLs](source-sitemaps-2026-11-13.json) and supplied Search Console export provide the source list. Source/target backlinks, Image search, public uploads/downloads and URL-level not-found visits still need reconciliation. No disavow file has been created. [Phase 7](../docs/17-westcose-designs-phase7-release-verification.md) documents the guarded cutover sequence.

The [decision sheet](../output/release/migration-decisions.md) separates the two preserved images from the 87 confirmed commerce retirements, with observed Web-search counts. Regenerate it with `npm run release:review`. The exact migration map remains authoritative, and missing export rows are not treated as evidence of zero value.
