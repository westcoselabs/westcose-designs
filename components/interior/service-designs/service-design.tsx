"use client";

import { useEffect, useRef } from "react";
import { usePageLink } from "@/components/navigation/page-transition";
import "./service-fonts.css";

const runtimes = {
  apparel: () => import("./apparel-runtime.mjs"),
  game: () => import("./game-runtime.mjs"),
  identity: () => import("./identity-runtime.mjs"),
  logo: () => import("./logo-runtime.mjs"),
  packaging: () => import("./packaging-runtime.mjs"),
  print: () => import("./print-runtime.mjs"),
  web: () => import("./web-runtime.mjs"),
};

export function ServiceDesign({ design, markup }: { design: keyof typeof runtimes; markup: string }) {
  const layout = useRef<HTMLDivElement>(null);
  const follow = usePageLink();

  useEffect(() => {
    const root = layout.current;
    if (!root) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;
    runtimes[design]()
      .then(({ mountDesign }) => {
        if (cancelled) return;
        dispose = mountDesign(root);
      })
      .catch((error) => {
        if (cancelled) return;
        root.innerHTML = markup;
        console.error(`Could not enhance the ${design} service page`, error);
      });

    return () => {
      cancelled = true;
      if (!dispose) return;
      dispose();
      if (root.isConnected) {
        root.classList.remove("is-enhanced", "has-motion");
        root.innerHTML = markup;
      }
    };
  }, [design, markup]);

  return (
    <div
      ref={layout}
      className={`wc-${design}-service`}
      data-nav-surface="dark"
      onClick={follow}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
