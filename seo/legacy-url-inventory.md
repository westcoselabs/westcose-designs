# Legacy URL inventory — westcosedesigns.com (WordPress)

**Captured:** 13 November 2026, from the live site's sitemap index and direct requests.
**Updated:** the same day with Search Console data and the owner's decisions on the store, the homepage title and the articles page.
**Evidence:** [`search-baseline-2026-11-13.md`](search-baseline-2026-11-13.md), from the exports in `docs/google-data/`.
**Owner decision this supports:** preserve the search value the existing site has, then expand (doc 08, decision D6).

**Review status, 13 November 2026:** this is a sitemap-derived first inventory, not yet a complete redirect manifest. Source/target backlinks, image-search history, uploads/downloads and URL-level 404s remain to reconcile. The store decision is settled; the detailed gap handling below is a proposed implementation refinement.

## How the live site behaves

| Behavior | Observed |
|---|---|
| Trailing slashes | Enforced. `/portfolio` and `/logo-design` return 301 to the slashed URL. |
| Sitemap | `/sitemap_index.xml`. Both `/sitemap.xml` and `/wp-sitemap.xml` 301 to it. `robots.txt` advertises `/sitemap.xml`. |
| Child sitemaps | page (16), product (42), category (2), layout_tag (1), product_cat (19), product_tag (26). There is no post sitemap. |
| Existing redirect | `/contact/` → `/contact-us/` |
| Not found today | `/services/`, `/about/`, `/blog/`, `/work/` |
| Blocked in `robots.txt` | `/cart/`, `/checkout/`, `/my-account/`, `/product-category/`, `/product-tag/`, search and feed URLs |

## What the current pages target

Every service page is written for local search in Bakersfield, and three quarters of the site's search impressions are local.

| URL | Current title |
|---|---|
| `/` | Website & Graphic Design Services \| Bakersfield, CA |
| `/portfolio/` | WestCose Designs \| Portfolio |
| `/logo-design/` | Custom Logo & Graphic Design Services in Bakersfield, CA |
| `/illustration-design/` | WestCose Designs \| Custom Illustration Design Services |
| `/website-design/` | Professional Website Design in Bakersfield, CA \| WestCose Design |
| `/contact-us/` | Get in Touch \| WestCose Designs |
| `/graphic-design-articles/` | WestCose Designs \| Graphic Design Studio \| Logo Design California |
| `/shop/` | Shop Graphic Apparel \| WestCose Designs \| Streetwear & More |
| `/tees/` | Graphic T-Shirts by WestCose Designs \| Edgy & Unique Streetwear Tees |
| `/hats/` | WestCose Snapback Hats: Trucker Style Snapbacks in Varied Colors |

The rebuilt pages keep naming Bakersfield, California in their titles and opening copy. The national positioning is added around it.

## Pages (16)

Clicks and impressions are Search Console totals for the last 12 months.

| URL | Clicks | Impressions | Decision | New destination |
|---|---:|---:|---|---|
| `/` | 119 | 18,137 | **Preserve** | Homepage. Design and visible copy locked; title and description carry "graphic design" and Bakersfield (note 1). |
| `/logo-design/` | 8 | 3,463 | **Preserve** | Logo Design service page |
| `/website-design/` | 5 | 11,152 | **Preserve** | Web & Interface Design service page, titled for website design in Bakersfield; builds handed to Labs |
| `/portfolio/` | 2 | 1,354 | **Preserve** | Portfolio index |
| `/contact-us/` | 2 | 1,253 | **Preserve** | Contact page. `/contact/` keeps redirecting here. |
| `/illustration-design/` | 0 | 289 | **Preserve** | Illustration & Mascots service page |
| `/privacy-policy/` | 0 | 63 | **Preserve** | Privacy page |
| `/graphic-design-articles/` | — | — | **Retire** | 301 to `/insights/` (note 2) |
| `/shop/` | 6 | 1,942 | **Keep the URL, change the page** | Shop bridge page (see "The store") |
| `/tees/` | 5 | 1,325 | **Retire** | Temporary redirect to `/shop/`, then to the new shop's tees collection |
| `/hats/` | — | — | **Retire** | Temporary redirect to `/shop/`, then to the new shop's hats collection |
| `/return-policy/` | 0 | 42 | **Retire from active commerce** | Preserve useful past-order guidance until a relevant support/policy destination is verified; do not treat it as a product collection |
| `/cart/` | 0 | 268 | **Remove** | 410 Gone |
| `/checkout/` | — | — | **Remove** | 410 Gone |
| `/my-account/` | — | — | **Remove** | 410 Gone |
| `/wishlist/` | — | — | **Remove** | 410 Gone |

**Note 1 (decided).** The homepage keeps a search title that names the services and Bakersfield. Draft, for review:

- Title: "Graphic Design & Branding Studio in Bakersfield, CA | WestCose Designs"
- Description: "WestCose Designs is an independent graphic design studio in Bakersfield, California: brand identity, logo design, illustration, apparel graphics and website design for brands across the United States."

This is metadata only. The homepage's design and visible copy do not change.

**Footer tagline (decided, doc 08 D14).** The shared footer tagline changes to "Independent graphic design studio in Bakersfield, California: brand identity, illustration, apparel graphics and visual systems." It appears on every page, including the homepage, and puts the site's best-performing phrase into visible copy.

**Note 2 (decided).** `/graphic-design-articles/` has no search impressions and is retired. Analytics shows its title still gets visits from the site's own links, so it redirects to `/insights/` instead of returning a 404.

## The store

**Decided by the owner, 13 November 2026:** the store on this domain is discontinued. A new store will open at `shop.westcose.com`, most likely shortly after this site launches.

The supplied web-search export records about 23 clicks across store URLs. This is not a measure of sales, backlinks, Image search or customer-support value.

There will be a gap between this site going live and the new store opening. During the gap:

**Confirmed during rollout planning:** the owner selected contextual holding pages for returning products/collections. This replaces the earlier blanket redirect to the shop bridge. Returning/retired status still needs confirmation per URL; no launch mapping is inferred from elapsed time or low Web-search traffic alone.

| URL group | During the gap | When the new store is live |
|---|---|---|
| `/shop/` | A real page: the shop bridge in a "reopening soon" state. No outbound link. | Same page, now linking to `shop.westcose.com` |
| Returning products and collections: `/tees/`, `/hats/`, selected `/product/*`, categories and tags | Preferred: a lightweight, informative holding page at the existing URL, with the actual product/collection identity, store status and support link. A temporary redirect is suitable only when the bridge meaningfully serves that destination. | Permanent redirect directly to a verified equivalent; no old URL → bridge → new URL chain |
| Products, categories or tags confirmed retired without an equivalent | 404 or 410 with useful navigation and past-order support | Remain removed; never redirect to an unrelated product merely to avoid a 404 |
| `/return-policy/` | Useful past-order policy/support information | Redirect only to a relevant verified support/policy page |
| `/product/website-design/` | Permanent redirect to `/website-design/` | No change |
| `/cart/`, `/checkout/`, `/my-account/`, `/wishlist/` | 410 Gone | No change |

- The earlier blanket temporary redirect of every commerce URL to a generic reopening page is not a launch-ready mapping. Google cautions against mass redirects to irrelevant destinations ([migration guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)). The proposal above preserves context during the owner's planned gap; it does not require keeping checkout open.
- Record the expected return/retirement status per URL and review it at store launch. Elapsed time alone is not a reason to declare a returning product permanently gone. Unknown products remain a mapping dependency.
- Products worth mapping first, by search history: `surf-n-turf`, `trippy-skull`, `death-by-pizza`, `pure-evil`, `surf-bus-ladies`, `sunshine-shadows`, `never-nothing`, `blood-in-the-water`.
- `/product/marlboro/` has the most impressions of any product (3,487) but is not in the current sitemap and trades on another company's brand name. It is not carried forward.
- The shop bridge needs one line telling past customers how to reach the studio about an existing order.
- The homepage's orbit Shop card links straight to `https://shop.westcose.com`, which does not respond yet. **Decided (doc 08, D13):** the card points at the internal `/shop/` bridge until the new store is live, then switches back.

## Products (42)

All under `/product/`:

`black-and-gold-patch`, `trippy-skull`, `death-by-pizza`, `mountains`, `v-neck-tee`, `hats`, `snake-bite`, `surf-bus`, `black-roses`, `blood-in-the-water`, `navy-patch`, `back-to-back`, `maroon-patch`, `dark-love`, `pure-evil`, `peace`, `waves`, `skull-palms`, `on-the-rocks`, `cannibus`, `roadster`, `bobber`, `westcose-army-green-hoodie`, `heathered-grey`, `roses`, `melting-smile`, `beer-bottle`, `whiskey-bottle`, `skulls-twins`, `new-english`, `the-arrow`, `the-patch`, `off-white-arrow`, `saddle-brown-patch`, `sunshine-shadows`, `surf-bus-ladies`, `surf-n-turf`, `never-nothing`, `dead-coast-social-club`, `vintage-sign`, and the service product `website-design`.

The product sitemap also lists `/shop/` itself.

## Product categories (19) and tags (26)

Blocked by `robots.txt` today. Blocking does not establish that a URL has no external links or visitor value. Review destinations and remove legacy crawl blocks where Google needs to observe a redirect or 404/410 response.

Categories, under `/product-category/`: `t-shirts/` and its children `2019-summer-collection`, `2020-summer-collection`, `2021-late-summer`, `2022-spring-collection`, `winter-2022-t-shirts`, `2023-summer`, `2023-winter`, `2024-summer-collection`, `2025-summer`, `2026-summer`, `custom-ride-collection`, `original-series`, `pure-evil-collection`; plus `digital-products`, `hats`, `hoodies`, `in-stock`, `out-of-stock`.

Tags, under `/product-tag/`: `arrow`, `black-rose`, `black-tie-die`, `bleach-tie-die`, `blood`, `blood-water`, `bus`, `dark-love`, `fall-collection`, `hats`, `hoodie`, `hoodies`, `jaws`, `ladies`, `pure-evil`, `roses`, `snapback`, `spring-2022`, `summer-2020`, `summer-2021`, `surf`, `t-shirts`, `vw-bus`, `white`, `winter`, `womens`.

## Other archives

| URL | Decision |
|---|---|
| `/category/graphic-design/` | 301 to `/insights/` |
| `/category/illustrations/` | 301 to `/insights/` |
| `/layout_tag/light/` | Theme artifact. 404. |
| `/author/admin/` | 404 |
| `/wp-content/uploads/*` | Audit individual images and downloads. Retain useful public files at their old URL where practical, or map to the same asset at a stable new URL. The supplied Web-search export does not establish Image-search value. |

## Destinations checked

| Destination | Result on 13 November 2026 |
|---|---|
| `world.westcose.com` | Live. Redirects to `/world`. Page title "Explore the planet · WestCose World". |
| `westcoselabs.com` | Live (200). |
| `shop.westcose.com` | No response. Expected: the new store is not built yet. |
| `westcose.com` | 403. |

## Collected

- Search Console and Analytics: [`search-baseline-2026-11-13.md`](search-baseline-2026-11-13.md).
- Semrush overview and aggregate audit: [`backlinks-and-site-audit-2026-11-13.md`](backlinks-and-site-audit-2026-11-13.md). They flag a large promotional-link pattern but do not identify all source/target URLs or establish which URLs have value.
- Google Business Profile: links to `https://westcosedesigns.com/`, which is preserved. No change needed at launch.
- Owner-reported Manual actions: **No issues detected**. Owner-reported paid link building: **yes or possibly**. Campaign review remains open.

## Still to collect

1. A source/target backlink export, including active links and the 25 domains labeled Broken. Distinguish failures on referring sites from failures on WestCose; reconcile relevant target URLs with the inventory.
2. Which URLs produce the 111 "Page not found" views in Analytics.
3. Past link-building provider/campaign records and a dated recheck of the owner-reported clear manual-actions status before launch.
4. The new store's URL structure, when it exists, to finish the product redirects.
5. An Image-search export and a public uploads/downloads inventory; relevant web-server/referral data if available.

## Build and cutover checks

- Turn the inventory into a versioned map with `old_url`, `decision`, `status`, `destination`, `evidence` and `verified_at`. Include observed URLs outside the sitemaps, including `/product/marlboro/`, and make specific rules precede broad patterns.
- Give retired URLs real 404/410 statuses. Test every mapped URL, both slash variants and HTTP/www variants against a production build and the actual host. New interior links use final canonical URLs; existing locked homepage aliases remain an explicit exception.
- Handle `/sitemap_index.xml`, `/wp-sitemap.xml` and observed child sitemap URLs deliberately at cutover. Publish the new canonical-only sitemap and submit it to Search Console. Do not let sitemap URLs fall into a broad HTML redirect rule.
- Keep equivalent permanent redirects for at least a year and preferably longer. Keep a WordPress/media backup and a reversible deployment/DNS cutover plan. Protect previews with actual access control; robots exclusions are not privacy controls.
- Verify form delivery, route metadata, crawl rules, image responses, HSTS and the canonical host after deployment. Recheck failures immediately, then review comparable 7/28/90-day traffic windows without treating normal day-to-day movement as proof of a migration failure.
