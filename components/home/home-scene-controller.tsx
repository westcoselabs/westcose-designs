"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getOrbitHandoffProgress } from "@/lib/home/orbit-worlds";
import { INTERACTION_SCROLL_LOCK_ATTRIBUTE } from "@/components/providers/smooth-scroll-runtime";
import { HomeSceneProgress } from "@/components/home/home-scene-progress";
import { useHomeIntro } from "@/components/navigation/page-transition";
import {
  HomeExperienceContext,
  type LiquidRuntimeState,
} from "@/lib/home/home-experience-context";
import {
  HOME_SCENES,
  INITIAL_HOME_SCENE,
  getHomeSceneState,
  type HomeScene,
  type HomeSceneId,
} from "@/lib/home/scene-registry";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { useReducedMotionPreference } from "@/lib/motion/use-reduced-motion";

type HomeSceneControllerProps = {
  children: ReactNode;
};

const HOME_DOCUMENT_ATTRIBUTES = [
  "data-home-scene",
  "data-home-cursor-mode",
  "data-home-reduced-motion",
  "data-home-opening",
] as const;

const HEADER_STATE_ATTRIBUTES = ["data-nav-theme", "data-nav-visible"] as const;

function getMotionPhase(progress: number) {
  if (progress < 0.15) return "ENTER";
  if (progress < 0.7) return "BUILD";
  if (progress < 0.85) return "HOLD";
  return "EXIT";
}

export function HomeSceneController({ children }: HomeSceneControllerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const playIntro = useHomeIntro();
  const firstScene = playIntro ? INITIAL_HOME_SCENE : HOME_SCENES[1];
  const activeSceneIdRef = useRef<HomeSceneId>(firstScene.id);
  const liquidRuntimeRef = useRef<LiquidRuntimeState>({
    accent: [0.72, 0.34, 0.18],
    energy: 0.16,
    drift: 0,
  });
  const prefersReducedMotion = useReducedMotionPreference();
  const [openingComplete, setOpeningComplete] = useState(!playIntro);
  const [heroVisualReady, setHeroVisualReady] = useState(false);
  const [sceneState, setSceneState] = useState(() =>
    getHomeSceneState(firstScene),
  );

  const completeOpening = useCallback(() => {
    setOpeningComplete(true);
    activeSceneIdRef.current = HOME_SCENES[1].id;
    setSceneState((currentState) =>
      currentState.sceneId === "scene-00"
        ? getHomeSceneState(HOME_SCENES[1])
        : currentState,
    );
  }, []);

  const reportHeroVisualReady = useCallback(() => {
    setHeroVisualReady(true);
  }, []);

  const readLiquidRuntime = useCallback(() => liquidRuntimeRef.current, []);
  const setLiquidAccent = useCallback((accent: [number, number, number]) => {
    liquidRuntimeRef.current.accent = accent;
  }, []);
  const setLiquidEnergy = useCallback((energy: number) => {
    liquidRuntimeRef.current.energy = energy;
  }, []);
  const setLiquidDrift = useCallback((drift: number) => {
    liquidRuntimeRef.current.drift = drift;
  }, []);

  const activateScene = useCallback(
    (scene: HomeScene, progress: number, light: boolean) => {
      activeSceneIdRef.current = scene.id;
      const nextProgress =
        Math.round(Math.min(1, Math.max(0, progress)) * 1000) / 1000;

      setSceneState((currentState) => {
        const navTheme = light ? "light" : scene.navTheme;
        if (
          currentState.sceneId === scene.id &&
          currentState.navTheme === navTheme
        ) {
          return currentState;
        }

        return {
          ...getHomeSceneState(scene),
          progress: nextProgress,
          navTheme,
        };
      });
    },
    [],
  );

  const experienceContext = useMemo(
    () => ({
      sceneId: sceneState.sceneId,
      openingComplete,
      heroVisualReady,
      completeOpening,
      readLiquidRuntime,
      reportHeroVisualReady,
      setLiquidAccent,
      setLiquidEnergy,
      setLiquidDrift,
    }),
    [
      completeOpening,
      heroVisualReady,
      openingComplete,
      readLiquidRuntime,
      reportHeroVisualReady,
      sceneState.sceneId,
      setLiquidAccent,
      setLiquidDrift,
      setLiquidEnergy,
    ],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const enabled =
      process.env.NODE_ENV !== "production" &&
      new URLSearchParams(window.location.search).get("motionDebug") === "1";
    root.dataset.motionDebug = String(enabled);

    return () => root.removeAttribute("data-motion-debug");
  }, []);

  // A static gallery or Orbit can replace a pinned scene after the browser
  // has positioned an incoming fragment. Correct it once, before interaction.
  useEffect(() => {
    if (!openingComplete || !playIntro || !location.hash) return;
    const target = rootRef.current?.querySelector<HTMLElement>(":target");
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      if (!target.matches(":target")) return;
      const { top, bottom, height } = target.getBoundingClientRect();
      const clipped = height <= innerHeight && (top < 0 || bottom > innerHeight);
      if (clipped || top >= innerHeight || bottom <= 0) {
        target.scrollIntoView({ behavior: "instant", block: "start" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [openingComplete, playIntro]);

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root || !openingComplete) {
        return;
      }

      const progressBar = root.querySelector<HTMLElement>(
        '.wc-home-progress__bar[role="progressbar"]',
      );
      const debugPhase = root.querySelector<HTMLElement>(
        "[data-motion-debug-phase]",
      );
      const debugProgress = root.querySelector<HTMLElement>(
        "[data-motion-debug-progress]",
      );

      const renderProgress = (scene: HomeScene, progress: number) => {
        if (activeSceneIdRef.current !== scene.id) return;

        const normalized = Math.min(1, Math.max(0, progress));
        const percentage = Math.round(normalized * 100);
        const phase = getMotionPhase(normalized);

        if (
          root.dataset.sceneProgress === normalized.toFixed(3) &&
          root.dataset.activeScene === scene.id
        )
          return;
        root.style.setProperty("--wc-scene-progress", normalized.toFixed(4));
        root.dataset.sceneProgress = normalized.toFixed(3);
        root.dataset.motionPhase = phase;
        progressBar?.setAttribute("aria-valuenow", String(percentage));
        if (debugPhase) debugPhase.textContent = phase;
        if (debugProgress) debugProgress.textContent = `${percentage}%`;
      };

      // A pin ends one viewport before the next section starts. The same
      // measured top owns that interval in both scroll directions.
      const scenes = HOME_SCENES.flatMap((scene) => {
        if (scene.id === "scene-00") return [];
        const el = root.querySelector<HTMLElement>("#" + scene.id);
        if (!el) return [];
        return [
          {
            scene,
            el,
            stage: el.firstElementChild as HTMLElement,
            start: 0,
            travel: 1,
          },
        ];
      });
      let lastTheme = "";
      const sync = () => {
        if (
          document.documentElement.hasAttribute(
            INTERACTION_SCROLL_LOCK_ATTRIBUTE,
          )
        )
          return;
        const y = Math.max(0, window.scrollY);
        let current = scenes[0];
        for (const entry of scenes) {
          if (y + 0.5 < entry.start) break;
          current = entry;
        }
        if (!current) return;
        const { scene, start, travel, el } = current;
        const p = Math.min(1, Math.max(0, (y - start) / travel));
        const light =
          scene.id === "scene-06" &&
          el.dataset.orbitFlow !== "true" &&
          !prefersReducedMotion &&
          getOrbitHandoffProgress(p) > 0.55;
        const theme = light ? "light" : scene.navTheme;
        if (activeSceneIdRef.current !== scene.id || lastTheme !== theme) {
          lastTheme = theme;
          activateScene(scene, p, light);
        }
        renderProgress(scene, p);
      };
      const measure = () => {
        const y = window.scrollY;
        for (const entry of scenes) {
          const { scene, el, stage } = entry;
          entry.start = el.getBoundingClientRect().top + y;
          const pinned =
            !prefersReducedMotion &&
            scene.layout === "pinned" &&
            getComputedStyle(stage).position === "sticky";
          entry.travel = Math.max(
            1,
            el.offsetHeight - (pinned ? stage.offsetHeight : 0),
          );
        }
        sync();
      };
      const observer = new ResizeObserver(() => {
        if (!refreshId)
          refreshId = requestAnimationFrame(() => {
            refreshId = 0;
            // Safari changes every dvh stage as its bars retract. Coalesce
            // those changes and let momentum finish before measuring pins.
            if (root.isConnected) ScrollTrigger.refresh(ScrollTrigger.isTouch === 1);
          });
      });
      let refreshId = 0;
      for (const { el, stage } of scenes) {
        observer.observe(el);
        // Safari can resize a sticky stage without resizing its scroll track.
        observer.observe(stage);
      }
      observer.observe(root);
      ScrollTrigger.addEventListener("refresh", measure);
      window.addEventListener("scroll", sync, { passive: true });
      measure();

      return () => {
        observer.disconnect();
        cancelAnimationFrame(refreshId);
        ScrollTrigger.removeEventListener("refresh", measure);
        window.removeEventListener("scroll", sync);
        root.style.removeProperty("--wc-scene-progress");
      };
    },
    {
      scope: rootRef,
      dependencies: [activateScene, openingComplete, prefersReducedMotion],
      revertOnUpdate: true,
    },
  );

  useEffect(() => {
    const documentRoot = document.documentElement;
    const siteHeader =
      document.querySelector<HTMLElement>("[data-site-header]");
    const previousAttributes = new Map(
      HOME_DOCUMENT_ATTRIBUTES.map((attribute) => [
        attribute,
        documentRoot.getAttribute(attribute),
      ]),
    );
    const previousHeaderAttributes = siteHeader
      ? new Map(
          HEADER_STATE_ATTRIBUTES.map((attribute) => [
            attribute,
            siteHeader.getAttribute(attribute),
          ]),
        )
      : null;

    return () => {
      for (const attribute of HOME_DOCUMENT_ATTRIBUTES) {
        const previousValue = previousAttributes.get(attribute);

        if (previousValue === null || previousValue === undefined) {
          documentRoot.removeAttribute(attribute);
        } else {
          documentRoot.setAttribute(attribute, previousValue);
        }
      }

      if (siteHeader && previousHeaderAttributes) {
        siteHeader
          .querySelector<HTMLDetailsElement>(".wc-site-header__disclosure")
          ?.removeAttribute("open");

        for (const attribute of HEADER_STATE_ATTRIBUTES) {
          const previousValue = previousHeaderAttributes.get(attribute);

          if (previousValue === null || previousValue === undefined) {
            siteHeader.removeAttribute(attribute);
          } else {
            siteHeader.setAttribute(attribute, previousValue);
          }
        }
      }
    };
  }, []);

  useEffect(() => {
    const documentRoot = document.documentElement;
    const siteHeader =
      document.querySelector<HTMLElement>("[data-site-header]");

    documentRoot.setAttribute("data-home-scene", sceneState.sceneId);
    documentRoot.setAttribute("data-home-cursor-mode", sceneState.cursorMode);
    documentRoot.setAttribute(
      "data-home-reduced-motion",
      String(prefersReducedMotion),
    );
    documentRoot.setAttribute(
      "data-home-opening",
      openingComplete ? "complete" : "pending",
    );

    if (siteHeader) {
      siteHeader.setAttribute("data-nav-theme", sceneState.navTheme);
      siteHeader.setAttribute(
        "data-nav-visible",
        String(openingComplete && sceneState.navTheme !== "hidden"),
      );
    }
  }, [openingComplete, prefersReducedMotion, sceneState]);

  return (
    <HomeExperienceContext.Provider value={experienceContext}>
      <div
        ref={rootRef}
        className="wc-home-experience"
        data-active-scene={sceneState.sceneId}
        data-scene-progress={sceneState.progress}
        data-reduced-motion={prefersReducedMotion}
        data-opening-complete={openingComplete}
        data-motion-phase={getMotionPhase(sceneState.progress)}
      >
        {children}
        <HomeSceneProgress state={sceneState} />
        <div
          className="wc-home-cursor-state"
          data-cursor-mode={sceneState.cursorMode}
          aria-hidden="true"
        >
          <span>{sceneState.cursorMode}</span>
        </div>
        {process.env.NODE_ENV !== "production" ? (
          <output className="wc-motion-debug" aria-live="off">
            <span>{sceneState.sceneId}</span>
            <strong data-motion-debug-phase>
              {getMotionPhase(sceneState.progress)}
            </strong>
            <span data-motion-debug-progress>
              {Math.round(sceneState.progress * 100)}%
            </span>
          </output>
        ) : null}
      </div>
    </HomeExperienceContext.Provider>
  );
}
