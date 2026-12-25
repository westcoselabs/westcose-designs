"use client";
import { ControlLens } from "@/components/ui/control-lens";
import { useState } from "react";
import type { Artwork as ArtworkData } from "@/lib/interior/types";
import { useEnhanced } from "@/lib/interior/enhancement";
import { Artwork } from "./artwork";
export type Comparison = {
  first: { label: string; artwork: ArtworkData };
  second: { label: string; artwork: ArtworkData };
  description: string;
};

/** Unregistered viewpoints stay separate: never imply pixel-aligned before/after evidence. */
export function ArtworkComparison({ first, second, description }: Comparison) {
  const [view, setView] = useState("both");
  const enhanced = useEnhanced();
  return (
    <div className="wi-comparison">
      <div
        className="wi-segmented"
        role="group"
        aria-label="Comparison view"
        hidden={!enhanced}
        data-wc-control="group"
      >
        <ControlLens />
        {[
          ["first", first.label],
          ["both", "Both views"],
          ["second", second.label],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => setView(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="wi-comparison__plates"
        data-view={enhanced ? view : "both"}
      >
        {[first, second].map((item, index) => (
          <div
            key={item.label}
            hidden={
              enhanced &&
              view !== "both" &&
              view !== (index === 0 ? "first" : "second")
            }
          >
            <h3>{item.label}</h3>
            <Artwork artwork={item.artwork} />
          </div>
        ))}
      </div>
      <p className="wi-credit">{description}</p>
    </div>
  );
}
