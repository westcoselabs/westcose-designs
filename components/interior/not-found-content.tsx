import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { InkAtmosphere } from "./motion/ink-atmosphere";
import { EditorialLines } from "./lines";
import { getNavigationModel } from "@/lib/navigation-model";

/** Shared by the root and interior boundaries without nesting main landmarks. */
export async function NotFoundContent() {
  const navigation = await getNavigationModel();
  const doors = [
    { label: "Return home", href: "/" },
    ...navigation.groups.filter(group => ["work", "services", "studio"].includes(group.id)).map(group => ({ label: group.label === "Work" ? "See the work" : group.label === "Services" ? "Browse services" : "Meet the studio", href: group.href })),
    { label: "Start a project", href: navigation.projectHref },
  ];
  return <div className="wi-ink wi-opening-stage wi-film wi-misprint" data-wi-stage data-nav-surface="dark">
    <InkAtmosphere accent="#f15a17" energy={0.9} />
    <p className="wi-chapter-word" aria-hidden="true" data-wi-chapter>404</p>
    <div className="wi-wrap">
      <header className="wi-heading wi-misprint__opening" data-wi-opening>
        <p className="wi-eyebrow">Misprint / 404</p>
        <h1 tabIndex={-1}><EditorialLines text={"This sheet\ndidn’t print"} stop /></h1>
        <div className="wi-lede"><p>The page you asked for isn’t on the press. Everything else in the studio is one step away.</p></div>
      </header>
      <nav className="wi-service-list wi-misprint__doors" aria-label="Where next">
        {doors.map(door => <Link href={door.href} key={door.href}>{door.label}<ArrowUpRight size={24} aria-hidden="true" /></Link>)}
      </nav>
    </div>
  </div>;
}
