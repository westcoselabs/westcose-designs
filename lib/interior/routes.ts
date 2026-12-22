export const routes = {
  home: "/",
  work: "/portfolio/",
  services: "/services/",
  studio: "/studio/",
  brief: "/start-a-project/",
  contact: "/contact-us/",
  capabilities: "/capabilities/",
  industries: "/industries/",
  insights: "/insights/",
  privacy: "/privacy-policy/",
  labs: "/westcose-labs/",
  shop: "/shop/",
} as const;

export const serviceRoutes = {
  "brand-identity": "/services/brand-identity/",
  "logo-design": "/logo-design/",
  illustration: "/illustration-design/",
  "apparel-merchandise": "/services/apparel-merchandise/",
  "packaging-labels": "/services/packaging-labels/",
  "print-design": "/services/print-design/",
  "web-interface": "/website-design/",
  "game-artwork": "/services/game-artwork/",
} as const;
export type ServiceSlug = keyof typeof serviceRoutes;
export function interiorNavCurrent(pathname: string, href: string) {
  const path = `${pathname.replace(/\/$/, "")}/`;
  if (href === routes.home) return path === "/";
  if (href === routes.services)
    return (
      path === "/services/" ||
      path.startsWith("/services/") ||
      Object.values(serviceRoutes).some((route) => route === path)
    );
  if (href === routes.studio)
    return [routes.studio, routes.capabilities, routes.insights, routes.contact].some(route => path.startsWith(route));
  return path === href || path.startsWith(href);
}
export function projectUrl(slug: string) {
  return `/portfolio/${encodeURIComponent(slug)}/`;
}
export function briefUrl(service?: ServiceSlug, project?: string) {
  const params = new URLSearchParams();
  if (service) params.set("service", service);
  if (project) params.set("project", project);
  return params.size ? routes.brief + "?" + params : routes.brief;
}

export const serviceLabels = {
  "brand-identity": "Brand Identity",
  "logo-design": "Logo Design",
  illustration: "Illustration",
  "apparel-merchandise": "Apparel & Merch",
  "packaging-labels": "Packaging & Labels",
  "print-design": "Cards, Flyers, Signs & Stickers",
  "web-interface": "Web Design",
  "game-artwork": "Game Artwork",
} as const;
