"use client";

import { useEffect, type RefObject } from "react";
import type { MenuMetalKind } from "./menu-metal.mjs";

const PLAIN =
  "(forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)";

/** Casts a menu button in the hero's liquid metals. The CSS finish stays as the fallback. */
export function useMenuMetal(
  ref: RefObject<HTMLElement | null>,
  kind: MenuMetalKind,
  on: boolean,
) {
  useEffect(() => {
    const host = ref.current;
    if (!on || !host) return;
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
          if (wanted() && !player) player = mountMenuMetal(host, kind);
        })
        .catch((error) => console.warn("Menu buttons: showing the CSS finish.", error));
    };
    sync();
    plain.addEventListener("change", sync);
    return () => {
      alive = false;
      plain.removeEventListener("change", sync);
      player?.dispose();
    };
  }, [ref, kind, on]);
}
