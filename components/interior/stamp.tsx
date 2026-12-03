import { studioContact } from "@/lib/contact";

const RING = `${studioContact.availability} ✦ ${studioContact.season} ✦ `;

/** The signal stamp: studio status with ring text that turns with the scroll. */
export function Stamp({ label = "Status" }: { label?: string }) {
  return (
    <p className="wi-stamp">
      <svg viewBox="0 0 200 200" aria-hidden="true" data-wi-ring>
        <defs>
          <path
            id="wi-stamp-ring"
            d="M100 100m-79 0a79 79 0 1 1 158 0a79 79 0 1 1 -158 0"
          />
        </defs>
        <circle cx="100" cy="100" r="64" />
        <text>
          <textPath href="#wi-stamp-ring" textLength="490" lengthAdjust="spacing">
            {RING.repeat(2)}
          </textPath>
        </text>
      </svg>
      <span className="wi-stamp__core">
        <span aria-hidden="true">{label}</span>
        <strong>{studioContact.availability}</strong>
        <span className="wc-sr-only">, {studioContact.season}</span>
      </span>
    </p>
  );
}
