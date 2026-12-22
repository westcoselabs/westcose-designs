import { Browser, PenNib, Shapes, TShirt } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { SceneShell } from "@/components/home/scene-shell";
import { LiquidHeroReveal } from "@/components/home/motion/liquid-hero-reveal";
import { interiorRoutesEnabled } from "@/lib/interior/release";
import { routes, serviceRoutes } from "@/lib/interior/routes";
import { homeAnchors } from "@/lib/home/anchors";

const services = [
  {
    name: "Brand Identity",
    detail: "Logos & visual systems",
    open: "Marks, type, color, guidelines",
    Icon: Shapes,
    href: serviceRoutes["brand-identity"],
    fallback: "#scene-03",
  },
  {
    name: "Illustration",
    detail: "Custom artwork",
    open: "Posters, characters, key art",
    Icon: PenNib,
    href: serviceRoutes.illustration,
    fallback: homeAnchors.work,
  },
  {
    name: "Apparel & Merch",
    detail: "Graphics for print",
    open: "Tees, caps, print-ready files",
    Icon: TShirt,
    href: serviceRoutes["apparel-merchandise"],
    fallback: "#scene-04",
  },
  {
    name: "Web Design",
    detail: "Sites & interfaces",
    open: "Designed and built to fit the brand",
    Icon: Browser,
    href: serviceRoutes["web-interface"],
    fallback: "#scene-05",
  },
];

export function Scene01LiquidHero() {
  const interiors = interiorRoutesEnabled();
  return (
    <SceneShell
      sceneId="scene-01"
      className="wc-scene-liquid wc-coastal-hero"
      labelledBy="scene-01-title"
    >
      <LiquidHeroReveal>
        <picture className="wc-coastal-hero__art" data-hero-art>
          <source
            media="(max-aspect-ratio: 1/1)"
            srcSet="/experience/hero/molten/coast-phone.webp"
          />
          <Image
            src="/experience/hero/molten/coast.webp"
            alt="A woman in sunglasses, a breaking wave and the WestCose Motel at sunset."
            width={2950}
            height={1407}
            unoptimized
            loading="eager"
            fetchPriority="high"
          />
        </picture>
        <canvas className="wc-molten-canvas" aria-hidden="true" />
        <div className="copy wc-coastal-hero__copy">
          <h1 className="kicker" id="scene-01-title" tabIndex={-1}>Graphic design in Bakersfield, CA</h1>
          <p className="wc-hero-display">
            {["We build", "Things people", "Remember."].map((line) => (
              <span key={line}>
                <b>{line}</b>{" "}
              </span>
            ))}
          </p>
          <p className="lead">
            Branding, illustration, apparel and web design, crafted in the WestCose style.
          </p>
          <Link
            className="btn wc-coastal-hero__cta"
            href={interiors ? routes.work : homeAnchors.work}
            prefetch={false}
          >
            <span>View our work</span>
          </Link>
        </div>
        <nav className="deck" id="hero-services" aria-label="Explore our services">
          {services.map(({ name, Icon, detail, open, href, fallback }) => (
            <Link
              className="card wc-hero-service"
              key={name}
              href={interiors ? href : fallback}
              prefetch={false}
              aria-label={name}
            >
              <Icon className="still-icon" aria-hidden="true" size={36} />
              <span className="words">
                <strong>{name}</strong>
                <span className="line">
                  <i>{detail}</i>
                  <i>{open}</i>
                </span>
              </span>
            </Link>
          ))}
        </nav>
        <div className="dots" role="group" aria-label="Show a service">
          {services.map(({ name }) => (
            <button key={name} type="button" aria-label={`Show ${name}`}>
              <i />
            </button>
          ))}
        </div>
      </LiquidHeroReveal>
    </SceneShell>
  );
}
