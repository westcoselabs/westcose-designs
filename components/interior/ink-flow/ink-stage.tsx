"use client";

import { ControlLens } from "@/components/ui/control-lens";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createPass, loadArt } from "./canvas";
import { INK_FRAG } from "./shaders";
import { clamp, stages, type InkMedia } from "./ink-data";

const scrollLayout =
  "(min-width: 901px) and (min-height: 585px) and (prefers-reduced-motion: no-preference)";
const stops = [0.55, 1.99, 2.99, 3.99, 5];
function CompositionGuides() {
  return (
    <svg className="if-guides" viewBox="0 0 1252 1600" aria-hidden="true">
      <defs>
        <filter id="if-flat-color">
          <feComponentTransfer>
            <feFuncR type="discrete" tableValues="0 .22 .44 .65 .85 1" />
            <feFuncG type="discrete" tableValues="0 .22 .44 .65 .85 1" />
            <feFuncB type="discrete" tableValues="0 .22 .44 .65 .85 1" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g
        fill="none"
        stroke="#7191b0"
        opacity=".65"
        strokeDasharray="10 12"
        strokeWidth="2"
      >
        <path d="M417 0v1600M835 0v1600M0 533h1252M0 1067h1252" />
      </g>
      <g fill="none" stroke="#c16b42" strokeWidth="4">
        <circle cx="443" cy="533" r="357" />
        <path d="M955 12 1238 985H792ZM905 132 1012 930H800" />
        <ellipse cx="593" cy="1000" rx="580" ry="250" />
        <path d="M152 762Q380 640 640 700M60 1335Q630 1380 1190 1335" />
        <path
          d="M150 112C420 28 760 48 772 210S642 820 520 1110"
          stroke="#4175b5"
        />
      </g>
      <g fontFamily="monospace" fontSize="26" fill="#935538">
        <text x="120" y="220">
          Sun disc
        </text>
        <text x="974" y="1030">
          Pines
        </text>
        <text x="180" y="1300">
          Floating island
        </text>
      </g>
    </svg>
  );
}

function InkCanvas({
  media,
  progressRef,
  frameRef,
  enabled,
}: {
  media: InkMedia;
  progressRef: React.RefObject<number>;
  frameRef: React.RefObject<() => void>;
  enabled: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!enabled) return;
    const canvas = ref.current!;
    const pass = createPass(canvas, INK_FRAG, true);
    if (!pass) return;
    const { gl, u } = pass;
    let live = true,
      ready = false,
      worker: Worker | undefined;
    const render = () => {
      if (!ready) return;
      const p = progressRef.current;
      const scene = clamp((p - 4) * 2.25);
      gl.uniform1f(u.u_l, clamp(p - 1));
      gl.uniform1f(u.u_f, clamp(p - 2));
      gl.uniform1f(u.u_c, clamp(p - 3));
      gl.uniform1f(u.u_sc, scene);
      gl.uniform1f(u.u_paper, 1 - clamp((p - 4.33) * 10));
      gl.uniform1f(u.u_fig, 1 - clamp((p - 4.4) * 12));
      gl.uniform1f(u.u_ghost, clamp(1.6 - p));
      gl.uniform2f(u.u_res, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frameRef.current = render;
    const rad = (-0.7162 * Math.PI) / 180;
    gl.uniform2f(u.u_cs, Math.cos(rad), Math.sin(rad));
    gl.uniform2f(u.u_s, 0.835625, 0.856875);
    gl.uniform2f(u.u_t, 125, -28.5);
    const load = async () => {
      const [line, character, final] = await Promise.all(
        [media.line.src, media.color.src, media.final.src].map(loadArt),
      );
      if (!live) return;
      pass.texture(0, "u_line", line);
      pass.texture(1, "u_char", character);
      pass.texture(2, "u_final", final);
      const small = document.createElement("canvas");
      small.height = matchMedia("(max-width: 900px)").matches ? 512 : 800;
      small.width = Math.round((small.height * 1196) / 1600);
      const ctx = small.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      const read = (im: HTMLImageElement) => {
        ctx.drawImage(im, 0, 0, small.width, small.height);
        return ctx.getImageData(0, 0, small.width, small.height).data;
      };
      const lines = read(line),
        colors = read(character);
      worker = new Worker(new URL("./ink-maps.worker.js", import.meta.url));
      worker.onmessage = ({ data }) => {
        if (!live) return;
        pass.texture(
          3,
          "u_t1",
          new ImageData(data.timing, data.width, data.height),
        );
        pass.texture(
          4,
          "u_t2",
          new ImageData(data.colors, data.width, data.height),
        );
        ready = true;
        render();
        canvas.dataset.ready = "true";
        worker?.terminate();
      };
      worker.onerror = () => worker?.terminate();
      worker.postMessage(
        {
          line: lines,
          character: colors,
          width: small.width,
          height: small.height,
        },
        [lines.buffer, colors.buffer],
      );
    };
    void load().catch(() => {});
    const lost = () => {
      ready = false;
      delete canvas.dataset.ready;
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      live = false;
      worker?.terminate();
      frameRef.current = () => {};
      delete canvas.dataset.ready;
      canvas.removeEventListener("webglcontextlost", lost);
      pass.dispose();
    };
  }, [media, enabled, progressRef, frameRef]);
  return <canvas ref={ref} width="750" height="960" aria-hidden="true" />;
}

export function InkStage({ media }: { media: InkMedia }) {
  const lenis = useLenis();
  const section = useRef<HTMLElement>(null),
    stage = useRef<HTMLDivElement>(null),
    cam = useRef<HTMLDivElement>(null);
  const progress = useRef(stops[0]),
    draw = useRef(() => {}),
    paint = useRef<(p: number) => void>(() => {});
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [step, setStep] = useState(0),
    [near, setNear] = useState(false);
  useEffect(() => {
    const root = section.current!,
      box = stage.current!,
      camera = cam.current!;
    const layout = matchMedia(scrollLayout);
    const lazy = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          lazy.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    lazy.observe(root);
    let raf = 0;
    let lastWidth = -1,
      lastHeight = -1,
      lastProgress = -1;
    const apply = (p: number) => {
      if (
        lastProgress === p &&
        lastWidth === box.clientWidth &&
        lastHeight === box.clientHeight
      )
        return;
      lastProgress = p;
      lastWidth = box.clientWidth;
      lastHeight = box.clientHeight;
      progress.current = p;
      setStep(Math.min(4, Math.floor(p)));
      const z = clamp((p - 4.48) / 0.48),
        ease = z * z * (3 - 2 * z);
      const width = box.clientWidth,
        height = box.clientHeight;
      const start = Math.min(width / 300, height / 384) * 0.88,
        end = Math.min(width / 640, height / 800) * 0.97;
      const scale = Math.exp(
        Math.log(start) * (1 - ease) + Math.log(end) * ease,
      );
      const cx = width / 2 + (313 - 320) * end * ease,
        cy = height / 2 + (303 - 400) * end * ease;
      camera.style.transform =
        "translate(" +
        (cx - 313 * scale) +
        "px," +
        (cy - 303 * scale) +
        "px) scale(" +
        scale +
        ")";
      camera.style.setProperty(
        "--shirt-opacity",
        String(clamp((p - 4.47) * 3.8)),
      );
      camera.style.setProperty(
        "--art-opacity",
        String(1 - clamp((p - 4.81) * 6)),
      );
      camera.style.setProperty("--guides-opacity", String(clamp(1.8 - p)));
      draw.current();
    };
    paint.current = apply;
    const sync = () => {
      raf = 0;
      if (!layout.matches) {
        apply(progress.current);
        return;
      }
      const rect = root.getBoundingClientRect();
      const travel =
        root.offsetHeight -
        root.firstElementChild!.getBoundingClientRect().height;
      apply(clamp(-rect.top / Math.max(travel, 1)) * 4.75 + 0.25);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(box);
    resize.observe(root);
    layout.addEventListener("change", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    sync();
    root.dataset.interactive = "true";
    return () => {
      delete root.dataset.interactive;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      layout.removeEventListener("change", schedule);
      resize.disconnect();
      lazy.disconnect();
    };
  }, []);
  function select(i: number) {
    if (i < 0 || i >= stages.length) return;
    const value = stops[i],
      root = section.current!;
    if (matchMedia(scrollLayout).matches) {
      const travel =
        root.offsetHeight -
        root.firstElementChild!.getBoundingClientRect().height;
      window.scrollTo({
        top:
          window.scrollY +
          root.getBoundingClientRect().top +
          ((value - 0.25) / 4.75) * travel,
        behavior: "instant",
      });
    } else if (lenis?.isScrolling === "smooth") {
      // A visitor can reach the buttons before the #drawn anchor finishes
      // scrolling. Keep their place once they take over the preview.
      lenis.scrollTo(window.scrollY, { immediate: true });
    }
    progress.current = value;
    setStep(i);
    paint.current(value);
  }
  return (
    <section
      className="if-drawn"
      id="drawn"
      ref={section}
      aria-labelledby="if-drawn-title"
    >
      <div className="if-stage-layout">
        <div className="if-stage-heading">
          <p className="if-kicker">How it’s drawn · MNT Golfing Bear</p>
          <h2 id="if-drawn-title">
            Ink first.
            <br />
            Then <em>color.</em>
          </h2>
        </div>
        <ol className="if-steps">
          {stages.map((s, i) => (
            <li key={s.name}>
              <button aria-pressed={step === i} onClick={() => select(i)}>
                <span>{i + 1}</span>
                {s.name}
              </button>
              <p hidden={step !== i}>{s.note}</p>
            </li>
          ))}
        </ol>
        <div
          className="if-stage"
          ref={stage}
          role="group"
          aria-label="Drawing preview"
          onTouchStart={(e) => {
            touch.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(e) => {
            if (!touch.current || matchMedia(scrollLayout).matches) return;
            const dx = e.changedTouches[0].clientX - touch.current.x,
              dy = e.changedTouches[0].clientY - touch.current.y;
            touch.current = null;
            if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4)
              select(step + (dx < 0 ? 1 : -1));
          }}
        >
          <div className="if-camera" ref={cam}>
            <div
              className="if-shirt"
              style={{ backgroundImage: "url(" + media.tee.src + ")" }}
            />
            <div className="if-sheet">
              <Image
                unoptimized
                width={1252}
                height={1600}
                className={"if-fallback if-fallback-" + step}
                src={
                  [
                    media.final.src,
                    media.line.src,
                    media.color.src,
                    media.color.src,
                    media.final.src,
                  ][step]
                }
                alt={
                  stages[step].name + " stage of the Golfing Bear illustration"
                }
                loading="lazy"
              />
              <InkCanvas
                media={media}
                progressRef={progress}
                frameRef={draw}
                enabled={near}
              />
              <CompositionGuides />
            </div>
          </div>
          <span className="if-hud">
            {step + 1} / 5 · {stages[step].short}
          </span>
        </div>
        <div className="if-stage-mobile">
          <div className="if-segments" role="group" aria-label="Drawing stage" data-wc-control="group">
            <ControlLens />
            {stages.map((s, i) => (
              <button
                key={s.short}
                aria-pressed={step === i}
                onClick={() => select(i)}
              >
                {s.short}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3>{stages[step].name}</h3>
            <p>{stages[step].note}</p>
          </div>
        </div>
        <noscript>
          <p>
            See the <a href={media.line.src}>vector linework</a>,{" "}
            <a href={media.color.src}>character color</a> and{" "}
            <a href={media.tee.src}>shirt proof</a>.
          </p>
        </noscript>
      </div>
    </section>
  );
}
