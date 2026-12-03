"use client";
import Image from "next/image";
import { ArrowsOut, X } from "@phosphor-icons/react";
import { useId, useRef, useState } from "react";
import type { Artwork as ArtworkData } from "@/lib/interior/types";

export function Artwork({artwork,priority=false,inspect=true,className="",surface,sizes="(max-width: 760px) 100vw, 70vw"}:{
  artwork: ArtworkData; priority?: boolean; inspect?: boolean; className?: string; surface?: string; sizes?: string;
}) {
  const [zoom,setZoom]=useState<"lens"|"pan"|null>(null);
  const [failed,setFailed]=useState(false);
  const pane=useRef<HTMLDivElement>(null);
  const lens=useRef<HTMLSpanElement>(null);
  const trigger=useRef<HTMLAnchorElement>(null);
  const lastPointer=useRef("");
  const id=useId();
  const full=artwork.fullSrc || artwork.src;
  const canZoom=inspect && artwork.inspectDetail;
  function reset() {setZoom(null);trigger.current?.focus({preventScroll:true});}
  return <figure className={"wi-artwork exhibit "+className}>
    <div className="exhibit__frame" style={{background:surface}}>
      {failed ? <a href={artwork.src}>Open artwork</a> : <div className="exhibit__original"
        onPointerMove={e=>{
          if(zoom!=="lens" || !lens.current) return;
          const r=e.currentTarget.getBoundingClientRect();
          const x=e.clientX-r.left,y=e.clientY-r.top;
          const l=lens.current;
          l.style.left=x+"px";l.style.top=y+"px";
          l.style.backgroundSize=(r.width*2.5)+"px "+(r.height*2.5)+"px";
          l.style.backgroundPosition=(l.offsetWidth/2-x*2.5)+"px "+(l.offsetHeight/2-y*2.5)+"px";
        }}>
        <picture>{artwork.smallSrc && <source media="(max-width:760px)" srcSet={artwork.smallSrc} />}
          <Image src={artwork.src} alt={artwork.alt} width={artwork.width} height={artwork.height} sizes={sizes}
            priority={priority} unoptimized={artwork.src.startsWith("/api/")||artwork.src.startsWith("https:")} onError={()=>setFailed(true)} /></picture>
        {zoom==="lens" && <span className="exhibit__lens" aria-hidden="true" ref={lens} style={{backgroundImage:"url("+JSON.stringify(full)+")"}} />}
      </div>}
      {canZoom && <a ref={trigger} className="exhibit__zoom" href={full} role="button" aria-expanded={!!zoom} aria-controls={id}
        onPointerDown={e=>{lastPointer.current=e.pointerType;}}
        onKeyDown={e=>{if(e.key===" "){e.preventDefault();e.currentTarget.click();}}}
        onClick={e=>{
          if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey) return;
          e.preventDefault();
          if(zoom){reset();return;}
          const mouse=e.detail>0 && lastPointer.current==="mouse" && matchMedia("(pointer:fine)").matches;
          setZoom(mouse?"lens":"pan");
          if(!mouse) requestAnimationFrame(()=>pane.current?.focus({preventScroll:true}));
        }}>{zoom?<X />:<ArrowsOut />}{zoom?"Close detail":"Inspect detail"}</a>}
    </div>
    {zoom==="pan" && <div ref={pane} id={id} className="exhibit__pan" role="region" aria-label={"Enlarged detail. "+artwork.alt} tabIndex={0}
      onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();reset();}}}>
      <Image unoptimized src={full} alt={artwork.alt} width={artwork.width} height={artwork.height}/></div>}
    <figcaption>{artwork.caption}</figcaption>
  </figure>;
}
