import Image from "next/image";
import type { CSSProperties } from "react";

import { BrandDevelopmentSceneMotion } from "@/components/home/motion/brand-development-scene-motion";
import { SceneShell } from "@/components/home/scene-shell";
import { ArrowLink } from "@/components/ui/arrow-link";
import { interiorRoutesEnabled } from "@/lib/interior/release";
import { projectUrl } from "@/lib/interior/routes";
import {
  BRAND_DEVELOPMENT_BEATS,
  BRAND_DEVELOPMENT_MARKS,
  type BrandDevelopmentBeat,
} from "@/lib/home/brand-development-manifest";

type AccentStyle = CSSProperties & {
  "--wc-brand-accent": string;
};

type WordStyle = CSSProperties & {
  "--i": number;
};

// Each word sits in its own mask so headlines wipe in and out word by word.
// Pass lines to fix the break; otherwise the words wrap naturally.
function MaskedWords({ text }: { text: string | readonly string[] }) {
  const lines = typeof text === "string" ? [text] : text;
  let order = 0;

  return lines.map((line, lineIndex) => (
    <span
      key={lineIndex}
      className={lines.length > 1 ? "wc-brand-development__line" : undefined}
    >
      {lineIndex > 0 ? " " : null}
      {line.split(" ").map((word, wordIndex) => {
        const index = order++;

        return (
          <span key={wordIndex}>
            {wordIndex > 0 ? " " : null}
            <span className="wc-brand-development__word">
              <span style={{ "--i": index } as WordStyle}>{word}</span>
            </span>
          </span>
        );
      })}
    </span>
  ));
}

function ProjectLink({ beat }: { beat: BrandDevelopmentBeat }) {
  if (!interiorRoutesEnabled()) return null;
  return (
    <ArrowLink
      className="wc-brand-development__cta"
      block="mobile"
      href={projectUrl(beat.slug)}
      aria-label={`View Project — ${beat.project}`}
      prefetch={false}
    >
      View Project
    </ArrowLink>
  );
}

export function Scene03Greenfield() {
  return (
    <SceneShell
      sceneId="scene-03"
      className="wc-scene-brand-development"
      labelledBy="scene-03-title"
    >
      <BrandDevelopmentSceneMotion>
        <div className="wc-brand-development__atmosphere" aria-hidden="true">
          <div
            className="wc-brand-development__glow"
            data-brand-development-glow
          />
          <div
            className="wc-brand-development__spectrum"
            data-brand-development-spectrum
          />
          {BRAND_DEVELOPMENT_BEATS.map((beat) => (
            <span
              key={beat.id}
              className="wc-brand-development__chapter-word"
              data-brand-development-word={beat.id}
            >
              {beat.word}
            </span>
          ))}
        </div>

        <div className="wc-brand-development__hud">
          <div className="wc-brand-development__copy">
            <div
              className="wc-brand-development__intro"
              data-brand-development-intro
              data-state="active"
              style={{ "--wc-brand-accent": BRAND_DEVELOPMENT_BEATS[0].accent } as AccentStyle}
            >
              <h2 id="scene-03-title" className="wc-heading-1">
                <MaskedWords text={["A logo", "is only", "the start."]} />
              </h2>
              <p className="wc-body">
                Identity becomes useful when every choice works together, from
                the first mark to the system people recognize in the world.
              </p>
              <ProjectLink beat={BRAND_DEVELOPMENT_BEATS[0]} />
            </div>

            {BRAND_DEVELOPMENT_BEATS.map((beat) => (
              <div
                key={beat.id}
                className="wc-brand-development__caption"
                data-brand-development-caption={beat.id}
                data-state="future"
                style={{ "--wc-brand-accent": beat.accent } as AccentStyle}
              >
                <p className="wc-brand-development__project">{beat.project}</p>
                <h3>
                  <MaskedWords text={beat.title} />
                </h3>
                <p className="wc-brand-development__detail">{beat.detail}</p>
                <ProjectLink beat={beat} />
              </div>
            ))}
          </div>

          <ol
            className="wc-brand-development__rail"
            aria-label="Identity system stages"
          >
            {BRAND_DEVELOPMENT_BEATS.map((beat) => (
              <li
                key={beat.id}
                data-brand-development-nav
                style={{ "--wc-brand-accent": beat.accent } as AccentStyle}
              >
                <span>{beat.label}</span>
                <i aria-hidden="true">
                  <b data-brand-development-fill />
                </i>
              </li>
            ))}
          </ol>
        </div>

        <div
          className="wc-brand-development__viewport"
          data-brand-development-viewport
        >
          <div
            className="wc-brand-development__camera"
            data-brand-development-camera
          >
            <div
              className="wc-brand-development__world"
              data-brand-development-world
            >
              <div
                className="wc-brand-development__guides"
                data-brand-development-guides
                aria-hidden="true"
              >
                <span data-guide="top" />
                <span data-guide="bottom" />
                <span data-guide="left" />
                <span data-guide="right" />
                <span data-corner="top-left" />
                <span data-corner="top-right" />
                <span data-corner="bottom-left" />
                <span data-corner="bottom-right" />
                {BRAND_DEVELOPMENT_BEATS.map((beat) => (
                  <small key={beat.id} data-guide-label={beat.id}>
                    {beat.label} / {beat.project}
                  </small>
                ))}
              </div>

              {BRAND_DEVELOPMENT_BEATS.map((beat) => (
                <figure
                  key={beat.id}
                  className="wc-brand-development__board"
                  data-brand-development-beat={beat.id}
                  style={{ "--wc-brand-accent": beat.accent } as AccentStyle}
                >
                  <div
                    className="wc-brand-development__media"
                    data-brand-development-handoff-receiver={
                      beat.id === "mark" ? "" : undefined
                    }
                  >
                    <Image
                      src={beat.src}
                      width={beat.width}
                      height={beat.height}
                      sizes="(max-width: 767px) 92vw, (max-width: 1023px) 84vw, 56vw"
                      alt={beat.alt}
                      loading={beat.id === "mark" ? "eager" : "lazy"}
                    />
                    <span
                      className="wc-brand-development__sheen"
                      data-brand-development-sheen
                      aria-hidden="true"
                    />
                    <span
                      className="wc-brand-development__fog"
                      data-brand-development-fog
                      aria-hidden="true"
                    />
                  </div>
                  {/* Shown only in the stacked, static story. */}
                  <figcaption>
                    <p>{beat.project}</p>
                    <h3>{beat.title}</h3>
                    <small>{beat.detail}</small>
                    <ProjectLink beat={beat} />
                  </figcaption>
                </figure>
              ))}

              <ul
                className="wc-brand-development__wall"
                aria-label="Selected marks from WestCose identity projects"
              >
                {BRAND_DEVELOPMENT_MARKS.map((mark) => (
                  <li
                    key={mark.id}
                    className="wc-brand-development__tile"
                    data-brand-development-tile
                    data-tone={mark.tone}
                  >
                    <Image
                      src={mark.src}
                      width={mark.width}
                      height={mark.height}
                      sizes="(max-width: 767px) 40vw, 18vw"
                      alt={mark.name}
                      loading="lazy"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div
          className="wc-brand-development__scrim"
          aria-hidden="true"
        />
        <div
          className="wc-brand-development__letterbox"
          aria-hidden="true"
        />
        <div className="wc-brand-development__grain" aria-hidden="true" />
      </BrandDevelopmentSceneMotion>
    </SceneShell>
  );
}
