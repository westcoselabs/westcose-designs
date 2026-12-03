"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ArrowUpRight, CaretDown, List, X } from "@phosphor-icons/react";
import { MenuContents } from "./site-index";
import { interiorNavCurrent } from "@/lib/interior/routes";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";
import type { NavigationModel } from "@/lib/navigation";

export function SiteHeader({ navigation }: { navigation: NavigationModel }) {
  const pathname = usePathname();
  return (
    <Navigation key={pathname} pathname={pathname} navigation={navigation} />
  );
}

function Navigation({
  pathname,
  navigation,
}: {
  pathname: string;
  navigation: NavigationModel;
}) {
  const normalized = pathname.replace(/\/$/, "") + "/";
  const uid = useId();
  const [active, setActive] = useState<string | null>(null);
  const [desktopId, setDesktopId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dock = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef<string | null>(null);
  const selected = navigation.groups.find((g) => g.id === active);
  const desktopGroup = navigation.groups.find((g) => g.id === desktopId);
  const close = useCallback(() => {
    clearTimeout(timer.current);
    hovered.current = null;
    setActive(null);
    setMobileOpen(false);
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
  useEffect(
    () => (mobileOpen ? lockInteractionScroll() : undefined),
    [mobileOpen],
  );

  useLayoutEffect(() => {
    if (mobileOpen && active) {
      const sheet = dock.current?.querySelector<HTMLElement>(".sheet");
      const heading = sheet?.querySelector<HTMLElement>(
        '[aria-expanded="true"]',
      );
      if (sheet && heading)
        sheet.scrollTop +=
          heading.getBoundingClientRect().top -
          sheet.getBoundingClientRect().top -
          9;
    }
    const button = tabs.current?.querySelector<HTMLElement>(
      '[aria-expanded="true"]',
    );
    function measure() {
      if (reveal.current)
        reveal.current.style.height =
          active && !mobileOpen && panel.current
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
  }, [active, mobileOpen]);

  function clickSection(id: string, pointerClick: boolean) {
    clearTimeout(timer.current);
    if (!mobileOpen) setDesktopId(id);
    if (!(pointerClick && hovered.current === id && active === id))
      setActive(active === id ? null : id);
    hovered.current = null;
  }
  const work = navigation.primary.find(item => item.href === "/portfolio/");
  const open = !!selected || mobileOpen;
  return (
    <header
      className="wc-site-header wc-glass-menu"
      data-site-header
      data-index-open={open || undefined}
      data-interior={pathname !== "/" || undefined}
      data-nav-theme={
        pathname === "/"
          ? undefined
          : navigation.darkPaths.includes(normalized)
            ? "dark"
            : "light"
      }
    >
      <div className="scrim" data-open={open} aria-hidden="true" />
      <div
        className="dock"
        ref={dock}
        onClick={(e) => {
          if (
            (e.target as Element).closest("a") &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.shiftKey &&
            !e.altKey
          )
            close();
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
            !mobileOpen &&
            hovered.current &&
            !dock.current?.querySelector(":focus-visible")
          )
            timer.current = setTimeout(close, 260);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            if (active && mobileOpen) {
              dock.current
                ?.querySelector<HTMLButtonElement>(
                  '.section-toggle[aria-expanded="true"]',
                )
                ?.focus();
              setActive(null);
            } else {
              (mobileOpen
                ? toggle.current
                : tabs.current?.querySelector<HTMLButtonElement>(
                    '[aria-expanded="true"]',
                  )
              )?.focus();
              close();
            }
          }
          if (e.key !== "Tab" || !active || mobileOpen) return;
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
          {work && <Link className="work-direct tab" href={work.href}>Work</Link>}
          <nav ref={tabs} className="tabs" aria-label="Primary">
            <span
              ref={pill}
              className="pill"
              style={{ opacity: selected ? 1 : 0 }}
              aria-hidden="true"
            />
            {work && <Link className="tab work-direct" href={work.href} aria-current={interiorNavCurrent(pathname,"/portfolio/") ? "location" : undefined} onPointerEnter={close}>Work</Link>}
            {navigation.groups.map((group) => (
              <button
                type="button"
                key={group.id}
                className="tab"
                aria-expanded={active === group.id && !mobileOpen}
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
            <Link className="brief" href={navigation.projectHref}>
              Start a Project{" "}
              <ArrowUpRight className="arrow" aria-hidden="true" />
            </Link>
            {!!navigation.groups.length && (
              <button
                type="button"
                ref={toggle}
                className="sheet-toggle"
                aria-label={mobileOpen ? "Close menu" : "Menu"}
                aria-controls={uid + "-sheet"}
                aria-expanded={mobileOpen}
                onClick={() => {
                  close();
                  setMobileOpen(!mobileOpen);
                }}
              >
                {mobileOpen ? <X size={20} /> : <List size={20} />}
              </button>
            )}
          </div>
        </div>
        <div
          className="panel-reveal"
          ref={reveal}
          data-open={!!selected && !mobileOpen}
          inert={!selected || mobileOpen}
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
        <nav
          className="sheet"
          id={uid + "-sheet"}
          hidden={!mobileOpen}
          aria-label="Mobile navigation"
          data-lenis-prevent
        >
          {createElement("wc-menu-lens", { "aria-hidden": true })}
          {navigation.groups.map((group) => (
            <div key={group.id}>
              <button
                type="button"
                className="section-toggle"
                aria-expanded={active === group.id && mobileOpen}
                aria-controls={uid + group.id}
                aria-current={
                  interiorNavCurrent(pathname, group.href)
                    ? "location"
                    : undefined
                }
                onClick={() => clickSection(group.id, false)}
              >
                {group.label}
                <CaretDown className="caret" aria-hidden="true" />
              </button>
              <div
                className="sheet-body"
                id={uid + group.id}
                hidden={active !== group.id || !mobileOpen}
              >
                {active === group.id && mobileOpen && (
                  <MenuContents group={group} pathname={normalized} />
                )}
              </div>
            </div>
          ))}
        </nav>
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
