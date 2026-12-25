import { TransitionLink as Link } from "@/components/navigation/page-transition";
import type { ComponentProps } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ControlLens } from "./control-lens";

export type ArrowLinkProps = ComponentProps<typeof Link> & {
  /** "mobile" turns the link into a full-width pill on phones. */
  block?: "mobile";
};

/** The primary in-scene call to action. */
export function ArrowLink({ className, children, block, ...props }: ArrowLinkProps) {
  return (
    <Link
      {...props}
      className={["wc-arrow-link", className].filter(Boolean).join(" ")}
      data-block={block}
      data-wc-control="primary"
    >
      <ControlLens />
      {children}
      <ArrowRight size={22} aria-hidden="true" />
    </Link>
  );
}
