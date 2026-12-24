"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function Workbench({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    const page = root.current;
    import("./interaction.mjs")
      .then(({ mountCapabilities }) => {
        if (page && !controller.signal.aborted)
          mountCapabilities(page, controller.signal);
      })
      .catch(() => {
        /* The server-rendered illustrated tool guide stays available. */
      });
    return () => controller.abort();
  }, []);
  return (
    <div ref={root} className="wc-capabilities" data-nav-surface="dark">
      {children}
    </div>
  );
}
