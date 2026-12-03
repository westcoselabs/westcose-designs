# Backlinks and site audit — westcosedesigns.com

**Taken:** 13 November 2026, from the Semrush exports in `docs/semrush/`.
**Read with:** [`search-baseline-2026-11-13.md`](search-baseline-2026-11-13.md) and [`legacy-url-inventory.md`](legacy-url-inventory.md).

**Owner clarification, 13 November 2026:** paid backlinks or an SEO package including link building: **yes or possibly**. Search Console Manual actions: **No issues detected**, as reported by the owner. This supersedes the earlier assumption that the links were all unsolicited. The source/target backlink export and campaign history have not yet been reviewed.

## Backlinks

### What Semrush reports

| Measure | Value |
|---|---|
| Backlinks analyzed | about 2,010 |
| Referring domains | 1,921 (746 new, 25 broken, 15 lost) |
| Semrush toxic score | 100 out of 100 |
| Domains Semrush marks toxic | 1,870 (97.5%) |
| Potentially toxic | 11 |
| Not toxic | 37 |

The top anchor texts show why:

| Anchor text | Domains |
|---|---:|
| "Premium Link Building Services to Help westcosedesigns.com Websites Rank Higher" | 1,663 |
| "High Quality Dofollow Backlinks DA 50 PA 40 Premium PBN Network Service westcosedesigns.com…" | 78 |
| "Premium High DA Backlinks for westcosedesigns.com to Boost Domain Authority…" | 45 |
| "I will Increase your Domain Authority/Rating from 0-70 in 5 days. WhatsApp Us…" | 7 |
| "westcosedesigns.com" | 121 |
| "West Cose Designs", "WestCose Designs", "westcosedesigns", "Visit website" | a handful each |
| "Westcose Designs Graphic Design Studio Logo Design California" | 1 |

### What it means

- **The anchors suggest a large automated promotional-link pattern.** The 97.5% figure is Semrush's classification, not a manually verified count of harmful links. Possible paid acquisition means we cannot assume the studio had no involvement in any of them.
- **The toxic score is Semrush's measure, not Google's verdict.** Google generally evaluates links itself. Disavowal is considered when substantial artificial links caused, or are likely to cause, a manual action; removal is the first approach for problematic links the owner arranged. A clear report alone does not settle the second condition ([Google guidance](https://support.google.com/webmasters/answer/2648487), checked 13 November 2026).
- **37 non-toxic and 11 potentially toxic domains are tool labels, not a verified count of valuable domains.** Brand anchor text does not prove a homepage destination. The overview contains no source/target URL pairs, so it cannot establish that no additional legacy URL has link value.
- The articles URL is already mapped to `/insights/`. Other destination decisions remain provisional until target URLs are reviewed.

### What to do

1. Record the owner's current **No issues detected** status. Recheck it before cutover; this is a dated observation, not a prediction.
2. Identify any past SEO provider, campaign dates and supplied placement lists. Export source URL, target URL, anchor, link attributes, live/lost status and crawl date. Review relevant placements before recommending removal, qualification or disavowal. This review does not justify a blanket domain list based on the toxic score.
3. **Investigate the 25 domains labeled Broken.** The overview does not establish that 25 WestCose destinations are missing. Distinguish an unavailable referring page from a broken target on this site. Only the latter can be repaired here with restoration or an equivalent redirect. Review active links too, including links to images and downloads ([Semrush Target Pages](https://www.semrush.com/kb/1045-backlink-audit-target-pages)).
4. Assess progress through relevant search traffic and qualified inquiries. Link classifications and authority scores remain diagnostic context.

### Building real links

Search authority for the new pages has to come from links people actually choose to give. Honest options for a studio:

- A voluntary, accurately attributed design credit on a client site when it is useful to visitors; not a required keyword-rich footer link.
- Contextual cross-links between WestCose properties where the destination helps the visitor. Cross-links are navigation, not a guaranteed authority-building tactic.
- The Google Business Profile, local business and creative associations, and directories that actually list design studios.
- Case studies and articles worth citing: the four planned field notes are written from real projects for this reason.

Do not commission links intended to manipulate rankings. Legitimate advertising and sponsorship are separate activities and need accurate link qualification.

## Site audit

Semrush crawled about 98 URLs and checked 50 pages in full.

### Already clean

The supplied crawl reports zero failures for 4xx/5xx, broken internal links and images, duplicate titles/descriptions, mixed content, canonicals, redirect chains and sitemap/robots formatting within its checked scope. This is useful evidence, not a complete health certificate: some checks have zero samples, 36 URLs were blocked, Search Console records a 404 and a 403, and Analytics records 111 not-found views. **The new site must match the successful checks and resolve the separate URL-level findings.**

### Flagged, and what the rebuild does about it

| Issue | Reported failed checks | Response in the new site |
|---|---:|---|
| Low text-to-HTML ratio | 50 of 50 | Server-rendered pages with real copy. Service and case-study pages follow the content contract in doc 11. |
| Low word count | 40 of 50 | Each preserved service page keeps at least the useful content it has now, and adds deliverables, process, proof and questions. No padding to reach a number. |
| Permanent redirects | 150 of 2,019 checks | Export the affected URLs; the aggregate does not identify internal link occurrences. New interior links use final URLs. Locked homepage aliases are a documented exception until link-only cleanup is authorized. |
| Pages with only one internal link | 7 | Service ↔ project ↔ industry ↔ article links, plus breadcrumbs. |
| Blocked from crawling | 36 of 86 checks | Inspect affected URLs; the aggregate does not identify all of them. Reconcile intended utility exclusions with URLs that must be crawled to discover a redirect or removal. |
| Unminified JavaScript and CSS | 103 files | Handled by the production build. |
| No HSTS | 2 | Confirm the host sends a `Strict-Transport-Security` header; add it in configuration if not. |
| Missing h1 | 1 | One h1 per page is part of the page checklist. |
| Disallowed external resources | 39 of 39 checks | Inspect URLs before attributing all failures to WordPress; verify the new site's actual external resources. |
| Resources formatted as page links | 87 of 1,259 checks | Review the affected hrefs and MIME types. A deliberate image/PDF download is not automatically an error. |
| `llms.txt` not found | 1 | Not a launch blocker. Google's AI-search guidance requires no special AI file; prioritize accessible, indexable content ([Google guidance](https://developers.google.com/search/docs/appearance/ai-features)). |

## Google Business Profile

The profile's website link points to `https://westcosedesigns.com/`, the homepage. That URL is preserved, so the profile needs no change at launch.

At launch, also check that:

- The profile's services list matches the new service names.
- Any products or shop links on the profile are removed while the store is closed, then pointed at `shop.westcose.com` when it opens.
- The business name, address or service area, and phone match the structured data on the new site exactly.
