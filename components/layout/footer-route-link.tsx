"use client";
import { usePathname } from "next/navigation";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import type { ComponentProps } from "react";

export function FooterRouteLink({
  href,
  project,
  ...props
}: ComponentProps<"a"> & { project?: boolean }) {
  const pathname = usePathname();
  const aliases: Record<string, string> = {
    "/work": "/portfolio/",
    "/services": "/services/",
    "/studio": "/studio/",
    "/shop": "/shop/",
    "/westcose-labs": "/westcose-labs/",
  };
  const destination =
    pathname === "/"
      ? href
      : project
        ? "/start-a-project/"
        : aliases[href || ""] || href;
  return destination?.startsWith("/") ? (
    <Link {...props} href={destination} />
  ) : (
    <a {...props} href={destination} />
  );
}
