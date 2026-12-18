import { TransitionLink as Link } from "@/components/navigation/page-transition";
import {
  ArrowUpRight,
  BaseballCap,
  BookOpen,
  Browser,
  CaretRight,
  EnvelopeSimple,
  Factory,
  Flask,
  GameController,
  Globe,
  GraduationCap,
  HouseLine,
  Megaphone,
  Newspaper,
  Notebook,
  Package,
  Path,
  PenNib,
  ScribbleLoop,
  Seal,
  Shapes,
  Signpost,
  Stack,
  Storefront,
  TShirt,
  UserCircle,
} from "@phosphor-icons/react";
import type { NavigationGroup } from "@/lib/navigation";
import { routes, serviceRoutes } from "@/lib/interior/routes";

const icons = {
  BaseballCap,
  BookOpen,
  Browser,
  Factory,
  Flask,
  GameController,
  GraduationCap,
  HouseLine,
  Megaphone,
  Newspaper,
  Notebook,
  Package,
  Path,
  PenNib,
  ScribbleLoop,
  Seal,
  Shapes,
  Signpost,
  Stack,
  Storefront,
  TShirt,
};

type MenuProps = {
  group: NavigationGroup;
  pathname: string;
};

const studioIcons = new Map<string, typeof Stack>([
  [routes.studio, UserCircle],
  [routes.capabilities, Stack],
  [routes.contact, EnvelopeSimple],
  ["https://westcoselabs.com", Flask],
  [routes.shop, Storefront],
  ["https://world.westcose.com", Globe],
]);

export function MobileMenuContents({ group, pathname }: MenuProps) {
  return (
    <>
      {group.columns.flatMap(column => column.flatMap(section => section.items)).map(item => {
        const external = item.href.startsWith("https://");
        const Icon = studioIcons.get(item.href) ?? icons[item.icon as keyof typeof icons] ?? HouseLine;
        const Arrow = external ? ArrowUpRight : CaretRight;
        return (
          <Link key={item.href} className="sheet-row" prefetch={false} href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}>
            <Icon size={21} aria-hidden="true" />
            {item.href === serviceRoutes["print-design"] ? "Print Design" : item.label}
            <Arrow size={16} aria-hidden="true" />
          </Link>
        );
      })}
      {group.shortcuts.map(item => (
        <Link key={item.href} className="sheet-shortcut" href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}>
          {item.label}
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      ))}
    </>
  );
}

export function MenuContents({ group, pathname }: MenuProps) {
  return (
    <>
      <div className="directory">
        <div className="groups">
          {group.columns.map((column) => (
            <div className="column" key={column[0].label}>
              {column.map((section) => (
                <section className="group" key={section.label}>
                  <h2>{section.label}</h2>
                  {section.items.map((item) => {
                    const Icon =
                      icons[item.icon as keyof typeof icons] ?? Shapes;
                    return (
                      <Link
                        prefetch={false}
                        className="item"
                        data-color={item.tone}
                        key={item.href}
                        href={item.href}
                        aria-current={
                          pathname === item.href ? "page" : undefined
                        }
                      >
                        <span className="tile">
                          <Icon size={20} weight="duotone" aria-hidden="true" />
                        </span>
                        <span className="copy">
                          <strong>{item.label}</strong>
                          <small>{item.detail}</small>
                        </span>
                      </Link>
                    );
                  })}
                </section>
              ))}
            </div>
          ))}
        </div>
        <div className="foot">
          {group.shortcuts.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
