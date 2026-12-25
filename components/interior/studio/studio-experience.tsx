"use client";

import { ControlLens } from "@/components/ui/control-lens";
import Image from "next/image";
import { TransitionLink as Link } from "@/components/navigation/page-transition";
import { useEffect, useRef, useState } from "react";
import { ArrowClockwise, ArrowDown, ArrowUpRight, Eye } from "@phosphor-icons/react";
import { projectUrl, routes } from "@/lib/interior/routes";
import { StudioTour } from "./studio-tour";
import { Resume } from "./resume";
import { DeckWall } from "./deck-wall";

const selected = [
  ["greenfield", "Greenfield", "District seal and visual identity", "greenfield-seal", 1600, 1600],
  ["mnt", "MNT", "The Golfing Bear illustration for a shirt back", "mnt-golf", 1252, 1600],
  ["lafferty-daniels", "Lafferty Daniels", "The Waterbury flag repeat for a polo and cap", "lafferty-polo", 1600, 1600],
  ["simply-decorated", "Simply Decorated", "Riley’s identity, estate-sale flyer and website", "riley-desktop", 1294, 1159],
] as const;

const audiences = [
  ["streetwear", "Streetwear"], ["golf", "Golf"], ["lifestyle", "Lifestyle"],
  ["corporate", "Corporate identity"], ["industrial-trade", "Industrial & trade"],
  ["education", "Schools & institutions"],
];

function Introduction({ plain }: { plain: boolean }) {
  const portrait = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const replayed = useRef(false);

  useEffect(() => {
    const art = portrait.current!;
    const section = origin.current!;
    const word = name.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const pointer = matchMedia("(hover:hover) and (pointer:fine)");
    let frame = 0;

    function paint() {
      frame = 0;
      const bounds = section.getBoundingClientRect();
      const height = innerHeight;
      const moving = !plain && motion.matches;
      const intro = moving ? Math.min(1, Math.max(0, scrollY / height)) : 0;
      art.style.setProperty("--drift", -120 * intro + "px");
      art.style.setProperty("--lift", 80 * intro + "px");
      if (!moving) {
        art.style.removeProperty("--px");
        art.style.removeProperty("--tx");
      }
      if (bounds.top > height || bounds.bottom < 0) replayed.current = false;
      const wide = innerWidth > 820;
      const t = ((wide ? .47 : .84) - bounds.top / height) / (wide ? .77 : .45);
      const remaining = !moving || replayed.current ? 0 : (1 - Math.max(0, Math.min(t, 1))) ** 3;
      word.style.setProperty("--shift", -24 * remaining + "%");
      word.style.setProperty("--slide", -145 * remaining + "%");
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function parallax(event: PointerEvent) {
      if (plain || !motion.matches || !pointer.matches || scrollY > innerHeight) return;
      const x = event.clientX / innerWidth - .5;
      art.style.setProperty("--px", 15 * x + "px");
      art.style.setProperty("--tx", -28 * x + "px");
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pointermove", parallax, { passive: true });
    motion.addEventListener("change", schedule);
    paint();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", parallax);
      motion.removeEventListener("change", schedule);
    };
  }, [plain]);

  function replay() {
    const word = name.current!;
    replayed.current = true;
    word.style.setProperty("--shift", "0%");
    word.style.setProperty("--slide", "0%");
    word.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    const options = { duration: 1250, easing: "cubic-bezier(.25,.85,.18,1)" };
    word.animate({ transform: ["translateX(-24%)", "translateX(0)"] }, options);
    word.firstElementChild!.animate({ transform: ["translateX(-145%)", "translateX(0)"] }, options);
  }

  return (
    <>
      <section className="poster" aria-labelledby="name">
        <div className="outline" aria-hidden="true">WestCose</div>
        <div className="headline">
          <h1 className="where" id="name" tabIndex={-1}>Brandon Francis · WestCose Designs</h1>
          <div className="studio-name"><span>Brandon</span> <span>Francis.</span></div>
          <p>Designer, illustrator and developer<br /> in Bakersfield, California.</p>
          <div className="actions">
            <a className="cta" href="#studios" data-wc-control="primary"><ControlLens />Meet the studios <ArrowDown className="icon" /></a>
            <a className="link" href="#experience">Read my résumé <ArrowDown className="icon" /></a>
          </div>
        </div>
        <div className="paste-up" ref={portrait}>
          <div className="paint" aria-hidden="true">
            <Image unoptimized src="/api/proof-media/studio-graffiti.webp" alt="" width={1500} height={844} loading="eager" fetchPriority="high" />
          </div>
          <div className="cutout">
            <svg className="photo" viewBox="0 0 640 640" role="img" aria-label="Brandon Francis in a backward baseball cap">
              <defs>
                <path id="studio-profile" d="M104 624 L115 594 Q123 551 131 515 L139 477 Q144 432 166 420 Q182 400 206 391 Q247 369 253 371 L266 353 Q268 334 255 320 Q238 300 233 277 Q231 249 238 212 L239 190 Q235 176 244 141 Q250 113 292 86 Q330 66 382 99 C412 118 418 145 414 218 Q429 214 420 244 L416 271 Q410 286 395 286 L392 345 Q410 340 411 355 L430 382 C475 412 496 409 541 469 Q560 482 563 502 L575 551 L581 601 L585 633 L525 626 L471 640 L407 630 L383 635 L348 629 L234 638 L203 628 L161 635 Z" />
                <clipPath id="studio-crop"><use href="#studio-profile" /></clipPath>
              </defs>
              <use href="#studio-profile" fill="#111" stroke="#f15a17" strokeWidth={5} strokeLinejoin="round" />
              <image width="640" height="640" href="/api/proof-media/studio-headshot.webp" clipPath="url(#studio-crop)" />
            </svg>
          </div>
          <a className="sticky-note" href="#origin">“You spelled ‘coast’ wrong.” <ArrowDown className="icon" /></a>
          <a href="#never" className="patch" aria-label="WestCose Designs patch — Read the story of Never Nothing">
            <Image unoptimized src="/api/proof-media/service-identity-patch.svg" alt="" width={150} height={150} />
          </a>
        </div>
        <a className="scroll-hint" href="#origin"><ArrowDown className="icon" /> Scroll for the story</a>
        <a className="variant" href="#selected">Selected work <ArrowDown className="icon" /></a>
      </section>
      <section id="origin" className="origin" ref={origin}>
        <div className="origin-scene">
          <h2>“You spelled ‘coast’ wrong.”</h2>
          <div className="word" aria-hidden="true" ref={name}><span>West</span>Cose</div>
          <div className="memory">
            <h3>I get that a lot.</h3>
            <p>Cose was my graffiti tag back in the Midwest. When I moved to California, I put West in front of it. By the time I traded spray cans for a digital canvas, I already had a name for my studio. <b>WestCose Designs.</b></p>
            <button data-replay className="link" onClick={replay}><ArrowClockwise className="icon" /> Replay the name</button>
          </div>
        </div>
      </section>
    </>
  );
}

function SelectedWork() {
  return (
    <section className="work" id="selected">
      <div className="work-title">
        <h2>Selected work</h2>
        <Link href={routes.work} className="link">All work <ArrowUpRight className="icon" /></Link>
      </div>
      <div className="pieces">
        {selected.map(([slug, label, caption, art, width, height]) => (
          <Link key={slug} href={projectUrl(slug)} prefetch={false}>
            <figure>
              <div><Image unoptimized src={`/api/proof-media/${art}.webp`} alt="" width={width} height={height} /></div>
              <figcaption><b>{label}<ArrowUpRight className="icon" /></b><span>{caption}</span></figcaption>
            </figure>
          </Link>
        ))}
      </div>
      <div className="audience">
        <h3>Who I work with</h3>
        {audiences.map(([id, label]) => (
          <Link key={id} href={routes.work + "?audience=" + id} prefetch={false}>{label}</Link>
        ))}
      </div>
    </section>
  );
}

function WestCoseWorld() {
  const [street, setStreet] = useState(false);
  return (
    <section className="world" id="world">
      <div className={street ? "world-picture close-up" : "world-picture"}>
        <Image unoptimized src="/api/proof-media/studio-world.webp" width={1672} height={941} alt="WestCose World, a miniature coastal town on a spherical island" aria-hidden={street} />
        <Image unoptimized className="street" src="/api/proof-media/studio-street.webp" width={1920} height={1080} alt="The shop in WestCose World" aria-hidden={!street} />
        <button className="cta" data-view aria-pressed={street} onClick={() => setStreet(!street)}>
          <Eye className="icon" /> {street ? "Island view" : "Street view"}
        </button>
      </div>
      <div>
        <h2>WestCose World</h2>
        <p>My playable portfolio. I took the art off the page and put it on shop walls, shirts and skateboards. Pick a board and take a look around.</p>
        <div className="actions">
          <a href="https://world.westcose.com" className="cta" target="_blank" rel="noopener" data-wc-control="primary"><ControlLens />Play WestCose World <ArrowUpRight className="icon" /></a>
          <Link href={projectUrl("westcose-world")} className="link">See the artwork <ArrowUpRight className="icon" /></Link>
          <a href="https://westcoselabs.com/projects/westcose-world" className="link" target="_blank" rel="noopener">How I built it <ArrowUpRight className="icon" /></a>
        </div>
      </div>
    </section>
  );
}

export function StudioExperience() {
  const [plain, setPlain] = useState(false);
  useEffect(() => {
    // The pin lengths are only known after hydration. Keep direct section links
    // aligned when the tour and deck wall have measured their scenes.
    const hash = location.hash;
    if (!["#studios", "#experience", "#selected", "#never", "#world"].includes(hash)) return;
    const frame = requestAnimationFrame(() => {
      if (location.hash === hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <article className={plain ? "wc-studio-page plain" : "wc-studio-page"} data-nav-surface="dark">
      <Introduction plain={plain} />
      <StudioTour />
      <Resume plain={plain} onPlain={setPlain} />
      <SelectedWork />
      <DeckWall plain={plain} />
      <WestCoseWorld />
    </article>
  );
}
