import type { MuscleGroup } from "../api";
import { listMuscles } from "../utils/labels";

type Shape =
  | { kind: "circle"; cx: number; cy: number; r: number }
  | { kind: "rect"; x: number; y: number; width: number; height: number; rx: number };

type Region = { view: "front" | "back"; muscle: MuscleGroup | null; shape: Shape };

// The back view is drawn 130 units to the right of the front view.
const BACK_OFFSET = 130;

const circle = (cx: number, cy: number, r: number): Shape => ({ kind: "circle", cx, cy, r });
const rect = (x: number, y: number, width: number, height: number, rx = 5): Shape => ({
  kind: "rect",
  x,
  y,
  width,
  height,
  rx,
});

/** Each region is a simple shape; a pair of limbs is two regions with the same muscle. */
const regions: Region[] = [
  // Front
  { view: "front", muscle: null, shape: circle(60, 16, 11) },
  { view: "front", muscle: "shoulders", shape: circle(36, 46, 9) },
  { view: "front", muscle: "shoulders", shape: circle(84, 46, 9) },
  { view: "front", muscle: "chest", shape: rect(42, 38, 36, 24, 6) },
  { view: "front", muscle: "core", shape: rect(45, 64, 30, 40, 6) },
  { view: "front", muscle: "biceps", shape: rect(25, 56, 11, 28) },
  { view: "front", muscle: "biceps", shape: rect(84, 56, 11, 28) },
  { view: "front", muscle: "forearms", shape: rect(21, 88, 10, 30) },
  { view: "front", muscle: "forearms", shape: rect(89, 88, 10, 30) },
  { view: "front", muscle: "quads", shape: rect(40, 110, 15, 56, 7) },
  { view: "front", muscle: "quads", shape: rect(65, 110, 15, 56, 7) },
  { view: "front", muscle: "adductors", shape: rect(56, 112, 8, 34, 4) },
  { view: "front", muscle: null, shape: rect(42, 172, 13, 50, 6) },
  { view: "front", muscle: null, shape: rect(65, 172, 13, 50, 6) },
  // Back
  { view: "back", muscle: null, shape: circle(60, 16, 11) },
  { view: "back", muscle: "shoulders", shape: circle(36, 46, 9) },
  { view: "back", muscle: "shoulders", shape: circle(84, 46, 9) },
  { view: "back", muscle: "upper_back", shape: rect(42, 38, 36, 20, 6) },
  { view: "back", muscle: "lats", shape: rect(40, 60, 10, 32) },
  { view: "back", muscle: "lats", shape: rect(70, 60, 10, 32) },
  { view: "back", muscle: "lower_back", shape: rect(52, 60, 16, 42) },
  { view: "back", muscle: "triceps", shape: rect(25, 56, 11, 28) },
  { view: "back", muscle: "triceps", shape: rect(84, 56, 11, 28) },
  { view: "back", muscle: "forearms", shape: rect(21, 88, 10, 30) },
  { view: "back", muscle: "forearms", shape: rect(89, 88, 10, 30) },
  { view: "back", muscle: "glutes", shape: rect(42, 104, 36, 22, 9) },
  { view: "back", muscle: "hamstrings", shape: rect(42, 128, 16, 40, 7) },
  { view: "back", muscle: "hamstrings", shape: rect(62, 128, 16, 40, 7) },
  { view: "back", muscle: "calves", shape: rect(43, 172, 14, 44, 6) },
  { view: "back", muscle: "calves", shape: rect(63, 172, 14, 44, 6) },
];

const roleClasses = {
  primary: "fill-lime-500 stroke-lime-700",
  secondary: "fill-lime-200 stroke-lime-500",
  none: "fill-stone-100 stroke-stone-300",
};

type BodyMapProps = {
  primary: MuscleGroup[];
  secondary: MuscleGroup[];
  className?: string;
};

export function BodyMap({ primary, secondary, className }: BodyMapProps) {
  function roleOf(muscle: MuscleGroup | null) {
    if (muscle && primary.includes(muscle)) return "primary";
    if (muscle && secondary.includes(muscle)) return "secondary";
    return "none";
  }

  const label = [
    `Primary: ${primary.length ? listMuscles(primary).toLowerCase() : "none"}`,
    `secondary: ${secondary.length ? listMuscles(secondary).toLowerCase() : "none"}`,
  ].join("; ");

  return (
    <svg viewBox="0 0 250 240" role="img" aria-label={`Body map. ${label}.`} className={className}>
      {regions.map(({ view, muscle, shape }, index) => {
        const dx = view === "back" ? BACK_OFFSET : 0;
        const classes = `${roleClasses[roleOf(muscle)]} transition-colors`;
        return shape.kind === "circle" ? (
          <circle
            key={index}
            cx={shape.cx + dx}
            cy={shape.cy}
            r={shape.r}
            strokeWidth={0.75}
            className={classes}
          />
        ) : (
          <rect
            key={index}
            x={shape.x + dx}
            y={shape.y}
            width={shape.width}
            height={shape.height}
            rx={shape.rx}
            strokeWidth={0.75}
            className={classes}
          />
        );
      })}
      <text x={60} y={236} textAnchor="middle" className="fill-text-secondary text-[11px]">
        Front
      </text>
      <text
        x={60 + BACK_OFFSET}
        y={236}
        textAnchor="middle"
        className="fill-text-secondary text-[11px]"
      >
        Back
      </text>
    </svg>
  );
}
