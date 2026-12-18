import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
export function RelatedContent({
  title,
  links,
}: {
  title: string;
  links: { title: string; href: string }[];
}) {
  if (!links.length) return null;
  return (
    <section className="wi-section">
      <h2>{title}</h2>
      <div className="wi-service-list">
        {links.map((link) => (
          <Link href={link.href} key={link.href}>
            {link.title}
            <ArrowUpRight size={24} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
