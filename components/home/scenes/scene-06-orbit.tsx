import Image from "next/image";
import type { CSSProperties } from "react";

import { EcosystemOrbitRuntime } from "@/components/home/motion/ecosystem-orbit-runtime";
import { SceneShell } from "@/components/home/scene-shell";
import { StudioArt, StudioTransitionCopy } from "@/components/home/scenes/scene-05-studio";
import { DestinationCard } from "@/components/ui/destination-card";
import { DisplayHeading, Eyebrow, Lede, MetaLabel } from "@/components/ui/typography";
import { getOrbitWorld, ORBIT_BRIDGE_SCALE, ORBIT_WORLDS } from "@/lib/home/orbit-worlds";
import { interiorRoutesEnabled } from "@/lib/interior/release";
import { homeAnchors } from "@/lib/home/anchors";

export function Scene06Orbit() {
  const interiors = interiorRoutesEnabled();
  const destinations = {
    designs: interiors ? getOrbitWorld("designs").href : homeAnchors.work,
    labs: getOrbitWorld("labs").href,
    shop: interiors ? getOrbitWorld("shop").href : homeAnchors.shop,
  };
  return (
    <SceneShell
      sceneId="scene-06"
      className="wc-scene-orbit"
      labelledBy="scene-06-title"
    >
      <EcosystemOrbitRuntime destinations={destinations}>
        <div className="wc-scene-orbit__fallback">
          <div className="wc-scene-orbit__tracks" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <div className="wc-scene-orbit__core" aria-hidden="true">
            <Image
              src="/brand/westcose-monogram.svg"
              alt=""
              width={640}
              height={640}
              unoptimized
            />
          </div>

          <div className="wc-scene-orbit__fallback-worlds">
            {ORBIT_WORLDS.map((world) => (
              <button
                key={world.id}
                type="button"
                className="wc-scene-orbit__fallback-world"
                data-world={world.id}
                data-orbit-world={world.id}
                data-orbit-trigger
                data-visual={world.visual}
                aria-label={`Inspect ${world.label}`}
                aria-haspopup="dialog"
                aria-controls="orbit-world-inspector"
              >
                <Image
                  src={world.previewSrc}
                  alt=""
                  width={640}
                  height={640}
                  sizes="(max-width: 1023px) 46vw, 25vw"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Opening frame twin of the studio's last frame; the runtime carries it into orbit. */}
        <div className="wc-scene-orbit__bridge-frame" aria-hidden="true">
          <StudioArt
            className="wc-scene-orbit__bridge-art"
            data-orbit-bridge-art
            style={{ "--wc-bridge-scale": ORBIT_BRIDGE_SCALE } as CSSProperties}
          />
          <StudioTransitionCopy className="wc-scene-orbit__bridge-copy" />
        </div>

        <div className="wc-scene-orbit__editorial">
          <div className="wc-scene-orbit__copy">
            <Eyebrow mark={null}>Three destinations / One WestCose</Eyebrow>
            <DisplayHeading id="scene-06-title" lines={["Explore", "WestCose."]} />
            <Lede>Browse our design work, explore websites and development, or catch up on the shop.</Lede>
          </div>

          <div
            className="wc-scene-orbit__destinations"
            role="group"
            aria-label="WestCose worlds"
          >
            <ul>
              {ORBIT_WORLDS.map((world) => (
                <DestinationCard
                  key={world.id}
                  data-world={world.id}
                  data-orbit-world={world.id}
                  title={world.label}
                  description={world.summary}
                  href={destinations[world.id]}
                  actionLabel={world.cardLabel}
                  // Designs keeps the studio's warm glass; Labs and Shop wear their planet's light.
                  accent={world.id === "designs" ? undefined : world.accent}
                  previewAction={{
                    "aria-label": `Inspect ${world.label}`,
                    "aria-haspopup": "dialog",
                    "aria-controls": "orbit-world-inspector",
                    ...{ "data-orbit-trigger": "", "data-orbit-world": world.id },
                  }}
                />
              ))}
            </ul>
          </div>
          <MetaLabel className="wc-scene-orbit__helper">Click a planet for details. Use a card to visit.</MetaLabel>
        </div>
      </EcosystemOrbitRuntime>

      {/* Bone iris that opens out of the central W into Scene 07. */}
      <div className="wc-scene-orbit__handoff" aria-hidden="true">
        <Image
          src="/brand/westcose-monogram.svg"
          alt=""
          width={640}
          height={640}
          unoptimized
        />
      </div>
    </SceneShell>
  );
}
