import type { CSSProperties } from "react";
import { Eye } from "@phosphor-icons/react/dist/ssr";
import { ControlLens } from "@/components/ui/control-lens";

function Swatches({
  kind,
  colors,
}: {
  kind: "thread" | "ink" | "accent";
  colors: string[][];
}) {
  return colors.map(([name, color, value], index) => (
    <button
      key={name}
      type="button"
      className="dot"
      style={{ "--c": color } as CSSProperties}
      {...{ ["data-" + kind]: value }}
      aria-label={name}
      aria-pressed={index === 0}
    />
  ));
}

function Range({
  id,
  label,
  output,
  min = 0,
  max,
  start,
  step = 1,
}: {
  id: string;
  label: string;
  output: string;
  min?: number;
  max: number;
  start: number;
  step?: number;
}) {
  return (
    <>
      <div className="mono">
        <label htmlFor={id}>{label}</label>
        <output id={output} htmlFor={id} />
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        defaultValue={start}
        step={step}
      />
    </>
  );
}

export function Dials({ tool }: { tool: string }) {
  switch (tool) {
    case "procreate":
      return (
        <div className="dial">
          <div className="mono">The paper’s live. Draw on it.</div>
          <div className="row" role="group" aria-label="Pencil color">
            <Swatches
              kind="ink"
              colors={[
                ["Graphite", "#2a2c31", "#26282c"],
                ["Orange", "#f15a17", "#e2500f"],
                ["Teal", "#159a93", "#0f8580"],
              ]}
            />
            <button type="button" data-wipe="" disabled>
              Clear
            </button>
          </div>
        </div>
      );
    case "illustrator":
      return (
        <div className="dial">
          <Range
            id="tail"
            label="Stretch the tail"
            output="points"
            max={100}
            start={0}
          />
          <div className="row">
            <button type="button" data-undo="" disabled>
              Put it back
            </button>
            <small data-carry="" hidden>
              Your change carries into every program after this.
            </small>
          </div>
        </div>
      );
    case "photoshop":
      return (
        <div className="dial">
          <div className="mono">Layers</div>
          <div className="layers" role="group" aria-label="Layers" data-wc-control="group">
            <ControlLens />
            {["Wall", "Shadow", "Tubes", "Glow", "Grain"].map(
              (label, index) => (
                <button
                  type="button"
                  key={label}
                  data-layer={index}
                  aria-pressed="true"
                >
                  <Eye className="icon" />
                  {label}
                </button>
              ),
            )}
          </div>
        </div>
      );
    case "print-setup":
      return (
        <div className="dial">
          <Range
            id="register"
            label="Line up the plates"
            output="off"
            max={100}
            start={100}
          />
          <div className="inks" role="group" aria-label="Ink plates" data-wc-control="group">
            <ControlLens />
            {[
              ["Teal", "#1c9a98"],
              ["Yellow", "#f8c42f"],
              ["Red", "#e5402f"],
              ["Black", "#1b191b"],
            ].map(([label, color], index) => (
              <button
                key={label}
                type="button"
                data-plate={index}
                style={{ "--c": color } as CSSProperties}
                aria-pressed="true"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    case "embroidery":
      return (
        <div className="dial">
          <Range
            id="sew"
            label="Stitches"
            output="count"
            max={1000}
            start={1000}
          />
          <div className="row" role="group" aria-label="Thread color">
            <Swatches
              kind="thread"
              colors={[
                ["Bone thread", "#ece5d4", ".93,.90,.83"],
                ["Orange thread", "#f15a17", ".98,.36,.09"],
                ["Teal thread", "#35b5ac", ".16,.70,.66"],
                ["Gold thread", "#e0a63a", ".90,.62,.18"],
              ]}
            />
          </div>
        </div>
      );
    case "threejs":
      return (
        <div className="dial">
          <Range
            id="turn"
            label="Turn it"
            output="deg"
            min={-60}
            max={60}
            start={0}
          />
          <div className="row" role="group" aria-label="Surface" data-wc-control="group">
            <ControlLens />
            <button type="button" data-wire="0" aria-pressed="true">
              Metal
            </button>
            <button type="button" data-wire="1" aria-pressed="false">
              Wireframe
            </button>
          </div>
        </div>
      );
    case "html-css":
      return (
        <div className="dial css">
          <span>
            <b>.westcose</b> {"{"}
          </span>
          <div role="group" aria-label="Accent color">
            <b>color:</b>
            <Swatches
              kind="accent"
              colors={[
                ["Orange", "#f15a17", "#f15a17,#ff7a3c"],
                ["Teal", "#35b5ac", "#35b5ac,#5fd2c9"],
                ["Gold", "#e0a63a", "#e0a63a,#f0bd5c"],
              ]}
            />
          </div>
          <div>
            <label htmlFor="cell">
              <b>font-size:</b>
            </label>
            <input
              id="cell"
              type="range"
              min={5}
              max={16}
              step={0.5}
              defaultValue={6}
            />
            <output id="size" htmlFor="cell" />
          </div>
          <span>{"}"}</span>
        </div>
      );
    default:
      return null;
  }
}
