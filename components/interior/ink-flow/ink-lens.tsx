"use client";

import { ControlLens } from "@/components/ui/control-lens";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPass, loadArt, watchCanvas } from "./canvas";
import { artWidth, artHeight, clamp, type InkArtwork } from "./ink-data";
import { HERO_FRAG, LIQUID_FRAG } from "./shaders";

export function InkLens({ art }: { art: InkArtwork }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef({
    x: 0.39,
    y: 0.24,
    pressed: false,
    manual: false,
    color: false,
    plain: false,
  });
  const refresh = useRef<() => void>(() => {});
  const [mode, setMode] = useState("Ink only");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    const pass = createPass(el, HERO_FRAG);
    if (!pass) return;
    const { gl, u } = pass;
    const touchLayout = matchMedia("(max-width: 650px), (hover: none)");
    let loaded = false,
      alive = true,
      lastFrame = -Infinity,
      x = 0.39,
      y = 0.24;
    const loop = watchCanvas(
      el,
      (now, reduced) => {
        const c = controls.current;
        if (!loaded || c.plain) return;
        const mobile = touchLayout.matches;
        const drifting = !c.manual && !reduced;
        if (mobile && drifting && now - lastFrame < 32) return;
        lastFrame = now;
        const w = el.clientWidth,
          h = el.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(window.devicePixelRatio, 1.5);
        if (
          el.width !== Math.round(w * dpr) ||
          el.height !== Math.round(h * dpr)
        ) {
          el.width = Math.round(w * dpr);
          el.height = Math.round(h * dpr);
          gl.viewport(0, 0, el.width, el.height);
        }
        const ah = Math.min(h, (w * artHeight) / artWidth),
          aw = (ah * artWidth) / artHeight;
        let tx = c.x,
          ty = c.y;
        if (drifting) {
          if (mobile) {
            // Follow the fitted illustration even when the frame is much wider.
            tx = 0.5 - (aw / w) * 0.19 * Math.cos(now * 0.00039);
            ty = 0.5 - (ah / h) * (0.07 + 0.2 * Math.cos(now * 0.00051));
          } else {
            tx = 0.5 + 0.16 * Math.sin(now * 0.00032);
            ty = 0.36 + 0.12 * Math.cos(now * 0.00037);
          }
        }
        const dx = tx - x,
          dy = ty - y;
        const follow = reduced || (mobile && c.manual) ? 1 : 0.26;
        x += dx * follow;
        y += dy * follow;
        gl.uniform2f(u.u_res, el.width, el.height);
        gl.uniform1f(u.u_dpr, dpr);
        gl.uniform4f(u.u_box, (w - aw) / 2, (h - ah) / 2, aw, ah);
        gl.uniform2f(u.u_lens, x * w, y * h);
        const radius = mobile
          ? clamp(aw * 0.2, 32, 86)
          : clamp(w * 0.19, 44, 150);
        gl.uniform1f(u.u_R, radius * (c.pressed ? 1.17 : 1));
        gl.uniform1f(u.u_mode, Number(c.color));
        gl.uniform2f(u.u_vel, dx * w * 0.15, dy * h * 0.15);
        gl.uniform1f(u.u_time, reduced ? 0 : now * 0.001);
        gl.uniform1f(u.u_show, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      () =>
        loaded &&
        !controls.current.plain &&
        !(touchLayout.matches && controls.current.manual),
    );
    refresh.current = loop.refresh;
    const resize = new ResizeObserver(loop.refresh);
    resize.observe(el);
    loadArt(art.src)
      .then((image) => {
        if (!alive) return;
        pass.texture(0, "u_art", image);
        loaded = true;
        setReady(true);
        loop.refresh();
      })
      .catch(() => {});
    const lost = () => {
      loaded = false;
      setReady(false);
      loop.dispose();
    };
    el.addEventListener("webglcontextlost", lost);
    return () => {
      alive = false;
      resize.disconnect();
      loop.dispose();
      pass.dispose();
      el.removeEventListener("webglcontextlost", lost);
    };
  }, [art.src]);

  const point = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    Object.assign(controls.current, {
      x: clamp((e.clientX - r.left) / r.width),
      y: clamp((e.clientY - r.top) / r.height),
      manual: true,
    });
    refresh.current();
  };
  return (
    <div className={mode === "Artwork" ? "if-lens if-lens-plain" : "if-lens"}>
      <div
        className="if-lens-image"
        onPointerDown={(e) => {
          controls.current.pressed = true;
          point(e);
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" || e.buttons) point(e);
        }}
        onPointerCancel={() => {
          controls.current.pressed = false;
          controls.current.manual = false;
          refresh.current();
        }}
        onPointerUp={(e) => {
          controls.current.pressed = false;
          if (e.pointerType !== "mouse") controls.current.manual = false;
          refresh.current();
        }}
        onPointerLeave={() => {
          controls.current.pressed = false;
          controls.current.manual = false;
          refresh.current();
        }}
      >
        {/* The original artwork is also the first paint and the WebGL fallback. */}
        <Image
          unoptimized
          src={art.src}
          alt={art.alt}
          loading="eager"
          fetchPriority="high"
          width={1252}
          height={1600}
        />
        <canvas
          ref={canvas}
          aria-hidden="true"
          style={{ opacity: ready ? 1 : 0 }}
        />
      </div>
      {ready && (
        <div
          className="if-tools if-lens-controls"
          role="group"
          aria-label="Glass overlay"
          data-wc-control="group"
        >
          <ControlLens />
          <span>Lens</span>
          {["Artwork", "Ink only", "Full color"].map((label) => (
            <button
              type="button"
              key={label}
              data-mode={label}
              aria-pressed={mode === label}
              onClick={() => {
                controls.current.color = label === "Full color";
                controls.current.plain = label === "Artwork";
                setMode(label);
                refresh.current();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function LiquidInk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = ref.current!;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const pass = createPass(element, LIQUID_FRAG);
      if (!pass) return;
      const { gl, u } = pass;
      gl.uniform3f(u.u_base, 0.043, 0.047, 0.047);
      gl.uniform3f(u.u_cold, 0.114, 0.29, 0.11);
      gl.uniform3f(u.u_warm, 0.659, 0.149, 0.165);
      gl.uniform3f(u.u_hot, 1, 0.722, 0.22);
      gl.uniform1f(u.u_seam, 0.16);
      const loop = watchCanvas(element, (now, reduced) => {
        gl.uniform1f(u.u_time, reduced ? 6 : now * 0.0006);
        gl.uniform2f(u.u_mouse, 0.5, 0.5);
        gl.uniform2f(u.u_resolution, element.width, element.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
      const resize = new ResizeObserver(() => {
        element.width = Math.max(1, Math.round(element.clientWidth * 0.5));
        element.height = Math.max(1, Math.round(element.clientHeight * 0.5));
        gl.viewport(0, 0, element.width, element.height);
        loop.refresh();
      });
      resize.observe(element);
      cleanup = () => {
        resize.disconnect();
        loop.dispose();
        pass.dispose();
      };
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cleanup?.();
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
