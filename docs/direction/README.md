# WestCose Designs · site map and URL decisions

Work shows what Brandon made for a particular brand. Services explains what to commission. Studio introduces Brandon, his experience and the three WestCose studios. Capabilities lets visitors inspect how a drawing, design or interface holds up in use.

These guides record the site structure and page briefs. The local site includes [Ink Flow](../../design/illustration-concepts/01-ink-flow.html), the Work dashboard, Start a Project D, Game Artwork C, Packaging D and the Brand Identity pop-up. The new Studio and Capabilities concepts are directions for review.

## Planning guides

| Guide | What it settles |
| --- | --- |
| Site map and URL decisions (this guide) | Destinations, navigation, retained URLs and retirement decisions. |
| [Work and the 27-project inventory](work.md) | Brand cards, the complete scrollable showcase, the phone drawer, four pilot stories and a source plan for every entry. |
| [Services](services.md) | Eight offers with individual entry points, visual demonstrations, deliverables and inquiry actions. |
| [Studio](studio.md) | Brandon’s interactive résumé and the difference between Designs, Labs and Shop. |
| [Capabilities](capabilities.md) | Production skills, working details, tools, credit and handoff for each kind of output. |
| [Asset extraction](asset-extraction.md) | How to get from an iCloud or game source to an attributable, reusable piece of website artwork. |
| [Implementation and acceptance](implementation-and-acceptance.md) | What to build after design approval, what to retire, and how to verify the result. |

## Page briefs

| Page | Main example |
| --- | --- |
| [Work](work.md) | MNT’s finished artwork opens the archive. Each story gives visitors a way to commission related work. |
| [Services index](services-index.md) | The eight offers with an example beside each and a direct action for clients ready to start. |
| [Start a Project](start-a-project.md) | A short brief with preselected services, optional references, and a clear send and confirmation flow. |
| [Game Artwork](game-artwork.md) | The in-game board and shirt Loadout, through to the Dead Coast artwork and zombie perk HUD. |
| [Apparel & Merch](apparel-merch.md) | The homepage apparel feature expanded into a collection, with mockups, proofs and print setup. |
| [Packaging & Labels](packaging-labels.md) | A finished package opened into its dieline and traced through the printer handoff. |
| [Business Cards, Flyers & Signs](print-design.md) | A single message designed for three reading distances and backed by real work. |
| [Studio](studio.md) | Follow Brandon from print production to software, then explore three studios along WestCose World’s waterfront. |
| [Capabilities](capabilities.md) | Switch a district seal to one ink, inspect a garment proof or follow an interface from desktop to phone. |
| [Web Design](web-design.md) | One responsive website example and a direct handoff to the separate WestCose Labs portfolio. |

## Navigation and page ownership

| Destination | Navigation behavior | What visitors find |
| --- | --- | --- |
| Home · `/` | WestCose wordmark | Existing homepage experience. The shared header, footer and destination links are the integration points. |
| Work · `/portfolio/` | Direct link on desktop and phone | A lead case study, the featured projects and the curated archive with brand, discipline and audience filters. |
| Brand · `/portfolio/[slug]/` | Activate a brand card or follow a direct link | The same story opens over Work or as a standalone page. A contextual action starts the relevant brief after the work is shown. |
| Services · `/services/` | Dropdown with all eight services and an All services link | Choose by what needs to be made. Each offer pairs real work or a labeled study with an action, including the Web Design path to Labs. |
| About Brandon · `/studio/` | First link under Studio | Portrait, interactive résumé, Designs, Labs and Shop, selected contributions and audiences. From the Studio links directly to Labs, Shop and the playable World project. |
| Capabilities · `/capabilities/` | Second link under Studio | A separate page for inspecting finished work, production details, tools and deliverables. Each example leads to a relevant service or Labs. |
| Start a Project · `/start-a-project/` | Persistent primary action | A short project brief. Service links arrive preselected and general arrivals can send with **Not sure yet**. |
| Contact and Privacy | Footer utilities | Keep `/contact-us/` and `/privacy-policy/` directly accessible. |

Group the eight services by how a client thinks about the work. **Identity** contains Logo Design and Brand Identity. **Illustration and digital** contains Illustration, Web Design and Game Artwork. **Apparel and print** contains Apparel & Merch, Packaging & Labels, and Business Cards, Flyers & Signs.

## Page removals and destinations

Retiring an offer removes its sales page and navigation entry. A past project can still accurately describe a campaign, mascot, vehicle wrap or sign Brandon designed. Retain its brand page, original role, artwork and credits.

| Incoming destination | Intended destination or behavior |
| --- | --- |
| `/work/` and existing portfolio links | Keep the Work alias pointing directly to `/portfolio/`. Preserve the 31 existing brand slugs. |
| `/logo-design/`, `/illustration-design/`, `/website-design/` | Keep the established service URLs. Use the new visitor-facing names. |
| `/services/campaign-design/` and `/services/environmental-graphics/` | Retire both offers. Send visitors to `/services/print-design/` for Business Cards, Flyers & Signs. |
| `/services/design-support/` | Send visitors to `/services/` to choose the specific work they need. |
| `/industries/` | Send visitors to the Work directory. Place the short Who we serve introduction on Studio. |
| Education, industrial/trade and consumer/lifestyle industry pages | Send the three old pages to the relevant Work audience results. Preserve the old portfolio filter links as aliases. |
| `/insights/` | When the article directory retires, send visitors directly to `/services/`. |
| School identity, apparel preparation, packaging range and game-asset articles | Move their practical material into Brand Identity, Apparel & Merch, Packaging & Labels and Game Artwork respectively. Route each article directly to its corresponding service. |
| Legacy graphic-design category and article-list URLs | Point directly to Services. The old illustration category points to Illustration. Avoid a second redirect through Insights. |
| `/capabilities/` and the former deck | Keep the page and its `?format=print` entry under the same canonical URL. The former PDF endpoint stays retired with HTTP 410. |
| Former Process page | Removed. Return 404, omit it from navigation and the sitemap, and explain approvals and handoff within each relevant service. |
| `/westcose-labs/` | Consolidate the local introduction into Web Design. Use direct external links for From the Studio. |
| `/shop/` and historic product URLs | Keep the existing past-order/shop information route and recorded commerce dispositions. The new Shop menu link goes directly to the external shop. |

Preserve the established domain and trailing-slash conventions. Navigation, inquiry options, canonical URLs, sitemap, release checks and existing incoming links all need to agree at rollout. Current migration evidence and store decisions live with the [SEO records](../../seo/README.md).
