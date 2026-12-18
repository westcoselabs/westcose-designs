# Future implementation and acceptance

**Current handoff.** The [site map](README.md) records which designs are in the local site. [Studio](studio.md) and [Capabilities](capabilities.md) have independent briefs and routes. Their new designs await review.

The Illustration integration reconciled retired service references in the shared project and editorial records so navigation, the MNT story and the inquiry form can load. Site-wide acceptance and publication are separate milestones.

## Before restarting page development

Review representative compositions that answer different design questions. The Work landing shows how featured projects relate to the full archive. The Lafferty brand story shows how much room artwork and excerpts receive. The phone drawer shows whether the work reads at both heights. Logo Design shows how a service can teach a process. Studio connects a portrait and work history to three studios. Capabilities shows one production decision at a time. Review typography, palette, spacing, framing, image treatment and motion on each page.

The site map records the routing decisions and links to the briefs. Review the path from a featured Work story or service to the short inquiry alongside each page’s visual direction. [Site map and page briefs](README.md)

## Implementation sequence after design approval

| Step | Work | Evidence of completion |
| --- | --- | --- |
| 1. Reconcile the paused branch or checkout | Review its diff against the pre-existing work. Resolve retired service identifiers in project records, related links, inquiry validation, navigation and release checks. Remove active dependencies on the retired deck. Keep historical work and authorship exclusions. | All 31 project records and eight service records validate. Type checking and a local build succeed. |
| 2. Prove four brand stories | Assemble Greenfield, Lafferty Daniels, MNT and WestCose World from their source selections. Review covers, chapter order, captions and high-resolution details with Brandon. | Four readable stories with matching source files and explicit attribution. Any missing item has a named owner/source question. |
| 3. Complete Work across devices | Implement the landing page and canonical brand pages from the approved design. Share the same project content between the popup, phone drawer and standalone view. | All 27 links work through the directory and as direct URLs. Return and sharing behave as described below. |
| 4. Connect the studios, skills and services | Apply the Studio and Capabilities designs at their own URLs. Keep scope, approvals and delivery with each service. Connect project and service actions to the short brief. | Each offer has a useful demonstration and the correct next action. Both Studio menu entries, their canonical URLs, the footer and the sitemap agree. |
| 5. Migrate and verify | Apply the route decisions, check old inbound links, resolve retired PDF/Insights/Industries checks and perform keyboard, phone, browser and release verification. | The evidence belongs to the new candidate. Existing private-preview and content approvals continue to govern publication. |

## Work acceptance scenarios

| Scenario | Expected result |
| --- | --- |
| Desktop visitor browsing golf | Choose Golf, open Lafferty Daniels and scroll from polo to repeat to hat applications. Only the dialog scrolls. Close returns to the same card and retains Golf and the original scroll position. |
| Phone visitor inspecting MNT | Open at roughly 70% height, scroll inside the illustration, expand via handle, then collapse using the button. Position within the story is preserved. Close is reachable at either height, including a short phone viewport. |
| Keyboard visitor | Tab to a card, open with Enter, move through the dialog controls and content, inspect a dense sheet and close. Background controls remain inert while the dialog is open. Focus returns to the triggering card. Escape can dismiss the viewer. |
| Browser history | Back closes a viewer opened from Work. Forward reopens it. Chapter jumps inside a viewer do not require visitors to traverse every chapter to get back to Work. |
| Link sent to a client | A direct brand URL or refresh renders a standalone page with the same cover, chapters and captions. A chapter fragment lands at its intended chapter. Opening a card in a new tab or using a browser without JavaScript works. |
| Media and access | The directory delivers card data and cover images. Larger assets load on request. Captions, normal images and reading order still work when zoom is unavailable or reduced motion is enabled. Private assets stay behind the existing preview controls. |
| Filters and empty results | Brand, discipline and audience can be combined. Visitors can share a filtered URL, see a useful count and clear an empty set. A supported legacy filter still lands on relevant work. |
| From a featured project to an inquiry | Open MNT, reach the illustration action, and arrive at Start a Project with Illustration selected. When reference handoff ships, the MNT reference is visible, removable and included in the brief if retained. |

## Start a Project acceptance scenarios

| Scenario | Expected result |
| --- | --- |
| Arriving with a rough idea | Write a short description, add a name and email, and send with **Not sure yet** selected and optional details blank. |
| Arriving from Services | **Design a merch collection** opens the form with the apparel choice selected. Changing the choice leaves the visitor’s other answers in place. |
| Send, error and retry | The status reflects the actual contact result. Validation points to the field to fix. A failed send keeps the draft in the form, and retrying an unchanged brief uses the existing duplicate-submission protection. |
| Prefer direct contact | Email opens a draft and the call link requests an intro by email until booking is configured. Both actions have labels that describe what will happen. |

## Services, Studio and migration checks

- Follow all eight service URLs from the menu and from the index. Verify preselected project types on WestCose Designs inquiries. On Web Design, verify the responsive comparison, **Visit WestCose Labs** to the Projects index and **Discuss a website** to Labs’ contact page.
- Walk through Greenfield’s design rounds, MNT’s linework-to-shirt comparison, Lafferty’s repeat-to-polo example and the World shirt-atlas sequence. Check that text, stage labels and captions refer to the visible artwork.
- On Brand Identity, a visitor can use WestCose’s own kit to choose a script for a light or dark cap, recognize the monogram in the patch and repeat, and find what the optional package delivers. Check that any stacked-lockup or typography example matches an approved WestCose source. [Brand Identity brief](services.md#brand-identity)
- Compare the same packaging artwork folded and flat, and check the trim example, dimensioned proof and **Start a packaging project** link. For Print, verify the sign, flyer and card comparison at each scale and confirm that the print inquiry opens preselected.
- From Studio, check the portrait, current and previous roles, résumé shortcut and print version. Identify Designs, Labs and Shop without interacting. Open World as a playable project. Test the selected client links, all six audience results and the separate Capabilities link.
- From Capabilities, open a comparison by keyboard, inspect a named detail on a phone and follow the correct commissioning path. Check authorship, studio study labels and deliverables. The HTML print link keeps the Capabilities canonical URL.
- Confirm the removed Process URL returns 404 and has no header, footer, sitemap or page links. Preserve project-specific decisions and handoff details on the relevant services.
- Verify Labs, Shop, World, and the route from Labs to GitHub in a live browser before release. Keeping a link in this plan does not establish current network availability.
- Test the retired offers, industry pages, four articles, legacy category aliases and former PDF endpoint. Verify the final destination, response status and canonical URL. Keep past-order support and the previously recorded product-retirement responses.
- Check desktop, phone and keyboard behavior at ordinary and reduced-motion settings. Recheck responsive image sizes, first visible artwork, layout shift and legibility on the approved designs. A later hosted preview requires its own evidence.

## Documentation retirement and recovery

The earlier implementation pass made a local ZIP recovery copy of 15 superseded direction documents, including untracked drafts. Each archived entry was read back and checked against its source bytes before removal. The local file is `scrollcraft/builds/interiors/qa/recovery/direction-20261119-154831.zip`. It is stored in the ignored QA area.

The removed set comprises numbered docs **01, 05–12, 15–16 and 19–21**, plus the old Greenfield placeholder brief. The retained technical references cover the stack, homepage scenes, SEO migration, rollout, optional CMS operation, release verification and hosted preview. Historical references to old counts or layouts in operational records describe earlier candidates. The direction guides and their linked page briefs record the current plans.

During a later approved integration pass, update the root README and stale references to point here. [Technical architecture](../02-westcose-designs-technical-architecture-app-stack-mcps-dependencies.md) · [Homepage specification](../03-westcose-designs-homepage-scenes-transitions-animation-spec.md) · [Migration records](../../seo/README.md) · [Release verification](../17-westcose-designs-phase7-release-verification.md)
