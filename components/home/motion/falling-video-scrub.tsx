"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { clamp01, phase, PAPER_HANDOFF_START, type PaperFrame } from "@/lib/home/cinematic-motion";
import { FALLING_STUDIO_MEDIA } from "@/lib/home/falling-studio-manifest";
import { createPortraitFilm } from "./portrait-film";

const PaperCanvas = dynamic(() => import("./falling-paper-canvas"), { ssr: false });
class PaperBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = { videoSrc: string; posterSrc: string; children: ReactNode };
export function FallingVideoScrub({ videoSrc, posterSrc, children }: Props) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const filmRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const frame = useRef<PaperFrame>({
    progress: 0,
    handoff: 0,
    entry: 0,
    entryRect: { x: 0.5, y: 0.5, width: 0.38 },
    active: false,
    mobile: false,
    receiver: { x: 0.65, y: 0.5, width: 0.52 },
  });
  const [near, setNear] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const syncPapers = useRef<((ready: boolean) => void) | null>(null);
  const [failed, setFailed] = useState(false);
  const ready = useCallback(() => syncPapers.current?.(true), []);
  const fail = useCallback(() => setFailed(true), []);
  const invalidate = useCallback((draw?: () => void) => {
    frame.current.invalidate = draw;
  }, []);

  useEffect(() => {
    const scope = scopeRef.current;
    const scene = scope?.closest<HTMLElement>("[data-home-scene-id]");
    if (!scope || !scene) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    let webglAvailable = false;
    try {
      const probe = document.createElement("canvas");
      const context = probe.getContext("webgl2");
      webglAvailable = Boolean(context);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      /* A designed static layout also covers denied GPU contexts. */
    }
    const update = () => {
      const constrained =
        navigator.hardwareConcurrency <= 2 || (memory !== undefined && memory <= 2);
      const enabled =
        webglAvailable && !mq.matches && !connection?.saveData && !constrained && !failed;
      setEnhanced(enabled);
      scene.dataset.paperMode = enabled ? "cinematic" : "static";
    };
    update();
    mq.addEventListener("change", update);
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (!entry.isIntersecting) syncPapers.current?.(false);
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(scene);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", update);
      delete scene.dataset.paperMode;
    };
  }, [failed]);

  useEffect(() => {
    const scope = scopeRef.current;
    const video = videoRef.current;
    const canvas = filmRef.current;
    const scene = scope?.closest<HTMLElement>("[data-home-scene-id]");
    const next = document.querySelector<HTMLElement>("#scene-03");
    const receiver = next?.querySelector<HTMLElement>("[data-brand-development-handoff-receiver]");
    const gallery = document.querySelector<HTMLElement>("#scene-01-5");
    const print = gallery?.querySelector<HTMLElement>(
      "[data-illustration-item]:last-child [data-illustration-plane]",
    );
    const printImage = print?.querySelector<HTMLElement>(".wc-scene-illustrations__image");
    if (!scope || !video || !canvas || !scene || !next || !enhanced) return;
    const intro = next.querySelector<HTMLElement>(".wc-brand-development__copy");
    const copy = scope.querySelector<HTMLElement>(".wc-scene-falling__copy");
    const legend = scope.querySelector<HTMLElement>(".wc-scene-falling__legend");
    let animation = 0;
    let target = 0;
    let smoothed = 0;
    let last = 0;
    let timer = 0;
    let decoded = false;
    let active = true;
    let paperReady = false;
    let film: ReturnType<typeof createPortraitFilm> = null;
    const readFrame = () => {
      if (!active || decoded || video.readyState < 2 || video.seeking) return;
      // loadeddata/seeked plus HAVE_CURRENT_DATA proves a decoded frame exists.
      // Paused Safari need not deliver another video-frame callback after seeked.
      requestAnimationFrame(() => {
        if (active) {
          decoded = true;
          scope.dataset.videoState = "ready";
        }
      });
    };
    const seek = (time: number) => {
      animation = 0;
      if (!active || document.hidden || !frame.current.active) return;
      const dt = Math.min(64, time - (last || time - 16));
      last = time;
      smoothed += (target - smoothed) * (1 - Math.exp(-dt / 75));
      if (Math.abs(target - smoothed) <= 0.001) smoothed = target;
      if (film) {
        film.seek(smoothed);
      } else if (video.readyState >= 2 && !video.seeking && Number.isFinite(video.duration)) {
        const nextTime = smoothed * Math.max(0, video.duration - 1 / 30);
        if (Math.abs(video.currentTime - nextTime) > 1 / 24) {
          video.currentTime = nextTime;
          readFrame();
        } else if (!decoded) readFrame();
      }
      if (target !== smoothed || (!film && video.seeking))
        animation = requestAnimationFrame(seek);
    };
    const schedule = () => {
      if (!animation) animation = requestAnimationFrame(seek);
    };
    // Cache layout anchors before applying any transforms. The sheet's
    // destination moves with the next section until its first board pins.
    let top = 0,
      nextTop = 0,
      pinEnd = 0,
      entryStart = 0,
      viewportHeight = 1,
      receiverY = 0.5;
    const measure = () => {
      const y = window.scrollY;
      const width = layerRef.current?.offsetWidth || document.documentElement.clientWidth;
      viewportHeight = layerRef.current?.offsetHeight || innerHeight;
      top = scene.getBoundingClientRect().top + y;
      nextTop = next.getBoundingClientRect().top + y;
      pinEnd = top + scene.offsetHeight - (scene.firstElementChild?.clientHeight || viewportHeight);
      frame.current.mobile = width < 768;
      entryStart = top - viewportHeight;
      if (gallery) {
        const stage = gallery.querySelector<HTMLElement>(".wc-home-scene__stage");
        entryStart =
          gallery.getBoundingClientRect().top +
          y +
          (gallery.offsetHeight - (stage?.offsetHeight || viewportHeight)) * 0.85;
        gallery.dataset.peel = String(paperReady);
        if (printImage) {
          let offset = 0;
          for (
            let node: HTMLElement | null = printImage;
            node && node !== stage;
            node = node.offsetParent as HTMLElement | null
          )
            offset += node.offsetTop;
          frame.current.entryRect = {
            x: 0.5,
            y: (offset + printImage.offsetHeight / 2) / viewportHeight,
            width: printImage.offsetWidth / width,
          };
        }
      }
      const board = receiver?.closest<HTMLElement>("[data-brand-development-beat]");
      if (board && receiver) {
        receiverY = board.offsetTop / viewportHeight;
        frame.current.receiver = {
          x: board.offsetLeft / width,
          y: receiverY,
          width: receiver.offsetWidth / width,
        };
      }
    };
    const render = () => {
      const y = window.scrollY;
      const p = clamp01((y - top) / Math.max(1, pinEnd - top));
      frame.current.entry = clamp01((y - entryStart) / Math.max(1, top - entryStart));
      if (print)
        print.style.opacity = String(paperReady ? 1 - phase(frame.current.entry, 0.095, 0.135) : 1);
      const hStart = top + (pinEnd - top) * PAPER_HANDOFF_START;
      const h = clamp01((window.scrollY - hStart) / Math.max(1, nextTop - hStart));
      frame.current.progress = p;
      frame.current.handoff = h;
      // Feather the two edges of the film only while they cross the frame.
      // The fixed sheet stays sharp above both moving backgrounds.
      const enter = phase((top - y) / viewportHeight, 0, 0.56);
      const exit = phase(1 - (nextTop - y) / viewportHeight, 0, 0.52);
      if (enter > 0 && y > top - viewportHeight) {
        scope.style.maskImage = `linear-gradient(transparent,black ${enter * 38}%)`;
      } else if (exit > 0 && y < nextTop) {
        scope.style.maskImage = `linear-gradient(black ${100 - exit * 30}%,transparent)`;
      } else if (scope.style.maskImage) scope.style.removeProperty("mask-image");
      if (intro) intro.style.opacity = String(paperReady ? phase(h, 0.78, 0.94) : 1);
      const wasActive = frame.current.active;
      frame.current.active = !document.hidden && y >= entryStart && y < nextTop;
      if (receiver) {
        frame.current.receiver.y = receiverY + Math.max(0, nextTop - y) / viewportHeight;
        // Reveal the aligned receiver underneath the opaque sheet, then fade only
        // the sheet. Fading both surfaces would briefly darken the artwork.
        receiver.style.opacity =
          paperReady && frame.current.active && h > 0 && h < 0.97 ? "0" : "1";
      }
      layerRef.current?.style.setProperty(
        "visibility",
        frame.current.active && paperReady ? "visible" : "hidden",
      );
      if (frame.current.active || wasActive) frame.current.invalidate?.();
      scope.style.setProperty("--wc-falling-progress", p.toFixed(4));
      const copyOut = phase(p, 0.016, 0.113);
      scope.style.setProperty("--wc-paper-copy-opacity", String(1 - copyOut));
      gsap.set(copy, { opacity: 1 - copyOut, y: -copyOut * 28 });
      gsap.set(legend, { opacity: 1 - phase(p, 0.78, 0.89) });
      // Seek across the complete visible interval, including entry and exit.
      target = clamp01((y - top + viewportHeight) / Math.max(1, nextTop - top + viewportHeight));
      if (!wasActive) {
        smoothed = target;
        last = 0;
      }
      scope.dataset.paperProgress = p.toFixed(3);
      if (frame.current.active) schedule();
    };
    const loaded = () => {
      clearTimeout(timer);
      readFrame();
      schedule();
    };
    const mediaError = () => {
      if (film) return;
      scope.dataset.videoState = "fallback";
      fail();
    };
    const phone = matchMedia("(max-width: 767px)");
    let nearby = false;
    const loadVideo = () => {
      const src = phone.matches ? FALLING_STUDIO_MEDIA.mobileVideo : videoSrc;
      if (!film && video.getAttribute("src") === src) return;
      film?.clear();
      film = null;
      canvas.style.display = "none";
      video.style.display = "";
      scope.dataset.videoState = "poster";
      decoded = false;
      clearTimeout(timer);
      video.preload = "auto";
      video.src = src;
      video.load();
      timer = window.setTimeout(() => {
        if (!decoded) mediaError();
      }, 12000);
    };
    const selectMedia = () => {
      if (!nearby) {
        film?.clear();
        return;
      }
      if (phone.matches) {
        film ??= createPortraitFilm(canvas, () => {
          canvas.style.display = "block";
          video.style.display = "none";
          scope.dataset.videoState = "ready";
        }, loadVideo);
        if (film) {
          clearTimeout(timer);
          film.seek(target);
          return;
        }
      }
      loadVideo();
    };
    phone.addEventListener("change", selectMedia);
    const observer = new IntersectionObserver(
      ([entry]) => {
        nearby = entry.isIntersecting;
        selectMedia();
      },
      { rootMargin: "120% 0px" },
    );
    observer.observe(scene);
    video.addEventListener("loadeddata", loaded);
    video.addEventListener("seeked", loaded);
    video.addEventListener("error", mediaError);
    document.addEventListener("visibilitychange", render);
    // The 3D layer mounts ahead of the film and unloads behind it. Keep one
    // trigger and decoder alive so a late texture never resets a moving shot.
    syncPapers.current = (ready) => {
      if (ready === paperReady) return;
      paperReady = ready;
      scope.dataset.paperReady = String(ready);
      measure();
      render();
    };
    const trigger = ScrollTrigger.create({
      trigger: gallery ?? scene,
      start: () => {
        measure();
        return entryStart;
      },
      end: () => nextTop,
      onUpdate: render,
      onRefresh: render,
    });
    render();
    return () => {
      active = false;
      syncPapers.current = null;
      scope.dataset.paperReady = "false";
      cancelAnimationFrame(animation);
      clearTimeout(timer);
      observer.disconnect();
      phone.removeEventListener("change", selectMedia);
      film?.clear();
      canvas.style.display = "none";
      video.style.display = "";
      trigger.kill();
      video.pause();
      video.removeAttribute("src");
      video.removeEventListener("loadeddata", loaded);
      video.removeEventListener("seeked", loaded);
      video.removeEventListener("error", mediaError);
      document.removeEventListener("visibilitychange", render);
      if (gallery) delete gallery.dataset.peel;
      if (receiver) receiver.style.removeProperty("opacity");
      intro?.style.removeProperty("opacity");
      scope.style.removeProperty("mask-image");
      print?.style.removeProperty("opacity");
      gsap.set([copy, legend], { clearProps: "opacity,transform" });
    };
  }, [enhanced, fail, videoSrc]);

  return (
    <div
      ref={scopeRef}
      className="wc-scene-falling__motion wc-cinematic-falling"
      data-video-state="poster"
      data-paper-ready="false"
    >
      <div className="wc-scene-falling__media" aria-hidden="true">
        <picture>
          <source srcSet={FALLING_STUDIO_MEDIA.mobilePoster} media="(max-width: 767px)" />
          <Image
            className="wc-scene-falling__poster"
            src={posterSrc}
            alt=""
            width={1280}
            height={720}
            sizes="100vw"
            unoptimized
          />
        </picture>
        <video
          ref={videoRef}
          className="wc-scene-falling__video"
          muted
          playsInline
          preload="none"
          poster={posterSrc}
          tabIndex={-1}
          disablePictureInPicture
        />
        <canvas
          ref={filmRef}
          className="wc-scene-falling__video"
          width={324}
          height={576}
          style={{ display: "none" }}
        />
      </div>
      {children}
      {enhanced &&
        near &&
        createPortal(
          <div
            ref={layerRef}
            className="wc-paper-stage"
            aria-hidden="true"
            style={{ visibility: "hidden" }}
          >
            <PaperBoundary onFailure={fail}>
              <PaperCanvas
                frame={frame}
                onReady={ready}
                onFailure={fail}
                onInvalidate={invalidate}
              />
            </PaperBoundary>
          </div>,
          document.body,
        )}
    </div>
  );
}
