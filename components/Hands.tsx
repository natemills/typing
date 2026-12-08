import type { Finger, FingerFamily, Layout } from "@/lib/keyboard";

interface Props {
  layout: Layout;
  active: FingerFamily[]; // families that should press now (a letter + Shift = two)
}

// Finger shapes for a left hand, drawn left to right: pinky to thumb.
// The right hand is the same drawing mirrored.
const FINGERS: { finger: Finger; x: number; y: number; w: number; h: number; tilt: number }[] = [
  { finger: "pinky", x: 22, y: 50, w: 26, h: 62, tilt: -8 },
  { finger: "ring", x: 52, y: 24, w: 28, h: 86, tilt: -3 },
  { finger: "middle", x: 84, y: 12, w: 28, h: 98, tilt: 0 },
  { finger: "index", x: 116, y: 24, w: 28, h: 86, tilt: 4 },
  { finger: "thumb", x: 122, y: 100, w: 28, h: 64, tilt: 40 },
];

function colorFor(layout: Layout, hand: "left" | "right", finger: Finger) {
  return (
    layout.families.find((f) => f.finger === finger && (f.hand === hand || f.hand === "both"))
      ?.color ?? "#ddd"
  );
}

function Hand({ layout, side, active }: { layout: Layout; side: "left" | "right"; active: FingerFamily[] }) {
  const isActive = (finger: Finger) =>
    active.some((f) => f.finger === finger && (f.hand === side || f.hand === "both"));
  const anyActive = active.length > 0;
  return (
    <svg
      viewBox="0 0 210 200"
      className="hand"
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden
    >
      <rect x="16" y="92" width="134" height="100" rx="40" className="palm" />
      {FINGERS.map(({ finger, x, y, w, h, tilt }) => {
        const on = isActive(finger);
        return (
          <rect
            key={finger}
            x={x}
            y={y}
            width={w}
            height={h}
            rx={w / 2}
            transform={`rotate(${tilt} ${x + w / 2} ${y + h})`}
            fill={colorFor(layout, side, finger)}
            className={`finger${on ? " on" : ""}${anyActive && !on ? " off" : ""}`}
          />
        );
      })}
    </svg>
  );
}

export default function Hands({ layout, active }: Props) {
  return (
    <div className="hands">
      <Hand layout={layout} side="left" active={active} />
      <Hand layout={layout} side="right" active={active} />
    </div>
  );
}
