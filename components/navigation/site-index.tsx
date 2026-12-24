import { TransitionLink as Link } from "@/components/navigation/page-transition";
import {
  ArrowUpRight,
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
} from "@phosphor-icons/react";
import type { NavigationGroup } from "@/lib/navigation";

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
