import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Shoe prints walking up an S-curve behind the hero phone: in from the lower left, behind the
 * screen, and out at the top right. Pure SVG and CSS, so it costs nothing to load. Positions are
 * computed once at module load (deterministic, so the prerendered HTML hydrates cleanly).
 */
const W = 640;
const H = 820;
const STEPS = 16;
const P = [
  [70, 830],
  [60, 430],
  [600, 470],
  [585, -20],
] as const;

function bezier(t: number) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]];
}

function placeSteps() {
  // Sample the curve, then space the prints evenly by distance walked.
  const samples = Array.from({ length: 401 }, (_, i) => bezier(i / 400));
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  const steps: { x: number; y: number; angle: number; left: boolean }[] = [];
  for (let s = 0; s < STEPS; s++) {
    const target = ((s + 0.5) / STEPS) * total;
    const i = Math.max(1, lengths.findIndex((l) => l >= target));
    const [x0, y0] = samples[i - 1];
    const [x1, y1] = samples[i];
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const left = s % 2 === 0;
    const side = left ? -1 : 1;
    // Offset each foot sideways from the line of travel.
    const x = x0 + (-dy / len) * 15 * side;
    const y = y0 + (dx / len) * 15 * side;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    steps.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, angle: Math.round(angle * 10) / 10, left });
  }
  return steps;
}

const steps = placeSteps();

/** A right shoe print pointing up (sole plus a separate heel), in a 24 x 54 box. */
function Print({ left }: { left: boolean }) {
  return (
    <svg viewBox="-12 -27 24 54" className="block size-full" style={left ? { scale: "-1 1" } : undefined}>
      <path d="M1 -26 C8 -26 11.5 -19 11 -11 C10.5 -4 8 0 7.5 4 C7 7 -5 7.5 -6 4 C-7 0 -10 -5 -10 -12 C-10 -20 -6 -26 1 -26 Z" />
      <path d="M0.5 10 C5.5 10 7.5 13.5 7.5 18 C7.5 23 4.5 26 0.5 26 C-3.5 26 -6.5 23 -6.5 18 C-6.5 13.5 -4.5 10 0.5 10 Z" />
    </svg>
  );
}

/**
 * Each print is its own small HTML element animating only opacity and scale, so the browser runs
 * the animation on the compositor (animating SVG groups would repaint on the main thread every frame).
 */
export function Footsteps({ paused }: { paused: boolean }) {
  // The loop also pauses while the trail is scrolled out of view, so it costs nothing off-screen.
  const trail = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);
  useEffect(() => {
    const el = trail.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={trail}
      aria-hidden="true"
      className="footsteps pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[118%] -translate-x-1/2 -translate-y-1/2 text-accent"
      style={{ aspectRatio: `${W} / ${H}` }}
      data-paused={paused || offscreen || undefined}
    >
      {steps.map((step, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: `${(step.x / W) * 100}%`,
            top: `${(step.y / H) * 100}%`,
            width: `${(24 / W) * 100}%`,
            aspectRatio: "24 / 54",
            transform: `translate(-50%, -50%) rotate(${step.angle}deg)`,
          }}
        >
          <div className="footstep size-full fill-current" style={{ "--i": i } as CSSProperties}>
            <Print left={step.left} />
          </div>
        </div>
      ))}
    </div>
  );
}
