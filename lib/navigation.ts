import { routes, serviceLabels, serviceRoutes } from "@/lib/interior/routes";

export type NavigationItem = {
  readonly label: string;
  readonly href: `/${string}` | `https://${string}`;
  readonly indicator?: "↗";
  /** Optional supporting line or service group. */
  readonly detail?: string;
};

export type NavigationGroup = {
  readonly id: string;
  readonly label: string;
  readonly href: `/${string}`;
  readonly columns: readonly (readonly {
    label: string;
    items: readonly { label: string; detail: string; href: string; icon: string; tone: string }[];
  }[])[];
  readonly shortcuts: readonly { label: string; href: string }[];

};

export type NavigationModel = {
  primary: readonly NavigationItem[];
  groups: readonly NavigationGroup[];
  utilities: readonly NavigationItem[];
  footer: readonly NavigationItem[];
  projectHref: string;
  darkPaths: readonly string[];
};

/** The glass capsule destinations; the renderer adds the brief and Menu. */
export const capsuleNavigation = [
  { label: "Home", href: "/" },
  { label: "Work", href: routes.work },
  { label: "Services", href: routes.services },
  { label: "Studio", href: routes.studio },
] as const satisfies readonly NavigationItem[];

export const ecosystemNavigation = [
  { label: "WestCose Labs", href: "https://westcoselabs.com", detail: "Websites and software" },
  { label: "WestCose Shop", href: "https://shop.westcose.com", detail: "Apparel and prints" },
  { label: "WestCose World", href: "https://world.westcose.com", detail: "The playable coastal world" },
] as const;

export const serviceGroups = [
  { title: "Identity", services: ["logo-design", "brand-identity"] },
  { title: "Illustration & digital", services: ["illustration", "web-interface", "game-artwork"] },
  { title: "Apparel & print", services: ["apparel-merchandise","packaging-labels","print-design"] },
] as const;
export const serviceNavigation = serviceGroups.flatMap((group) =>
  group.services.map((slug) => ({
    label: serviceLabels[slug],
    href: serviceRoutes[slug],
    detail: group.title,
  })),
) as readonly NavigationItem[];

export const studioNavigation = [
  { label: "About Brandon", href: routes.studio, detail: "Experience, clients and studio work" },
  { label: "Process", href: routes.process, detail: "From brief to handoff" },
  { label: "Capabilities", href: routes.capabilities, detail: "Tools and production skills" },
  { label: "Contact", href: routes.contact, detail: "Get in touch" },
] as const satisfies readonly NavigationItem[];
export const legalNavigation = [
  { label: "Privacy", href: routes.privacy },
] as const satisfies readonly NavigationItem[];
