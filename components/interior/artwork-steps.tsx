"use client";

import { ControlLens } from "@/components/ui/control-lens";
import { useId, useRef, useState, useLayoutEffect } from "react";
import type { Artwork as ArtworkData } from "@/lib/interior/types";
import { Artwork } from "./artwork";
import { useEnhanced } from "@/lib/interior/enhancement";
import { ArtworkComparison, type Comparison } from "./artwork-comparison";

export function ArtworkSteps({
  steps,
  label,
  comparison,
}: {
  steps: readonly {
    label: string;
    title: string;
    description: string;
    artwork: ArtworkData;
  }[];
  label: string;
  comparison?: Comparison;
}) {
  const [active, setActive] = useState(0);
  const enhanced = useEnhanced();
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const labels = [
    ...steps.map((step) => step.label),
    ...(comparison ? ["Compare"] : []),
  ];
  useLayoutEffect(() => {
    const host = list.current,
      line = indicator.current;
    if (!host || !line || !enhanced) return;
    let disposed = false;
    const measure = () => {
      const tab = tabs.current[active];
      if (!tab || disposed) return;
      line.style.width = `${tab.offsetWidth}px`;
      line.style.transform = `translateX(${tab.offsetLeft}px)`;
      line.dataset.ready = "true";
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    tabs.current.forEach((tab) => tab && observer.observe(tab));
    void document.fonts.ready.then(measure);
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [active, enhanced]);
  return (
    <div className="wi-steps">
      <div
        className="wi-steps__tabs"
        data-wc-control="group"
        ref={list}
        role="tablist"
        aria-label={label}
        hidden={!enhanced}
      >
        <ControlLens />
        {labels.map((label, index) => (
          <button
            key={label}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={active === index}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => {
              setActive(index);
              tabs.current[index]?.scrollIntoView({
                block: "nearest",
                inline: "nearest",
              });
            }}
            onKeyDown={(event) => {
              const next =
                event.key === "ArrowRight"
                  ? (index + 1) % labels.length
                  : event.key === "ArrowLeft"
                    ? (index - 1 + labels.length) % labels.length
                    : event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? labels.length - 1
                        : null;
              if (next !== null) {
                event.preventDefault();
                setActive(next);
                tabs.current[next]?.focus();
                tabs.current[next]?.scrollIntoView({
                  block: "nearest",
                  inline: "nearest",
                });
              }
            }}
          >
            {label}
          </button>
        ))}
        <span
          className="wi-steps__indicator"
          aria-hidden="true"
          ref={indicator}
        />
      </div>
      {steps.map((step, index) => (
        <div
          key={step.label}
          data-step-active={active === index}
          role={enhanced ? "tabpanel" : undefined}
          id={`${id}-panel-${index}`}
          aria-labelledby={enhanced ? `${id}-tab-${index}` : undefined}
          hidden={enhanced && active !== index}
          tabIndex={enhanced ? 0 : undefined}
        >
          <Artwork artwork={step.artwork} />
          <div className="wi-steps__note">
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        </div>
      ))}
      {comparison && (
        <div
          data-step-active={active === steps.length}
          role={enhanced ? "tabpanel" : undefined}
          id={`${id}-panel-${steps.length}`}
          aria-labelledby={enhanced ? `${id}-tab-${steps.length}` : undefined}
          hidden={enhanced && active !== steps.length}
          tabIndex={enhanced ? 0 : undefined}
        >
          <ArtworkComparison {...comparison} />
        </div>
      )}
    </div>
  );
}
