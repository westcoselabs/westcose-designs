"use client";
import { ControlLens } from "@/components/ui/control-lens";
import { useEffect, useRef, useState } from "react";
import type { Artwork as ArtworkData } from "@/lib/interior/types";
import { useEnhanced } from "@/lib/interior/enhancement";
import { Artwork } from "./artwork";

/** A user-requested screen study, never presented as an actual print separation. */
export function PrintStudy({ artwork }: { artwork: ArtworkData }) {
  const enhanced = useEnhanced();
  const [study, setStudy] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!study || !canvas.current) return;
    let disposed = false;
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (disposed || !canvas.current) return;
      try {
        const target = canvas.current;
        const width = Math.min(960, image.naturalWidth),
          height = Math.round(
            (width * image.naturalHeight) / image.naturalWidth,
          );
        target.width = width;
        target.height = height;
        const context = target.getContext("2d");
        if (!context) throw Error("Canvas unavailable");
        context.drawImage(image, 0, 0, width, height);
        const pixels = context.getImageData(0, 0, width, height).data;
        context.fillStyle = "#ece8dc";
        context.fillRect(0, 0, width, height);
        const spacing = 6;
        for (let y = 3; y < height; y += spacing)
          for (let x = 3; x < width; x += spacing) {
            const i = (y * width + x) * 4;
            const darkness =
              1 -
              (pixels[i] * 0.2126 +
                pixels[i + 1] * 0.7152 +
                pixels[i + 2] * 0.0722) /
                255;
            context.fillStyle = `rgb(${pixels[i]} ${pixels[i + 1]} ${pixels[i + 2]})`;
            context.beginPath();
            context.arc(
              x,
              y,
              Math.max(0.35, Math.sqrt(darkness) * spacing * 0.68),
              0,
              Math.PI * 2,
            );
            context.fill();
          }
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    };
    image.onerror = () => {
      if (!disposed) setStatus("error");
    };
    image.src = artwork.src;
    return () => {
      disposed = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [study, artwork.src]);
  const ready = study && status === "ready";
  return (
    <div className="wi-print-study">
      <div
        className="wi-segmented"
        role="group"
        aria-label="Artwork treatment"
        hidden={!enhanced}
        data-wc-control="group"
      >
        <ControlLens />
        <button
          type="button"
          aria-pressed={!study}
          onClick={() => setStudy(false)}
        >
          Original artwork
        </button>
        <button
          type="button"
          aria-pressed={study}
          onClick={() => {
            if (!study) {
              setStatus("loading");
              setStudy(true);
            }
          }}
        >
          Halftone study
        </button>
      </div>
      <div className="wi-print-study__stage" data-study-ready={ready}>
        <div hidden={ready}>
          <Artwork artwork={artwork} />
        </div>
        {study && (
          <figure hidden={!ready}>
            <canvas
              ref={canvas}
              role="img"
              aria-label={`Simulated halftone screen study of ${artwork.alt}`}
            />
            <figcaption>
              Simulated screen treatment of the studio artwork. This is not a
              verified press separation.
            </figcaption>
          </figure>
        )}
      </div>
      <p className="wi-credit" role="status">
        {study && status === "loading"
          ? "Preparing the screen study…"
          : study && status === "error"
            ? "The study could not render. The original artwork remains available."
            : study
              ? "Color and dot size create a different reading of the same artwork."
              : "The original artwork is the default. Select the study to inspect a simulated dot treatment."}
      </p>
    </div>
  );
}
