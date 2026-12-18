import Image from "next/image";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { ORBIT_WORLDS } from "@/lib/home/orbit-worlds";
import { routes, serviceRoutes } from "@/lib/interior/routes";
import type { createViewer } from "./model-viewer";

const studios = {
  designs: {
    name: "Designs", work: "Identity, illustration & print",
    alt: "A miniature island of studio sketches, tools and artwork",
    description: "I draw the marks, build the identity and prepare the art for everything from a school seal to a shirt.",
    links: [["Explore the work", routes.work], ["Start a project", routes.brief]],
  },
  labs: {
    name: "Labs", work: "Websites, software & games",
    alt: "The WestCose Labs server workshop with a satellite dish",
    description: "I build the sites, tools and playable worlds behind the artwork. You’ll find my technical write-ups and open-source projects here.",
    links: [["See Labs projects", "https://westcoselabs.com/projects"], ["Discuss a website", "https://westcoselabs.com/contact"]],
  },
  shop: {
    name: "Shop", work: "Apparel, prints & goods",
    alt: "The apparel shop with a WestCose sign",
    description: "Want a WestCose piece of your own? This is where my drawings turn into studio apparel, prints and goods.",
    links: [["Visit the shop", "https://shop.westcose.com"], ["Commission apparel", serviceRoutes["apparel-merchandise"]]],
  },
};

function mountTour(section: HTMLElement) {
  const view = section.querySelector<HTMLElement>(".planetarium")!;
  const dust = section.querySelector<HTMLElement>(".stardust")!;
  const controls = Array.from(view.querySelectorAll<HTMLAnchorElement>(".rail a"));
  const copies = Array.from(view.querySelectorAll<HTMLElement>(".world-copy"));
  const stills = Array.from(view.querySelectorAll<HTMLElement>(".still"));
  const motion = matchMedia("(prefers-reduced-motion:no-preference)");
  const pin = matchMedia("(min-width:821px) and (min-height:661px) and (prefers-reduced-motion:no-preference)");
  const events = new AbortController();
  const { signal } = events;
  let active = -1, frame = 0;
  let viewer: ReturnType<typeof createViewer>;

  function activate(index: number) {
    if (active === index) return;
    const initial = active === -1;
    active = index;
    view.dataset.index = String(index);
    controls.forEach((button, i) => {
      if (i === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      copies[i].hidden = i !== index;
      stills[i].setAttribute("aria-hidden", String(i !== index));
    });
    if (!initial && motion.matches) {
      copies[index].animate(
        [{ transform: "translateY(22px)", clipPath: "inset(0 0 75% 0)" }, { transform: "none", clipPath: "inset(0)" }],
        { duration: 580, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    }
    viewer?.show(index);
  }

  function choose(index: number) {
    activate(index);
    if (pin.matches) {
      const span = section.offsetHeight - view.offsetHeight;
      const destination = scrollY + section.getBoundingClientRect().top + span * [.06, .5, .94][index];
      window.scrollTo({ top: destination, behavior: "instant" });
    }
    history.replaceState(history.state, "", "#" + copies[index].id);
    update();
  }

  function paint() {
    frame = 0;
    const bounds = section.getBoundingClientRect();
    if (bounds.top > innerHeight || bounds.bottom < 0) return;
    const span = Math.max(bounds.height - view.offsetHeight, 1);
    const progress = Math.min(1, Math.max(0, -bounds.top / span));
    if (pin.matches) {
      activate(Math.min(2, Math.floor(progress * 3)));
      dust.style.transform = "translateY(" + (-progress * 7) + "%)";
    }
    const fraction = pin.matches
      ? progress * 3 - active - .5
      : (innerHeight - bounds.top) / (innerHeight + bounds.height) - .5;
    viewer?.tilt(motion.matches ? fraction : 0);
  }

  function update() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(paint);
  }

  controls.forEach((control, i) => {
    control.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // The rail moves to a chapter within the pin. Lenis would scroll to a hidden caption.
      event.stopPropagation();
      choose(i);
    }, { signal });
    control.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next = (i + (event.key === "ArrowRight" ? 1 : 2)) % 3;
      controls[next].focus({ preventScroll: true });
      choose(next);
    }, { signal });
  });

  section.classList.add("enhanced");
  const linked = copies.findIndex(copy => "#" + copy.id === location.hash);
  activate(Math.max(0, linked));
  window.addEventListener("scroll", update, { signal, passive: true });
  window.addEventListener("resize", update, { signal });
  pin.addEventListener("change", update, { signal });
  motion.addEventListener("change", update, { signal });
  document.fonts.ready.then(() => {
    if (signal.aborted) return;
    if (linked >= 0) {
      if (!pin.matches) section.scrollIntoView({ behavior: "instant" });
      choose(linked);
    }
    update();
  });
  update();

  // Static renders stay visible while the renderer or a model loads, and
  // remain usable when data saving is on or the browser lacks WebGL.
  const vicinity = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting || signal.aborted) return;
    vicinity.disconnect();
    if ((navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData) return;
    try {
      const { createViewer } = await import("./model-viewer");
      if (signal.aborted) return;
      viewer = createViewer(view, motion);
      viewer?.show(active);
      update();
    } catch {
      viewer?.dispose();
    }
  }, { rootMargin: "700px 0px" });
  vicinity.observe(section);

  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    vicinity.disconnect();
    viewer?.dispose();
  };
}

export function StudioTour() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => mountTour(section.current!), []);
  return (
    <section id="studios" className="studios orbit" ref={section} aria-label="The three WestCose studios">
      <div className="planetarium" data-index="0">
        <div className="stardust" aria-hidden="true">
          {Array.from({ length: 104 }, (_, i) => {
            const n = i + 1;
            return <i key={n} style={{
              left: (n * 61.8034 % 100).toFixed(3) + "%",
              top: (Math.sin(n * 8.183) * 49 + 50).toFixed(3) + "%",
              opacity: (n * 3.123 % .62).toFixed(3),
            }} />;
          })}
        </div>
        <div className="orbit-layout">
          <nav className="rail" aria-label="Choose a studio">
            {ORBIT_WORLDS.map(({ id, previewSrc }, i) => (
              <a key={id} href={"#" + id} aria-current={i === 0 ? "true" : undefined}>
                <Image unoptimized src={previewSrc} alt="" width={60} height={60} />
                <span>{studios[id].name}<small>{studios[id].work}</small></span>
                <ArrowDown className="icon" />
              </a>
            ))}
          </nav>
          <div className="viewer">
            <div className="orbit-ruler" aria-hidden="true"><i /><i /></div>
            <div className="stage">
              {ORBIT_WORLDS.map(({ id, previewSrc }) => (
                <Image key={id} unoptimized className="still" src={previewSrc} alt={studios[id].alt} width={1254} height={1254} />
              ))}
              <canvas aria-hidden="true" />
            </div>
            <div className="turn" hidden>
              <button data-spin="-1" aria-label="Rotate left"><ArrowLeft className="icon" /></button>
              <button className="reset" aria-label="Reset camera">Reset view</button>
              <button data-spin="1" aria-label="Rotate right"><ArrowRight className="icon" /></button>
            </div>
            <span className="status" role="status" />
          </div>
          <div className="captions">
            {ORBIT_WORLDS.map(({ id }) => (
              <article key={id} id={id} className="world-copy">
                <h2>WestCose<br /><em>{studios[id].name}.</em></h2>
                <p>{studios[id].description}</p>
                <div className="actions">
                  {studios[id].links.map(([label, href], index) => (
                    <Link key={href} href={href} className={index ? "link" : "cta"}
                      {...(href.startsWith("https:") ? { target: "_blank", rel: "noopener" } : {})}>
                      {label} <ArrowUpRight className="icon" />
                    </Link>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
