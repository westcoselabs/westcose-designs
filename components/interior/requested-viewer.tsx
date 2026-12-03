"use client";
import {
  Component,
  lazy,
  Suspense,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Artwork } from "./artwork";
import type { Artwork as ArtworkData } from "@/lib/interior/types";
const PierViewer = lazy(() => import("./pier-viewer"));
class ViewerBoundary extends Component<
  { children: ReactNode; poster: ArtworkData; onRetry: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <>
        <Artwork artwork={this.props.poster} inspect={false} />
        <p role="alert">
          The viewer couldn’t start. Close it to return to the artwork.
        </p>
        <button
          type="button"
          className="wi-action wi-action--secondary"
          onClick={this.props.onRetry}
        >
          Retry viewer
        </button>
      </>
    ) : (
      this.props.children
    );
  }
}
export function RequestedViewer({
  poster,
  src = "/api/proof-motion/pier-sign.glb",
  credit = "WestCose artwork. Generated sign top: Higgsfield / Tripo H3.1. Structure, fittings and painted finish: Blender.",
}: {
  poster: ArtworkData;
  src?: string;
  credit?: string;
}) {
  const [active, setActive] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div className="wi-requested-viewer">
      {active ? (
        <>
          <ViewerBoundary
            key={attempt}
            poster={poster}
            onRetry={() => setAttempt((value) => value + 1)}
          >
            <Suspense
              fallback={<p role="status">Preparing the model viewer…</p>}
            >
              <PierViewer
                src={src}
                poster={poster}
                onRetry={() => setAttempt((value) => value + 1)}
              />
            </Suspense>
          </ViewerBoundary>
          <button
            className="wi-action wi-action--secondary"
            type="button"
            onClick={() => {
              setActive(false);
              requestAnimationFrame(() => button.current?.focus());
            }}
          >
            Close viewer
          </button>
        </>
      ) : (
        <>
          <Artwork artwork={poster} inspect={false} />
          <button
            ref={button}
            className="wi-action wi-action--secondary"
            type="button"
            onClick={() => setActive(true)}
          >
            Inspect the pier sign in 3D
          </button>
        </>
      )}
      <p className="wi-credit">{credit}</p>
    </div>
  );
}
