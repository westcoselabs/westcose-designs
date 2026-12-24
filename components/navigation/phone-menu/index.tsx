"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import {
  Browser,
  CaretRight,
  ChatCircleText,
  EnvelopeSimple,
  GameController,
  Globe,
  HouseLine,
  NotePencil,
  Package,
  PenNib,
  Phone,
  PlayCircle,
  ScribbleLoop,
  Shapes,
  Signpost,
  Stack,
  Storefront,
  TShirt,
  type Icon,
} from "@phosphor-icons/react";
import { TransitionLink, useNavigate } from "@/components/navigation/page-transition";
import { emailHref, studioContact } from "@/lib/contact";
import { homeAnchors } from "@/lib/home/anchors";
import { routes, serviceLabels, serviceRoutes, type ServiceSlug } from "@/lib/interior/routes";
import type { NavigationModel } from "@/lib/navigation";
import type { Look } from "./looks";
import { mountPhoneMenu, type PhoneMenu } from "./runtime";

type App = { label: string; name?: string; href: string; look: Look; Icon: Icon };

/** Short names, so four fit across a phone. Where the full one only adds to it, a screen reader hears that. */
const services: { slug: ServiceSlug; label: string; look: Look; Icon: Icon }[] = [
  { slug: "logo-design", label: "Logo Design", look: "logo", Icon: PenNib },
  { slug: "brand-identity", label: "Brand Identity", look: "identity", Icon: Shapes },
  { slug: "web-interface", label: "Web Design", look: "web", Icon: Browser },
  { slug: "illustration", label: "Illustration", look: "illustration", Icon: ScribbleLoop },
  { slug: "apparel-merchandise", label: "Apparel", look: "apparel", Icon: TShirt },
  { slug: "print-design", label: "Print Design", look: "print", Icon: Signpost },
  { slug: "packaging-labels", label: "Packaging", look: "packaging", Icon: Package },
  { slug: "game-artwork", label: "Game Art", look: "game", Icon: GameController },
];
/** A homepage-only build lists its sections instead, by the icon each one already has. */
const sections: Record<string, Pick<App, "look" | "Icon">> = {
  Shapes: { look: "identity", Icon: Shapes },
  PenNib: { look: "illustration", Icon: PenNib },
  TShirt: { look: "apparel", Icon: TShirt },
  HouseLine: { look: "about", Icon: HouseLine },
  GameController: { look: "game", Icon: GameController },
};
const direct = [
  { label: "Call", href: `tel:${studioContact.dial}`, Icon: Phone },
  { label: "Text", href: `sms:${studioContact.dial}`, Icon: ChatCircleText },
  { label: "Email", href: emailHref, Icon: EnvelopeSimple },
];
const tabs: App[] = [
  { label: "Capabilities", href: routes.capabilities, look: "capabilities", Icon: Stack },
  { label: "Shop", href: routes.shop, look: "shop", Icon: Storefront },
  { label: "Websites", href: "https://westcoselabs.com", look: "websites", Icon: Globe },
  { label: "Play the game", href: "https://world.westcose.com", look: "play", Icon: PlayCircle },
];

const Go = () => <CaretRight className="go" weight="bold" aria-hidden="true" />;

/** The whole-screen menu below 1081px. The menu button that opens it lives in the header's bar. */
export function PhoneMenuScreen({ id, navigation, menuRef, onOpenChange }: {
  id: string;
  navigation: NavigationModel;
  menuRef: RefObject<PhoneMenu | null>;
  onOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const shown = useRef(pathname);
  const [filled, setFilled] = useState(false);

  useLayoutEffect(() => {
    if (!root.current || !nav.current) return;
    const mounted = mountPhoneMenu({
      root: root.current,
      nav: nav.current,
      fill: () => flushSync(() => setFilled(true)),
      onOpenChange,
      go: (href, cover) => navigate(href, { cover }),
      prefetch: (href) => router.prefetch(href),
    });
    menuRef.current = mounted;
    return () => {
      menuRef.current = null;
      mounted.dispose();
    };
  }, [menuRef, navigate, onOpenChange, router]);
  // Before the new page paints, and before PageTransition moves focus into it.
  useLayoutEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    menuRef.current?.arrived();
  }, [menuRef, pathname]);

  return (
    <div ref={root} className="wc-phone-menu">
      <nav ref={nav} id={id} aria-label="Mobile navigation" data-lenis-prevent inert>
        {filled && <Contents navigation={navigation} pathname={pathname.replace(/\/$/, "") + "/"} />}
      </nav>
    </div>
  );
}

function Contents({ navigation, pathname }: { navigation: NavigationModel; pathname: string }) {
  const heading = useId();
  const items = navigation.groups.flatMap((group) => group.columns.flat().flatMap((section) => section.items));
  const available = (href: string) => href.startsWith("https://") || items.some((item) => item.href === href);
  const current = (href: string) => (pathname === href ? "page" : undefined);
  const group = navigation.groups.find(({ id }) => id === "services");
  const apps: App[] = group
    ? services.filter(({ slug }) => available(serviceRoutes[slug]))
        .map(({ slug, ...app }) => ({ ...app, name: serviceLabels[slug], href: serviceRoutes[slug] }))
    : items.filter(({ icon }) => icon in sections)
        .map(({ label, href, icon }) => ({ label, href, ...sections[icon] }));
  const work = navigation.primary.find(({ href }) => href === routes.work)?.href ?? homeAnchors.work;

  return (
    <>
      <div className="pane">
        <TransitionLink className="work" data-rise data-look="portfolio" prefetch={false} href={work}
          aria-current={current(work) ?? (pathname.startsWith(routes.work) ? "location" : undefined)}>
          <span className="slab">
            <span className="copy">
              <span className="word">Portfolio</span>
              <small>See the work</small>
            </span>
            <span className="prints" aria-hidden="true">
              {["bigwave", "golf", "lowriders"].map((name) => (
                <Image key={name} src={`/experience/menu/print-${name}.webp`} width={150} height={150} alt="" unoptimized loading="eager" />
              ))}
            </span>
            <Go />
          </span>
        </TransitionLink>

        <section className="glass services" data-rise aria-labelledby={heading}>
          <div className="head">
            <h2 id={heading}>{group?.label ?? "Explore"}<i aria-hidden="true">.</i></h2>
            {group && (
              <TransitionLink className="all" data-look="services" prefetch={false} href={group.href}
                aria-label="See all services" aria-current={current(group.href)}>
                See all<Go />
              </TransitionLink>
            )}
          </div>
          <ul className="apps">
            {apps.map(({ label, name, href, look, Icon }) => (
              <li key={href}>
                <TransitionLink className="app" data-look={look} prefetch={false} href={href}
                  aria-label={name?.startsWith(`${label} `) ? name : undefined}
                  aria-current={current(href)}>
                  <span className="ico"><Icon weight="duotone" aria-hidden="true" /></span>
                  {label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass people" data-rise aria-label="Brandon and contact">
          {available(routes.studio) && (
            <Row className="about" href={routes.studio} look="about" current={current(routes.studio)}
              title="About Brandon" detail="Meet your designer">
              <span className="ico face">
                <Image className="me" src="/experience/menu/brandon.webp" width={303} height={310} alt="" unoptimized loading="eager" />
              </span>
            </Row>
          )}
          {available(routes.contact) && (
            <Row className="main" href={routes.contact} look="contact" current={current(routes.contact)}
              title="Contact" detail="Ask a question">
              <span className="ico"><NotePencil weight="duotone" aria-hidden="true" /></span>
            </Row>
          )}
          <ul className="quick" aria-label="Reach me directly">
            {direct.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} data-look="contact">
                  <Icon weight="duotone" aria-hidden="true" />
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <ul className="glass tabs" data-rise aria-label="More from WestCose">
        {tabs.filter(({ href }) => available(href)).map(({ label, href, look, Icon }) => (
          <li key={href}>
            <TransitionLink data-look={look} prefetch={false} href={href} aria-current={current(href)}>
              <Icon weight="duotone" aria-hidden="true" />
              {label}
            </TransitionLink>
          </li>
        ))}
      </ul>
    </>
  );
}

function Row({ className, look, title, detail, href, current, children }: {
  className: string;
  look: Look;
  title: string;
  detail: string;
  href: string;
  current?: "page";
  children: ReactNode;
}) {
  return (
    <TransitionLink className={`row ${className}`} data-look={look} prefetch={false} href={href} aria-current={current}>
      {children}
      <span>
        <b>{title}</b>
        <small>{detail}</small>
      </span>
      <Go />
    </TransitionLink>
  );
}

/** Connects the header's menu button to the menu. The button is replaced on every page, the menu isn't. */
export function usePhoneMenuToggle(menuRef: RefObject<PhoneMenu | null>, toggleRef: RefObject<HTMLButtonElement | null>) {
  useEffect(
    () => (toggleRef.current ? menuRef.current?.bindToggle(toggleRef.current) : undefined),
    [menuRef, toggleRef],
  );
}
