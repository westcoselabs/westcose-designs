"use client";
import { createElement, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowsIn, ArrowsOut, X } from "@phosphor-icons/react";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";

export function BrandShowcase({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const startY = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const origin = document.querySelector<HTMLElement>("[data-showcase-origin]");
    const unlock = lockInteractionScroll();
    dialog.showModal();
    const initialScroll = requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target && dialog.contains(target)) target.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => {
      cancelAnimationFrame(initialScroll);
      dialog.close();
      unlock();
      if (origin?.isConnected) origin.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog ref={dialogRef} aria-label={title + " showcase"} className="brand-viewer" data-expanded={expanded}
      onCancel={e => { e.preventDefault(); router.back(); }}
      onClick={e => { if (e.target === dialogRef.current) router.back(); }}>
      <div className="brand-viewer__body">
        <header className="brand-viewer__bar pf-glass">
          {createElement("wc-menu-lens", { "aria-hidden": true })}
          <button type="button" className="brand-viewer__handle" aria-label={expanded ? "Collapse drawer" : "Expand drawer"}
            aria-expanded={expanded}
            onPointerDown={e => { startY.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerCancel={() => { startY.current = null; }}
            onPointerUp={e => {
              if (startY.current === null) return;
              const distance = e.clientY - startY.current;
              startY.current = null;
              if (Math.abs(distance) >= 24) setExpanded(distance < 0);
              else setExpanded(value => !value);
            }}
            onClick={e => { if (e.detail === 0) setExpanded(value => !value); }}><span /></button>
          <strong>{title}</strong>
          <button className="brand-viewer__size" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
            {expanded ? <ArrowsIn /> : <ArrowsOut />}{expanded ? "Collapse" : "Expand"}</button>
          <button autoFocus className="brand-viewer__close" onClick={() => router.back()}><X />Close</button>
        </header>
        <div className="brand-viewer__scroll" data-lenis-prevent onClick={e => {
          const anchor = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
          if (!anchor || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          const target = document.getElementById(anchor.hash.slice(1));
          if (target && e.currentTarget.contains(target)) {
            e.preventDefault();
            target.scrollIntoView({block: "start", behavior: "instant"});
            window.history.replaceState(window.history.state, "", anchor.hash);
          }
        }}>{children}</div>
      </div>
    </dialog>
  );
}
