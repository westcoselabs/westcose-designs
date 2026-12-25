import { createElement } from "react";

// Service designs render their first frame from static HTML templates.
export const controlLensMarkup = '<wc-menu-lens aria-hidden="true"></wc-menu-lens>';

/** The menu optics read the immediate parent's size. Use once per surface. */
export function ControlLens() {
  return createElement("wc-menu-lens", { "aria-hidden": true });
}
