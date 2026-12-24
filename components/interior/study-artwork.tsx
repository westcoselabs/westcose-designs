"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowsOut, X } from "@phosphor-icons/react";
import type { ContentProject } from "@/lib/content/model";
import { lockInteractionScroll } from "@/lib/interior/interaction-lock";

export function StudyArtwork({art, hero = false, anchor}: {art: ContentProject["hero"]; hero?: boolean; anchor?: string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    if (!open) return;
    const pane = dialog.current!;
    const release = lockInteractionScroll();
    pane.showModal();
    return () => { pane.close(); release(); };
  }, [open]);

  return <figure className="gf-art">
    <div className="gf-frame">
      <picture>
        {art.smallSrc && <source media="(max-width: 680px)" srcSet={art.smallSrc} />}
        <Image unoptimized priority={hero} width={art.width} height={art.height} src={art.src} alt={art.alt} />
      </picture>
      <a className="wi-enlarge" aria-label={"Enlarge: " + art.alt} href={art.fullSrc || art.src}
        onClick={e => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          setFailed(false); setZoom(false); setOpen(true);
        }}>
        <ArrowsOut size={19} aria-hidden />
      </a>
    </div>
    <figcaption>{anchor ? <a href={"#" + anchor}>{art.caption}</a> : art.caption}</figcaption>
    {open && createPortal(<dialog ref={dialog} className="gf-inspect" data-lenis-prevent aria-label="Artwork inspector"
      onClose={() => setOpen(false)}>
      <header><strong>{art.caption}</strong>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close artwork"><X size={22}/></button>
      </header>
      {failed && <p role="status">The larger image couldn’t load. Showing the standard size.</p>}
      <div className="gf-pan" tabIndex={0} role="region" aria-label="Artwork detail">
        <button type="button" aria-label={zoom ? "Fit artwork" : "Zoom in"} aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}>
          <Image unoptimized width={art.width} height={art.height} src={failed ? art.src : art.fullSrc || art.src}
            alt={art.alt} onError={() => setFailed(true)} />
        </button>
      </div>
    </dialog>, document.body)}
  </figure>;
}
