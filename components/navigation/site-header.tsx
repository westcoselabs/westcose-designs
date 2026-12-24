"use client";

import Image from "next/image";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { usePathname } from "next/navigation";
import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { CaretDown } from "@phosphor-icons/react";
import { MenuContents } from "./site-index";
import { PhoneMenuScreen, usePhoneMenuToggle } from "./phone-menu";
import type { PhoneMenu } from "./phone-menu/runtime";
import { useMenuMetal } from "./use-menu-metal";
import { interiorNavCurrent, routes } from "@/lib/interior/routes";
import type { NavigationModel } from "@/lib/navigation";

export function SiteHeader({ navigation }: { navigation: NavigationModel }) {
  const pathname = usePathname();
  const phoneMenu = useRef<PhoneMenu>(null);
  const phoneMenuId = useId();
  const [phoneMenuOpen, setPhoneMenuOpen] = useState(false);
  return (
    <>
      <Navigation
        key={pathname}
        pathname={pathname}
        navigation={navigation}
        phoneMenu={phoneMenu}
        phoneMenuId={phoneMenuId}
        phoneMenuOpen={phoneMenuOpen}
      />
      {/* Outside the header, which is new on every page: the menu carries you from one to the next. */}
      <PhoneMenuScreen
        id={phoneMenuId}
        navigation={navigation}
        menuRef={phoneMenu}
        onOpenChange={setPhoneMenuOpen}
      />
    </>
  );
}

function Navigation({
  pathname,
  navigation,
  phoneMenu,
  phoneMenuId,
  phoneMenuOpen,
}: {
  pathname: string;
  navigation: NavigationModel;
  phoneMenu: RefObject<PhoneMenu | null>;
  phoneMenuId: string;
  phoneMenuOpen: boolean;
}) {
  const normalized = pathname.replace(/\/$/, "") + "/";
  const uid = useId();
  const [active, setActive] = useState<string | null>(null);
  const [desktopId, setDesktopId] = useState<string | null>(null);
  const dock = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const brief = useRef<HTMLAnchorElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef<string | null>(null);
  const selected = navigation.groups.find((g) => g.id === active);
  const desktopGroup = navigation.groups.find((g) => g.id === desktopId);
  const close = useCallback(() => {
    clearTimeout(timer.current);
    hovered.current = null;
    setActive(null);
  }, []);

  useEffect(() => {
    const media = matchMedia("(max-width:1080px)");
    const outside = (e: PointerEvent) => {
      if (!dock.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    media.addEventListener("change", close);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("pointerdown", outside);
      media.removeEventListener("change", close);
    };
  }, [close]);
  usePhoneMenuToggle(phoneMenu, toggle);

  useLayoutEffect(() => {
    const button = tabs.current?.querySelector<HTMLElement>(
      '[aria-expanded="true"]',
    );
    function measure() {
      if (reveal.current)
        reveal.current.style.height =
          active && panel.current
            ? panel.current.offsetHeight + "px"
            : "0px";
      if (!button || !pill.current) return;
      pill.current.style.width = button.offsetWidth + "px";
      pill.current.style.transform = "translateX(" + button.offsetLeft + "px)";
    }
    measure();
    const observer = new ResizeObserver(measure);
    if (panel.current) observer.observe(panel.current);
    if (tabs.current) observer.observe(tabs.current);
    return () => observer.disconnect();
  }, [active]);

  function clickSection(id: string, pointerClick: boolean) {
    clearTimeout(timer.current);
    setDesktopId(id);
    if (!(pointerClick && hovered.current === id && active === id))
      setActive(active === id ? null : id);
    hovered.current = null;
  }
  const work = navigation.primary.find(item => item.href === routes.work);
  useMenuMetal(brief);
  return (
    <header
      className="wc-site-header wc-glass-menu"
      data-site-header
      data-index-open={!!selected || phoneMenuOpen || undefined}
      data-interior={pathname !== "/" || undefined}
      data-nav-theme={
        pathname === "/"
          ? undefined
          : navigation.darkPaths.includes(normalized)
            ? "dark"
            : "light"
      }
    >
      <div className="scrim" data-open={!!selected} aria-hidden="true" />
      <div
        className="dock"
        ref={dock}
        onClickCapture={(e) => {
          const link = (e.target as Element).closest("a");
          if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          close();
          // With the phone menu open, a link in the bar goes the way the menu's own links do.
          if (phoneMenu.current?.follow(link)) e.preventDefault();
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            close();
        }}
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={(e) => {
          clearTimeout(timer.current);
          if (
            e.pointerType === "mouse" &&
            hovered.current &&
            !dock.current?.querySelector(":focus-visible")
          )
            timer.current = setTimeout(close, 260);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && selected) {
            e.preventDefault();
            tabs.current
              ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
              ?.focus({ preventScroll: true });
            close();
          }
          if (e.key !== "Tab" || !active) return;
          const button = tabs.current?.querySelector<HTMLButtonElement>(
            '[aria-expanded="true"]',
          );
          const links = panel.current?.querySelectorAll<HTMLAnchorElement>("a");
          if (!button || !links?.length) return;
          if (!e.shiftKey && e.target === button) {
            e.preventDefault();
            links[0].focus();
          } else if (e.shiftKey && e.target === links[0]) {
            e.preventDefault();
            button.focus();
          } else if (!e.shiftKey && e.target === links[links.length - 1]) {
            e.preventDefault();
            close();
            (
              (button.nextElementSibling as HTMLElement) ||
              dock.current?.querySelector<HTMLElement>(".brief")
            )?.focus();
          }
        }}
      >
        <div className="bar">
          {createElement("wc-menu-lens", { "aria-hidden": true })}
          <Link href="/" className="brand" aria-label="WestCose Designs, home">
            <Image
              src="/brand/westcose-monogram-reversed.svg"
              width={32}
              height={33}
              alt=""
              unoptimized
            />
            <span>WestCose</span>
          </Link>
          <nav ref={tabs} className="tabs" aria-label="Primary">
            <span
              ref={pill}
              className="pill"
              style={{ opacity: selected ? 1 : 0 }}
              aria-hidden="true"
            />
            {work && <Link className="tab work-direct" href={work.href} aria-current={interiorNavCurrent(pathname,"/portfolio/") ? "location" : undefined} onPointerEnter={close}>Portfolio</Link>}
            {navigation.groups.map((group) => (
              <button
                type="button"
                key={group.id}
                className="tab"
                aria-expanded={active === group.id}
                aria-controls={uid + "-desktop"}
                aria-current={
                  interiorNavCurrent(pathname, group.href)
                    ? "location"
                    : undefined
                }
                onPointerEnter={(e) => {
                  clearTimeout(timer.current);
                  if (
                    e.pointerType === "mouse" &&
                    matchMedia("(hover:hover)").matches &&
                    active !== group.id
                  )
                    timer.current = setTimeout(
                      () => {
                        hovered.current = group.id;
                        setDesktopId(group.id);
                        setActive(group.id);
                      },
                      active ? 40 : 110,
                    );
                }}
                onClick={(e) => clickSection(group.id, e.detail > 0)}
              >
                {group.label}
                <CaretDown className="caret" aria-hidden="true" />
              </button>
            ))}
          </nav>
          <div className="actions">
            <Link ref={brief} className="brief" href={navigation.projectHref}>
              Start a Project
            </Link>
            {!!navigation.groups.length && (
              <button
                type="button"
                ref={toggle}
                className="sheet-toggle"
                aria-label={phoneMenuOpen ? "Close menu" : "Menu"}
                aria-controls={phoneMenuId}
                aria-expanded={phoneMenuOpen}
              >
                <svg className="burger" viewBox="0 0 20 20" width={20} height={20} aria-hidden="true">
                  <path d="M3 5.5h14" />
                  <path d="M3 10h14" />
                  <path d="M3 14.5h14" />
                </svg>
              </button>
            )}
          </div>
        </div>
        <div
          className="panel-reveal"
          ref={reveal}
          data-open={!!selected}
          inert={!selected}
        >
          <div
            className="panel"
            id={uid + "-desktop"}
            ref={panel}
            data-lenis-prevent
          >
            {createElement("wc-menu-lens", { "aria-hidden": true })}
            {desktopGroup && (
              <div className="inside" key={desktopId}>
                <MenuContents group={desktopGroup} pathname={normalized} />
              </div>
            )}
          </div>
        </div>
        <noscript>
          <nav className="wc-menu-noscript" aria-label="Site navigation">
            {(navigation.footer.length
              ? navigation.footer
              : navigation.groups.flatMap((g) =>
                  g.columns.flatMap((col) =>
                    col.flatMap((section) => section.items),
                  ),
                )
            ).map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </noscript>
      </div>
    </header>
  );
}
