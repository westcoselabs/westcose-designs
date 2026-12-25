"use client";

import { ControlLens } from "@/components/ui/control-lens";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { artHeight, artWidth, parts, type InkArtwork } from "./ink-data";
import "./commission-ticket.css";

const placements = ["Shirt back", "Poster", "Chest", "Sticker"];

export function CommissionTicket({ art }: { art: InkArtwork }) {
  const printer = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [demo, setDemo] = useState<number | null>(null);
  const active = preview ?? pinned ?? demo;
  const element = active === null ? null : parts[active];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          paper.current,
          { yPercent: -105 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: printer.current,
              start: "top 85%",
              end: () =>
                matchMedia("(max-width: 650px)").matches
                  ? "top 55%"
                  : "top 25%",
              scrub: 0.6,
            },
          },
        );
      });
      media.add(
        "(hover: hover) and (prefers-reduced-motion: no-preference)",
        () => {
          // Introduce each mark once. Exploring the ticket takes over the spotlight.
          const tour = gsap.timeline({ paused: true });
          parts.forEach((_, index) => {
            tour.call(
              () => {
                if (!interacted.current) setDemo(index);
              },
              [],
              index * 1.8,
            );
          });
          tour.call(() => setDemo(null), [], parts.length * 1.8);
          ScrollTrigger.create({
            trigger: printer.current,
            start: "top 40%",
            end: "bottom 20%",
            onToggle: ({ isActive }) => {
              if (isActive && !interacted.current) tour.play();
              else {
                tour.pause();
                setDemo(null);
              }
            },
          });
          return () => setDemo(null);
        },
      );
      return () => media.revert();
    },
    { scope: printer },
  );

  function explore(index: number) {
    interacted.current = true;
    setDemo(null);
    setPreview(index);
  }

  return (
    <section
      id="commission"
      className="if-commission if-section"
      aria-labelledby="if-commission-title"
    >
      <div className="if-commission-copy">
        <p className="if-kicker">The commission</p>
        <h2 id="if-commission-title">
          Four answers
          <br />
          start the <em>job.</em>
        </h2>
        <p className="if-lede">
          The idea. The elements you want combined. Where it’s going. How big it
          has to be. Here’s the ticket for MNT’s Golfing Bear — select an
          element to find it in the drawing.
        </p>
        <a className="if-secondary" href="#drawn" data-wc-control="secondary">
          <ControlLens />
          See how it was built <span aria-hidden="true">→</span>
        </a>
      </div>
      <div className="if-ticket-printer" ref={printer}>
        <div className="if-ticket-slot" aria-hidden="true" />
        <div className="if-ticket-feed">
          <div className="if-ticket" ref={paper}>
            <div className="if-ticket-header">
              <div>
                <p>WestCose Designs · Illustration</p>
                <h3>
                  Job · MNT
                  <br />
                  Golfing Bear
                </h3>
              </div>
              <div className="if-ticket-thumb">
                <Image
                  unoptimized
                  src={art.smallSrc ?? art.src}
                  alt={art.alt}
                  width={artWidth}
                  height={artHeight}
                />
                {element && (
                  <svg
                    viewBox={`0 0 ${artWidth} ${artHeight}`}
                    aria-hidden="true"
                  >
                    <defs>
                      <mask id="if-ticket-spot">
                        <rect
                          width={artWidth}
                          height={artHeight}
                          fill="white"
                        />
                        <ellipse
                          cx={element.ellipse[0]}
                          cy={element.ellipse[1]}
                          rx={element.ellipse[2] * 1.05}
                          ry={element.ellipse[3] * 1.05}
                          fill="black"
                        />
                      </mask>
                    </defs>
                    <rect
                      width={artWidth}
                      height={artHeight}
                      fill="#111"
                      opacity=".78"
                      mask="url(#if-ticket-spot)"
                    />
                  </svg>
                )}
              </div>
            </div>
            <dl className="if-ticket-fields">
              <div>
                <dt>Idea</dt>
                <dd>MNT’s bear mascot, playing golf.</dd>
              </div>
              <div>
                <dt>Elements</dt>
                <dd className="if-ticket-elements">
                  {parts.map((part, index) => (
                    <div key={part.name}>
                      <button
                        type="button"
                        aria-pressed={pinned === index}
                        data-highlighted={active === index || undefined}
                        aria-describedby={`if-ticket-note-${index}`}
                        onPointerEnter={(event) => {
                          if (event.pointerType !== "touch") explore(index);
                        }}
                        onPointerLeave={() => setPreview(null)}
                        onFocus={(event) => {
                          if (event.currentTarget.matches(":focus-visible"))
                            explore(index);
                        }}
                        onBlur={() => setPreview(null)}
                        onClick={() => {
                          interacted.current = true;
                          setDemo(null);
                          setPreview(null);
                          setPinned(pinned === index ? null : index);
                        }}
                      >
                        <span
                          className="if-ticket-box is-filled"
                          aria-hidden="true"
                        />
                        {part.name}
                      </button>
                      <span
                        className="wc-sr-only"
                        id={`if-ticket-note-${index}`}
                      >
                        {part.note}
                      </span>
                    </div>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Going on</dt>
                <dd className="if-ticket-placements">
                  {placements.map((name) => (
                    <span key={name}>
                      <i
                        className={
                          name === "Shirt back"
                            ? "if-ticket-box is-filled"
                            : "if-ticket-box"
                        }
                        aria-hidden="true"
                      />
                      {name}
                      <span className="wc-sr-only">
                        {name === "Shirt back"
                          ? " (selected)"
                          : " (unselected)"}
                      </span>
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Final size</dt>
                <dd>
                  <span className="if-ticket-dimensions" aria-hidden="true">
                    <i /> × <i /> in
                  </span>
                  <span className="wc-sr-only">Width by height in inches</span>{" "}
                  · the agreed print area
                </dd>
              </div>
              <div>
                <dt>Printer</dt>
                <dd>Their spec confirms size, method and color.</dd>
              </div>
            </dl>
            <div className="if-ticket-footer" aria-hidden="true">
              <span className="if-ticket-barcode" />
              <span className="if-ticket-stamp">Commission</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
