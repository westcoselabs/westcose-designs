import {
  ArrowUpRight,
  CalendarBlank,
  EnvelopeSimple,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";

import { DaylightSceneMotion } from "@/components/home/motion/daylight-scene-motion";
import { SceneShell } from "@/components/home/scene-shell";
import { TransitionLink } from "@/components/navigation/page-transition";
import { routes } from "@/lib/interior/routes";
import { interiorRoutesEnabled } from "@/lib/interior/release";
import { homeAnchors } from "@/lib/home/anchors";
import {
  emailHref,
  introCallHref,
  startProjectHref,
  studioContact,
} from "@/lib/contact";

type WayIn = {
  index: string;
  title: string;
  detail: string;
  href: string;
  icon: Icon;
  primary?: boolean;
};

const WAYS_IN: readonly WayIn[] = [
  {
    index: "01",
    title: "Start a project",
    detail: "Share the brief — we’ll map the next steps.",
    href: startProjectHref,
    icon: ArrowUpRight,
    primary: true,
  },
  {
    index: "02",
    title: "Book an intro call",
    detail: "20 minutes. Pick a time that works.",
    href: introCallHref,
    icon: CalendarBlank,
  },
  {
    index: "03",
    title: "Email the studio",
    detail: studioContact.email,
    href: emailHref,
    icon: EnvelopeSimple,
  },
];

const STICKER_RING = `${studioContact.availability} ✦ ${studioContact.season} ✦ `;

export function Scene07Daylight() {
  const interiors = interiorRoutesEnabled();
  return (
    <SceneShell
      sceneId="scene-07"
      className="wc-daylight"
      labelledBy="scene-07-title"
    >
      <DaylightSceneMotion>
        <div className="wc-daylight__grid" aria-hidden="true">
          {Array.from({ length: 13 }, (_, index) => (
            <span key={index} />
          ))}
        </div>

        <div className="wc-daylight__inner">
          <div className="wc-daylight__meta" data-daylight-meta>
            <p>WestCose Designs / The next step</p>
            <p>Bakersfield, CA — Working with brands everywhere</p>
          </div>

          <div className="wc-daylight__headline">
            <h2 id="scene-07-title" className="wc-daylight__title">
              <span className="wc-daylight__line" data-daylight-line>
                <span>Let&rsquo;s make it</span>
              </span>
              <span className="wc-daylight__line" data-daylight-line>
                <span>
                  Unmistakable
                  <span className="wc-daylight__period" data-daylight-period>
                    .
                  </span>
                </span>
              </span>
            </h2>

            <p className="wc-daylight__sticker" data-daylight-sticker>
              <svg
                className="wc-daylight__sticker-ring"
                viewBox="0 0 200 200"
                aria-hidden="true"
                data-daylight-ring
              >
                <defs>
                  <path
                    id="wc-daylight-ring-path"
                    d="M100 100m-79 0a79 79 0 1 1 158 0a79 79 0 1 1 -158 0"
                  />
                </defs>
                <circle cx="100" cy="100" r="64" />
                <text>
                  <textPath
                    href="#wc-daylight-ring-path"
                    textLength="490"
                    lengthAdjust="spacing"
                  >
                    {STICKER_RING.repeat(2)}
                  </textPath>
                </text>
              </svg>
              <span className="wc-daylight__sticker-core">
                <span className="wc-daylight__sticker-kicker" aria-hidden="true">
                  Status
                </span>
                <strong>{studioContact.availability}</strong>
                <span className="wc-sr-only">, {studioContact.season}</span>
              </span>
            </p>
          </div>

          <div className="wc-daylight__body">
            <div className="wc-daylight__intro" data-daylight-intro>
              <p className="wc-daylight__lede">
                Identity systems, illustration, apparel graphics and websites
                for people who refuse to look ordinary.
              </p>
              <p>
                Pick a way in. A real person at the studio replies within one
                business day.
              </p>
              <p className="wc-daylight__tag">
                {interiors ? "Direct to the studio" : "No forms · No funnels · Just the studio"}
              </p>
            </div>

            <ul className="wc-daylight__ways" aria-label="Ways to start">
              {WAYS_IN.map(({ index, title, detail, href, icon: WayIcon, primary }) => (
                <li key={index} data-daylight-way>
                  <TransitionLink
                    className="wc-daylight__way"
                    href={primary && interiors ? routes.brief : href}
                    data-primary={primary ? "true" : undefined}
                  >
                    <span className="wc-daylight__way-index" aria-hidden="true">
                      {index}
                    </span>
                    <span className="wc-daylight__way-title">{title}</span>
                    <span className="wc-daylight__way-detail">{detail}</span>
                    <span className="wc-daylight__way-icon" aria-hidden="true">
                      <WayIcon size={18} weight="bold" />
                    </span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {!interiors && (
          <aside className="wc-daylight__shop" id={homeAnchors.shop.slice(1)} tabIndex={-1}>
            <h3>WestCose Shop</h3>
            <p>
              The shop is moving. For help with a past order, email{" "}
              <a href={emailHref}>{studioContact.email}</a> with your order reference.
            </p>
          </aside>
        )}
      </DaylightSceneMotion>
    </SceneShell>
  );
}
