"use client";

import { useRef, type ReactNode } from "react";

import {
  BRAND_DEVELOPMENT_BEATS,
  BRAND_DEVELOPMENT_WALL,
} from "@/lib/home/brand-development-manifest";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

type BrandDevelopmentSceneMotionProps = {
  children: ReactNode;
};

const MOTION_QUERY =
  "(prefers-reduced-motion: no-preference) and (forced-colors: none)";
const POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const BEAT_COUNT = BRAND_DEVELOPMENT_BEATS.length;
const COLOR_INDEX = BRAND_DEVELOPMENT_BEATS.findIndex(
  (beat) => beat.id === "color",
);

// Camera path, in scene progress. The intro hands over to chapter one, the
// camera dollies board to board (holding on each), then the final board
// pulls back into the wall of marks.
const INTRO_EXIT = 0.05;
const JOURNEY = [0.08, 0.78] as const;
const HOLD = 0.35;
const FINALE = [0.8, 0.95] as const;

// Board spacing along z, in px, against the stage's 1400px perspective.
const DEPTH = 1150;
// Where each upcoming board waits, per unit of depth (× board width/height),
// and which way it is turned. Alternating sides make the path snake.
const APPROACH: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.62, -0.62],
  [-0.6, 0.58],
  [0.66, 0.56],
  [-0.56, -0.6],
  [0.6, -0.56],
];
// Gutter between wall tiles, as a share of a tile's width.
const WALL_GAP = 0.06;

type Placement = {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  s?: number;
  o?: number;
};

type Slot = { x: number; y: number; delay: number; depth: number };

const clamp01 = gsap.utils.clamp(0, 1);

function normalized(progress: number, start: number, end: number) {
  return clamp01((progress - start) / (end - start));
}

function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

// Centred on its anchor, then moved through the camera's space.
function place(
  element: HTMLElement,
  { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, o = 1 }: Placement,
) {
  const visible = o > 0.002;
  element.style.visibility = visible ? "visible" : "hidden";

  if (!visible) {
    return;
  }

  element.style.opacity = o >= 0.999 ? "1" : o.toFixed(3);
  element.style.transform =
    `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
    `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(4)})`;
}

export function BrandDevelopmentSceneMotion({
  children,
}: BrandDevelopmentSceneMotionProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      const scene = scope?.closest<HTMLElement>("[data-home-scene-id]");

      if (!scope || !scene) {
        return;
      }

      const media = gsap.matchMedia();

      media.add(MOTION_QUERY, () => {
        const query = <T extends HTMLElement>(selector: string) =>
          gsap.utils.toArray<T>(selector, scope);
        const intro = scope.querySelector<HTMLElement>(
          "[data-brand-development-intro]",
        );
        const camera = scope.querySelector<HTMLElement>(
          "[data-brand-development-camera]",
        );
        const world = scope.querySelector<HTMLElement>(
          "[data-brand-development-world]",
        );
        const guides = scope.querySelector<HTMLElement>(
          "[data-brand-development-guides]",
        );
        const glow = scope.querySelector<HTMLElement>(
          "[data-brand-development-glow]",
        );
        const spectrum = scope.querySelector<HTMLElement>(
          "[data-brand-development-spectrum]",
        );
        const boards = query("[data-brand-development-beat]");
        const fogs = boards.map((board) =>
          board.querySelector<HTMLElement>("[data-brand-development-fog]"),
        );
        const sheens = boards.map((board) =>
          board.querySelector<HTMLElement>("[data-brand-development-sheen]"),
        );
        const words = query("[data-brand-development-word]");
        const captions = query("[data-brand-development-caption]");
        const guideLabels = query("[data-guide-label]");
        const navItems = query("[data-brand-development-nav]");
        const fills = query("[data-brand-development-fill]");
        const tiles = query("[data-brand-development-tile]");
        const easeCamera = gsap.parseEase("power3.inOut");
        const easePhoneCamera = gsap.parseEase("sine.inOut");
        const easeArrive = gsap.parseEase("expo.out");
        const easePull = gsap.parseEase("power2.inOut");

        let boardWidth = 1;
        let boardHeight = 1;
        let portrait = false;
        let viewportWidth = 1;
        let blockScale = 0.5;
        let slots: Slot[] = [];
        let activeIndex = Number.NaN;
        let lastProgress = 0;
        let tilesHidden = false;

        const measure = () => {
          const board = boards[0];
          const tile = tiles[0];

          if (!board || !tile) {
            return;
          }

          boardWidth = board.offsetWidth;
          boardHeight = board.offsetHeight;
          viewportWidth = scope.offsetWidth;
          portrait = viewportWidth <= scope.clientHeight;

          const cellWidth = tile.offsetWidth;
          const cellHeight = tile.offsetHeight;
          const gap = Math.round(cellWidth * WALL_GAP);
          const { columns, rows, centre } = BRAND_DEVELOPMENT_WALL;
          const cells: { x: number; y: number }[] = [];

          for (let row = 0; row < rows; row += 1) {
            for (let column = 0; column < columns; column += 1) {
              const inCentre =
                column >= centre.column &&
                column < centre.column + centre.span &&
                row >= centre.row &&
                row < centre.row + centre.span;

              if (!inCentre) {
                cells.push({
                  x: (column - (columns - 1) / 2) * (cellWidth + gap),
                  y: (row - (rows - 1) / 2) * (cellHeight + gap),
                });
              }
            }
          }

          const farthest = Math.max(
            ...cells.map((cell) => Math.hypot(cell.x, cell.y * 1.6)),
          );

          // Marks sweep in from the centre outward, row-staggered in depth.
          slots = cells.map((cell, index) => ({
            ...cell,
            delay: (Math.hypot(cell.x, cell.y * 1.6) / farthest) * 0.42,
            depth: 2200 + (index % 3) * 520,
          }));
          blockScale =
            (centre.span * cellWidth + (centre.span - 1) * gap) / boardWidth;
        };

        const cameraAt = (progress: number) => {
          const travel =
            normalized(progress, JOURNEY[0], JOURNEY[1]) * (BEAT_COUNT - 1);
          const segment = Math.min(BEAT_COUNT - 2, Math.floor(travel));

          // Keep the same midpoint and hold, but spread motion over more of
          // the swipe instead of racing through the middle on small screens.
          const ease = viewportWidth < 768 ? easePhoneCamera : easeCamera;
          return segment + ease(normalized(travel - segment, HOLD, 1));
        };

        const setActive = (index: number) => {
          if (index === activeIndex) {
            return;
          }

          activeIndex = index;
          const beat = BRAND_DEVELOPMENT_BEATS[Math.max(0, index)];
          scope.dataset.brandDevelopmentBeat = index < 0 ? "intro" : beat.id;
          glow?.style.setProperty("--wc-brand-glow", beat.accent);
          intro?.setAttribute("data-state", index < 0 ? "active" : "past");
          captions.forEach((caption, captionIndex) => {
            caption.dataset.state =
              captionIndex < index
                ? "past"
                : captionIndex === index
                  ? "active"
                  : "future";
          });
          guideLabels.forEach((label, labelIndex) => {
            label.toggleAttribute("data-active", labelIndex === index);
          });
          navItems.forEach((item, itemIndex) => {
            item.toggleAttribute("data-active", itemIndex === index);
          });
        };

        const renderProgress = (rawProgress: number) => {
          const progress = clamp01(rawProgress);
          if (progress === 0 && lastProgress > 0 && camera)
            gsap.set(camera, { rotationX: 0, rotationY: 0, overwrite: true });
          lastProgress = progress;
          const c = cameraAt(progress);
          const nearest = Math.round(c);
          const finale = easePull(normalized(progress, FINALE[0], FINALE[1]));
          const linger = normalized(progress, FINALE[1], 1);
          const settle =
            clamp01(1 - Math.abs(c - nearest) * 3.2) * (1 - finale);

          setActive(progress < INTRO_EXIT ? -1 : nearest);

          scope.style.setProperty(
            "--wc-brand-development-bars",
            (
              normalized(progress, 0, 0.05) *
              (1 - normalized(progress, 0.97, 1))
            ).toFixed(3),
          );
          scope.style.setProperty(
            "--wc-brand-development-finale",
            finale.toFixed(3),
          );

          boards.forEach((board, index) => {
            const d = index - c;
            const fog = fogs[index];
            const sheen = sheens[index];
            const [ax, ay] = APPROACH[index];
            const side = index % 2 === 0 ? -1 : 1;

            if (index === BEAT_COUNT - 1 && finale > 0) {
              place(board, { s: mix(1, blockScale, finale) });
              if (fog) fog.style.opacity = "0";
              if (sheen) sheen.style.opacity = "0";
              return;
            }

            if (d >= 0) {
              // Upcoming: waits deeper along the snake, turned toward centre.
              place(board, {
                x: d * ax * boardWidth * (portrait ? 0.74 : 1),
                y: d * ay * boardHeight * (portrait ? 0.54 : 1),
                z: -d * DEPTH,
                ry: d * side * 15,
                rx: d * -4,
                rz: d * side * -2.5,
                o: index === 0 ? 1 : clamp01((portrait ? 1.48 : 2.5) - d),
              });
            } else {
              // Passing: the camera pans toward the next board as this one
              // slides past the lens and out of frame.
              const passed = -d;
              const [nx, ny] = APPROACH[Math.min(BEAT_COUNT - 1, index + 1)];
              place(board, {
                x: passed * -nx * boardWidth * 1.15,
                y: passed * -ny * boardHeight * 1.15,
                z: passed * DEPTH * 0.62,
                ry: passed * side * -18,
                rz: passed * side * 2,
                o: 1 - gsap.utils.clamp(0, 1, (passed - 0.05) / 0.45),
              });
            }

            if (fog) {
              fog.style.opacity = clamp01((d - 0.12) * 0.62).toFixed(3);
            }

            if (sheen) {
              // A single light pass across the surface as it settles.
              const arrival = d >= 0 && d < 0.55 ? 1 - d / 0.55 : 0;
              sheen.style.opacity = Math.sin(Math.PI * arrival).toFixed(3);
              sheen.style.transform = `translateX(${mix(-130, 130, arrival).toFixed(1)}%) skewX(-18deg)`;
            }
          });

          if (guides) {
            guides.style.setProperty("--wc-guide-settle", settle.toFixed(3));
          }

          words.forEach((word, index) => {
            const relative = c - index;
            place(word, {
              x: -relative * viewportWidth * 0.42,
              y: 0,
              o: clamp01(1 - Math.abs(relative) * 1.3) * (1 - finale),
            });
          });

          if (spectrum) {
            spectrum.style.opacity = (
              clamp01(1 - Math.abs(c - COLOR_INDEX) * 1.5) * 0.85
            ).toFixed(3);
            spectrum.style.transform = `translate(-50%, -50%) rotate(${(c * 72).toFixed(1)}deg)`;
          }

          fills.forEach((fill, index) => {
            const amount =
              index === BEAT_COUNT - 1
                ? clamp01(c + 0.5 - index) * 0.5 + finale * 0.5
                : clamp01(c + 0.5 - index);
            fill.style.transform = `scaleX(${amount.toFixed(3)})`;
          });

          if (world) {
            // The final pull-back tilts the wall so it runs off into the dark.
            world.style.transform =
              finale > 0
                ? `translate3d(${(finale * boardWidth * (portrait ? 0 : 0.21)).toFixed(1)}px, 0, ${(-finale * 270 - linger * 100).toFixed(1)}px) ` +
                  `rotateX(${(finale * 9).toFixed(2)}deg) rotateY(${(finale * -17 - linger * 4).toFixed(2)}deg) rotateZ(${(finale * -3).toFixed(2)}deg)`
                : "";
          }

          // Hide the wall once at entry (and once when rewinding out of it).
          if (!finale && tilesHidden) return;
          tilesHidden = !finale;
          tiles.forEach((tile, index) => {
            const slot = slots[index];

            if (!slot) {
              return;
            }

            const arrive = easeArrive(
              normalized(finale, slot.delay, slot.delay + 0.58),
            );
            place(tile, {
              x: slot.x * mix(2.1, 1, arrive),
              y: slot.y * mix(2.1, 1, arrive),
              z: mix(-slot.depth, 0, arrive),
              rx: mix(-24, 0, arrive),
              o: clamp01(arrive * 2.4),
            });
          });
        };

        const trigger = ScrollTrigger.create({
          trigger: scene,
          start: "top top",
          end: () =>
            "+=" + Math.max(1, scene.offsetHeight - scope.offsetHeight),
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            measure();
            renderProgress(self.progress);
          },
          onUpdate: (self) => renderProgress(self.progress),
        });

        measure();
        renderProgress(trigger.progress);

        // A slight, damped camera drift toward the pointer keeps the held
        // frames alive without competing with the scroll choreography.
        let removePointer = () => {};

        if (camera && window.matchMedia(POINTER_QUERY).matches) {
          const turnY = gsap.quickTo(camera, "rotationY", {
            duration: 1.2,
            ease: "power3",
          });
          const turnX = gsap.quickTo(camera, "rotationX", {
            duration: 1.2,
            ease: "power3",
          });
          const onMove = (event: PointerEvent) => {
            if (!trigger.isActive || lastProgress < 0.025) {
              return;
            }

            const strength = 1 - normalized(lastProgress, 0.96, 1);
            turnY(
              ((event.clientX / window.innerWidth) * 2 - 1) * 3.2 * strength,
            );
            turnX(
              ((event.clientY / window.innerHeight) * 2 - 1) * -2.2 * strength,
            );
          };
          const onLeave = () => {
            turnY(0);
            turnX(0);
          };

          window.addEventListener("pointermove", onMove, { passive: true });
          document.documentElement.addEventListener("pointerleave", onLeave);
          removePointer = () => {
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener(
              "pointerleave",
              onLeave,
            );
          };
        }

        return () => {
          trigger.kill();
          removePointer();
          [...boards, ...words, ...tiles].forEach((element) => {
            element.style.removeProperty("transform");
            element.style.removeProperty("opacity");
            element.style.removeProperty("visibility");
          });
          [...fogs, ...sheens, spectrum].forEach((element) => {
            element?.style.removeProperty("opacity");
            element?.style.removeProperty("transform");
          });
          fills.forEach((fill) => fill.style.removeProperty("transform"));
          world?.style.removeProperty("transform");
          guides?.style.removeProperty("--wc-guide-settle");
          glow?.style.removeProperty("--wc-brand-glow");
          gsap.set(camera, { clearProps: "transform" });
          intro?.setAttribute("data-state", "active");
          captions.forEach((caption) => {
            caption.dataset.state = "future";
          });
          [...navItems, ...guideLabels].forEach((item) =>
            item.removeAttribute("data-active"),
          );
          scope.style.removeProperty("--wc-brand-development-bars");
          scope.style.removeProperty("--wc-brand-development-finale");
          scope.removeAttribute("data-brand-development-beat");
        };
      });

      return () => media.revert();
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className="wc-brand-development-motion">
      {children}
    </div>
  );
}
