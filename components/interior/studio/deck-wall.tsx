import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, X } from "@phosphor-icons/react";
import { gameDecks } from "@/lib/interior/game-decks";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";

const first = gameDecks.findIndex(deck => deck.key === "never-nothing");
const boards = [...gameDecks.slice(first), ...gameDecks.slice(0, first)];
const total = boards.length;
const step = 360 / total;
const wrap = (n: number) => (n % total + total) % total;
const pad = (n: number) => String(n).padStart(2, "0");

type Drag = { id: number; x: number; y: number; start: number; per: number; moved: boolean };

// Keep the animation loop off React's render path. Only the selected deck changes the caption.
function mountWall(section: HTMLElement, plain: boolean, onSelect: (front: number) => void) {
  const scene = section.querySelector<HTMLElement>(".nn-scene")!;
  const stage = section.querySelector<HTMLElement>(".nn-stage")!;
  const wheel = section.querySelector<HTMLElement>(".nn-wheel")!;
  const links = Array.from(wheel.querySelectorAll("a"));
  const inspect = section.querySelector<HTMLButtonElement>(".nn-inspect")!;
  const viewer = section.querySelector("dialog")!;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const events = new AbortController();
  const { signal } = events;
  let release: (() => void) | undefined;
  let drag: Drag | undefined;
  let radius = 0, travel = 0, frame = 0, settle = 0;
  let position = 0, target = 0, current = -1, progress = 0, scrollAngle = 0;

  function draw() {
    wheel.style.transform = `translateZ(${-radius}px) rotateY(${-position * step}deg)`;
    const front = wrap(Math.round(position));
    links.forEach((link, i) => {
      const face = Math.cos((i - position) * step * Math.PI / 180);
      const light = face > 0 ? .3 + .7 * face ** 1.6 : .3 + .12 * face;
      link.style.setProperty("--light", light.toFixed(2));
      if (link.inert !== (face < .3)) link.inert = face < .3;
      if (current !== front) {
        if (i === front) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    });
    if (current !== front) {
      current = front;
      onSelect(front);
    }
  }

  function animate() {
    frame = 0;
    const delta = target - position;
    if (Math.abs(delta) < .002 || !motion.matches || drag?.moved || viewer.open) {
      position = target;
    } else {
      position += delta * .18;
      frame = requestAnimationFrame(animate);
    }
    draw();
  }

  function turn(to: number) {
    target = to;
    if (!frame) animate();
  }

  function select(index: number) {
    clearTimeout(settle);
    scrollAngle = Math.round(index);
    turn(scrollAngle);
  }

  function scrollProgress() {
    if (!travel) return 0;
    const top = section.getBoundingClientRect().top;
    return Math.min(1, Math.max(0, -top / travel)) * (total - 1);
  }

  // Scroll by the change in angle so manual turns can loop without scrolling
  // the page. Keep fractional wheel movement when snapping to a deck.
  function scrollRack() {
    const next = scrollProgress();
    const change = next - progress;
    progress = next;
    if (!change || drag?.moved || viewer.open) return;
    clearTimeout(settle);
    scrollAngle += change;
    turn(scrollAngle);
    settle = window.setTimeout(() => turn(Math.round(scrollAngle)), 160);
  }

  function layout() {
    section.classList.toggle("pinned", motion.matches && !plain);
    if (scene.offsetHeight > innerHeight + 1) section.classList.remove("pinned");
    travel = section.classList.contains("pinned") ? section.clientHeight - scene.offsetHeight : 0;
    progress = scrollProgress();
    radius = Math.round(links[0].offsetHeight * .42 * total / (2 * Math.PI));
    links.forEach((link, i) => {
      link.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
    });
    draw();
  }

  function openDeck() {
    select(position);
    viewer.showModal();
    release = lockInteractionScroll();
  }
  inspect.addEventListener("click", openDeck, { signal });
  viewer.addEventListener("close", () => { release?.(); release = undefined; }, { signal });
  viewer.addEventListener("click", e => {
    if (e.target === viewer || e.target instanceof HTMLImageElement) viewer.close();
  }, { signal });
  section.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(button => {
    button.addEventListener("click", () => select(target + Number(button.dataset.step)), { signal });
  });
  section.addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    select(target + (e.key === "ArrowRight" ? 1 : -1));
  }, { signal });

  let suppressClick = false;
  stage.addEventListener("dragstart", e => e.preventDefault(), { signal });
  stage.addEventListener("pointerdown", e => {
    if (e.button || !e.isPrimary) return;
    suppressClick = false;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: position, per: links[0].offsetWidth * 1.4, moved: false };
  }, { signal });
  stage.addEventListener("pointermove", e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
      clearTimeout(settle);
      drag.moved = suppressClick = true;
    }
    turn(drag.start - dx / drag.per);
  }, { signal });
  function endDrag(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return;
    const moved = drag.moved;
    drag = undefined;
    stage.classList.remove("is-dragging");
    if (moved) select(position);
  }
  window.addEventListener("pointerup", endDrag, { signal });
  window.addEventListener("pointercancel", endDrag, { signal });
  // An implicitly captured touch moves from the link to the stage during a swipe.
  stage.addEventListener("lostpointercapture", e => {
    if (e.target === stage) endDrag(e);
  }, { signal });
  links.forEach((link, i) => {
    link.tabIndex = -1;
    link.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (suppressClick && e.detail) return;
      inspect.focus({ preventScroll: true });
      if (i === current) openDeck();
      else select(position + wrap(i - position + total / 2) - total / 2);
    }, { signal });
  });

  section.classList.add("ready");
  section.style.setProperty("--travel", (total - 1) * 25 + "svh");
  layout();
  document.fonts.ready.then(() => { if (!signal.aborted) layout(); });
  window.addEventListener("resize", layout, { signal });
  window.addEventListener("scroll", scrollRack, { passive: true, signal });
  motion.addEventListener("change", layout, { signal });
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    clearTimeout(settle);
    if (viewer.open) viewer.close();
    release?.();
  };
}

function Step({ next = false }: { next?: boolean }) {
  const Arrow = next ? ArrowRight : ArrowLeft;
  return (
    <button data-step={next ? 1 : -1} aria-label={next ? "Next deck" : "Previous deck"}>
      <Arrow className="icon" />
    </button>
  );
}

export function DeckWall({ plain }: { plain: boolean }) {
  const section = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const board = boards[current];
  useEffect(() => mountWall(section.current!, plain, setCurrent), [plain]);

  return (
    <section className="nn" id="never" aria-labelledby="nn-title" ref={section}>
      <div className="nn-scene">
        <div className="nn-story">
          <h2 id="nn-title"><Image unoptimized src="/api/proof-media/studio-never-nothing.svg" alt="Never Nothing" width={374} height={249} /></h2>
          <p>When I was starting out, I’d spend hours on a design with no client in sight. Half the time I couldn’t tell you who it was for, what it would go on or if anybody would ever see it.</p>
          <blockquote>I didn’t know what it was going to turn into. I just knew it was <em>never nothing.</em></blockquote>
        </div>
        <div className="nn-rack" role="group" aria-roledescription="carousel" aria-label="Skateboard artwork">
          <div className="nn-stage">
            <div className="nn-wheel">
              {boards.map(deck => (
                <a key={deck.key} href={deck.full}>
                  <Image unoptimized src={deck.src} alt={deck.title} width={299} height={1100} />
                </a>
              ))}
            </div>
          </div>
          <div className="nn-controls">
            <Step />
            <button className="nn-inspect" aria-haspopup="dialog">
              <span className="nn-count">{pad(current + 1)} / {pad(total)}</span>
              <strong aria-live="polite">{board.title}</strong>
              <span className="nn-view"><Eye className="icon" /> Inspect deck</span>
            </button>
            <Step next />
          </div>
          <dialog className="nn-dialog" aria-labelledby="nn-caption" data-lenis-prevent>
            <button className="nn-close" aria-label="Close artwork" onClick={e => e.currentTarget.closest("dialog")?.close()}>
              <X className="icon" />
            </button>
            <Image unoptimized src={board.full} width={1024} height={1536} alt={board.title + " skateboard artwork"} />
            <div className="nn-controls">
              <Step />
              <strong id="nn-caption" aria-live="polite">{board.title}</strong>
              <Step next />
            </div>
          </dialog>
        </div>
      </div>
    </section>
  );
}
