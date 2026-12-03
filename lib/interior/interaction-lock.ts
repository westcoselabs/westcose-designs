import { INTERACTION_SCROLL_LOCK_ATTRIBUTE, INTERACTION_SCROLL_LOCK_EVENT } from "@/components/providers/smooth-scroll-runtime";

let owners = 0;
let previousOverflow = "";
let previouslyLocked = false;
/** Reference-counted so overlapping menu/viewer cleanup cannot unlock a modal. */
export function lockInteractionScroll() {
  if (owners++ === 0) {
    previousOverflow = document.body.style.overflow;
    previouslyLocked = document.documentElement.hasAttribute(INTERACTION_SCROLL_LOCK_ATTRIBUTE);
    document.body.style.overflow = "hidden";
    document.documentElement.setAttribute(INTERACTION_SCROLL_LOCK_ATTRIBUTE, "");
    window.dispatchEvent(new CustomEvent(INTERACTION_SCROLL_LOCK_EVENT, { detail: { locked: true } }));
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--owners) return;
    document.body.style.overflow = previousOverflow;
    if (!previouslyLocked) document.documentElement.removeAttribute(INTERACTION_SCROLL_LOCK_ATTRIBUTE);
    window.dispatchEvent(new CustomEvent(INTERACTION_SCROLL_LOCK_EVENT, { detail: { locked: previouslyLocked } }));
  };
}
