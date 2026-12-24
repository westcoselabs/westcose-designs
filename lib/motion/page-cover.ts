/**
 * The phone menu covers the whole page. While it does, animation underneath can rest: nobody sees
 * it, and it would slow the menu down (and talk the page into lowering its own quality for good).
 */
const ATTRIBUTE = "data-wc-page-covered";
export const PAGE_COVER_EVENT = "westcose:page-cover";

export const pageCovered = () => document.documentElement.hasAttribute(ATTRIBUTE);

export function coverPage(covered: boolean) {
  if (covered === pageCovered()) return;
  document.documentElement.toggleAttribute(ATTRIBUTE, covered);
  window.dispatchEvent(new Event(PAGE_COVER_EVENT));
}
