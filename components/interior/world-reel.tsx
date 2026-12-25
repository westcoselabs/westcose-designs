"use client";
import { ControlLens } from "@/components/ui/control-lens";
import { useEffect, useRef, useState } from "react";
import { Play } from "@phosphor-icons/react";
import { Artwork } from "./artwork";
import { useEnhanced } from "@/lib/interior/enhancement";
import type { Artwork as ArtworkData } from "@/lib/interior/types";
const defaultChapters = [
  { time: 0, label: "Town graphics" },
  { time: 3.5, label: "Pier landmark" },
  { time: 7.5, label: "The whole world" },
];
export function WorldReel({
  poster,
  src = "/api/proof-motion/world-reel.mp4",
  credit = "A silent edit of actual game captures: town graphics, the pier entrance and the globe view. No spoken audio.",
  chapters = defaultChapters,
}: {
  poster: ArtworkData;
  src?: string;
  credit?: string;
  chapters?: { time: number; label: string }[];
}) {
  const enhanced = useEnhanced();
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [current, setCurrent] = useState(-1);
  const [accent, setAccent] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const seek = useRef(0);
  const played = useRef(false);
  const chapter = useRef(-1);
  function choose(time: number) {
    seek.current = time;
    setError(false);
    setLoaded(true);
    if (video.current) {
      video.current.currentTime = time;
      void video.current.play().catch(() => {});
    }
  }
  useEffect(() => {
    const player = video.current;
    if (!loaded || error || !player) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) player.pause();
      },
      { threshold: 0 },
    );
    observer.observe(player);
    const hidden = () => {
      if (document.hidden) player.pause();
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      player.pause();
    };
  }, [loaded, error]);
  return (
    <div className="wi-reel">
      {!loaded || error ? (
        <div className="wi-reel__poster">
          <Artwork artwork={poster} inspect={false} />
          <button
            ref={playButton}
            className="wi-action"
            type="button"
            hidden={!enhanced}
            onClick={() => choose(0)}
            data-wc-control="primary"
          >
            <ControlLens />
            <Play size={20} aria-hidden="true" />
            {error ? "Retry the reel" : "Play the artwork reel"}
          </button>
        </div>
      ) : (
        <div className="wi-reel__stage">
          <video
            ref={video}
            className="wi-reel__video"
            controls
            playsInline
            autoPlay
            src={src}
            aria-label="Silent WestCose World artwork reel"
            onLoadedMetadata={() => {
              if (video.current)
                video.current.currentTime = Math.min(
                  seek.current,
                  Math.max(0, video.current.duration - 0.1),
                );
            }}
            onError={() => setError(true)}
            onTimeUpdate={(event) => {
              const time = event.currentTarget.currentTime;
              let index = -1;
              chapters.forEach((entry, i) => {
                if (time >= entry.time) index = i;
              });
              if (index !== chapter.current) {
                chapter.current = index;
                setCurrent(index);
              }
            }}
            onPlay={(event) => {
              document.querySelectorAll("video").forEach((other) => {
                if (other !== event.currentTarget) other.pause();
              });
              if (!played.current) {
                played.current = true;
                setAccent(true);
              }
            }}
          />
          <span
            className="wi-reel__film"
            data-played={accent}
            aria-hidden="true"
          />
        </div>
      )}
      {error && (
        <p role="status">
          The reel couldn’t load. The project images and descriptions remain
          available below.
        </p>
      )}
      <div
        className="wi-reel__chapters"
        data-wc-control="group"
        role="group"
        aria-label="Reel chapters"
        hidden={!enhanced}
      >
        <ControlLens />
        {chapters.map((entry, index) => (
          <button
            type="button"
            aria-pressed={loaded && !error && current === index}
            onClick={() => choose(entry.time)}
            key={entry.label}
          >
            <span>0:{String(Math.floor(entry.time)).padStart(2, "0")}</span>
            {entry.label}
          </button>
        ))}
        {loaded && !error && (
          <button
            type="button"
            onClick={() => {
              video.current?.pause();
              setLoaded(false);
              setCurrent(-1);
              chapter.current = -1;
              requestAnimationFrame(() => playButton.current?.focus());
            }}
          >
            Close reel
          </button>
        )}
      </div>
      <p className="wi-credit">{credit}</p>
    </div>
  );
}
