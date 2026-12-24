"use client";

import { useEffect, type RefObject } from "react";

const PLAIN =
  "(forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)";

/** Casts Start a Project in the hero's liquid metals. The CSS finish stays as the fallback. */
export function useMenuMetal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const plain = matchMedia(PLAIN);
    let player: { dispose(): void } | undefined;
    let alive = true;
    const wanted = () => alive && !plain.matches;
    const sync = () => {
      if (!wanted()) {
        player?.dispose();
        player = undefined;
        return;
      }
      if (player) return;
      import("./menu-metal.mjs")
        .then(({ mountMenuMetal }) => {
          if (wanted() && !player) player = mountMenuMetal(host);
        })
        .catch((error) => console.warn("Start a Project: showing the CSS finish.", error));
    };
    sync();
    plain.addEventListener("change", sync);
    return () => {
      alive = false;
      plain.removeEventListener("change", sync);
      player?.dispose();
    };
  }, [ref]);
}
