# Legacy shop retirement — owner decision

Recorded 13 November 2026, America/Los_Angeles.

Asked which old WestCose products or collections would return, the owner answered **“None.”** This settles the previously pending returning/retired classification for the old shop. The future `/shop/` information page remains; no new product range, stock availability or reopening date is inferred.

The 87 previously pending commerce URLs in `migration-map.json` now receive **410 Gone**: 40 named products, 13 dated/named collections, six department/landing pages, two stock-status filters and 26 associated tag archives. No legacy URL is redirected to an unrelated new-store page. Existing confirmed service redirects, the shop bridge, past-order support and earlier removals retain their decisions.

The two observed `/wp-content/uploads/2024/09/Summer-2024-web-*.webp` URLs are **not** commerce pages. Both original URLs returned HTTP 200 image/webp and were visually inspected: existing WestCose T-shirt mockups. Exact copies are now preserved at the same paths, with source responses, dimensions, byte counts and SHA-256 hashes in `legacy-media-manifest.json`. Their preservation does not relist either retired product. The source/target backlink export, Image-search evidence and URL-level 404 evidence remain outstanding; this decision does not certify that the URL inventory is complete.

These changes are local migration configuration. The existing live WordPress site and DNS have not been changed. During the protected preview, authentication still precedes migration responses. At cutover, retired URLs return their real 410 status with useful support/navigation instead of a generic 200 page or homepage redirect.
