"use client";

import { ControlLens } from "@/components/ui/control-lens";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  artWidth,
  artHeight,
  clamp,
  details,
  type InkArtwork,
} from "./ink-data";

type Crop = { x: number; y: number; size: number };
function preset(index: number): Crop {
  const [x, y, size] = details[index].crop;
  return { x, y, size };
}
export function ArtInspector({ art }: { art: InkArtwork }) {
  const [active, setActive] = useState<number | null>(0),
    [crop, setCrop] = useState<Crop>(() => preset(0));
  const section = useRef<HTMLElement>(null),
    overview = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" },
    );
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);
  const selected = active !== null ? details[active] : null;
  function move(x: number, y: number) {
    setActive(null);
    setCrop({
      ...crop,
      x: clamp(x, 0, artWidth - crop.size),
      y: clamp(y, 0, artHeight - crop.size),
    });
  }
  function coord(e: React.PointerEvent) {
    const r = overview.current!.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * artWidth) / r.width,
      ((e.clientY - r.top) * artHeight) / r.height,
    ];
  }
  return (
    <section ref={section} id="closeup" className="if-section if-close">
      <div className="if-section-head">
        <div>
          <p className="if-kicker">Up close</p>
          <h2>
            Read the
            <br />
            <em>line weight.</em>
          </h2>
        </div>
        <p className="if-lede">
          Move the frame across the drawing or choose a detail to inspect the
          ink at print scale.
        </p>
      </div>
      <div className="if-inspector">
        <div
          className="if-overview"
          ref={overview}
          onPointerDown={(e) => {
            if (
              e.target === e.currentTarget ||
              e.target instanceof HTMLImageElement
            ) {
              const [x, y] = coord(e);
              move(x - crop.size / 2, y - crop.size / 2);
            }
          }}
        >
          <Image
            unoptimized
            src={art.smallSrc ?? art.src}
            alt="Complete Golfing Bear drawing with the selected detail framed"
            width={1252}
            height={1600}
            loading="lazy"
            draggable={false}
          />
          <button
            type="button"
            className="if-detail-frame"
            aria-label="Move detail frame with the arrow keys"
            style={{
              left: (crop.x / artWidth) * 100 + "%",
              top: (crop.y / artHeight) * 100 + "%",
              width: (crop.size / artWidth) * 100 + "%",
              height: (crop.size / artHeight) * 100 + "%",
            }}
            onKeyDown={(e) => {
              const amount = e.shiftKey ? 75 : 24;
              const delta: Record<string, number[]> = {
                ArrowLeft: [-amount, 0],
                ArrowRight: [amount, 0],
                ArrowUp: [0, -amount],
                ArrowDown: [0, amount],
              };
              if (delta[e.key]) {
                e.preventDefault();
                move(crop.x + delta[e.key][0], crop.y + delta[e.key][1]);
              }
            }}
            onPointerDown={(e) => {
              const [x, y] = coord(e);
              drag.current = { dx: x - crop.x, dy: y - crop.y };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current) {
                const [x, y] = coord(e);
                move(x - drag.current.dx, y - drag.current.dy);
              }
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          />
        </div>
        <div
          className="if-detail"
          role="img"
          aria-label={
            selected ? selected.name + " enlarged" : "Selected detail enlarged"
          }
          style={{
            backgroundImage:
              "url(" +
              (near ? (art.fullSrc ?? art.src) : (art.smallSrc ?? art.src)) +
              ")",
            backgroundSize:
              (artWidth / crop.size) * 100 +
              "% " +
              (artHeight / crop.size) * 100 +
              "%",
            backgroundPosition:
              (crop.x / (artWidth - crop.size)) * 100 +
              "% " +
              (crop.y / (artHeight - crop.size)) * 100 +
              "%",
          }}
        >
          {selected?.notes.map(([x, y, text], i) => (
            <span
              aria-hidden="true"
              key={text}
              style={{ left: x * 100 + "%", top: y * 100 + "%" }}
            >
              {i + 1}
            </span>
          ))}
        </div>
        <div className="if-detail-notes">
          <div className="if-tools" role="group" aria-label="Detail presets" data-wc-control="group">
            <ControlLens />
            {details.map((d, i) => (
              <button
                key={d.name}
                aria-pressed={active === i}
                onClick={() => {
                  setActive(i);
                  setCrop(preset(i));
                }}
              >
                {d.name}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {selected ? (
              <ol>
                {selected.notes.map(([, , note], i) => (
                  <li key={note}>
                    <b>{i + 1}</b>
                    {note}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="if-note">
                Free look. Move the frame or choose a detail to see its notes.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
