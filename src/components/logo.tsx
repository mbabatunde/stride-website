import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Dots that trace an "S" and grow toward the finish, as in the app's logo. */
const dots: [number, number, number][] = [
  [9, 87, 2.2], [22, 87, 2.6], [36, 87, 3], [50, 86, 3.4], [64, 82, 3.8],
  [74, 72, 4.1], [69, 60, 4.3], [56, 54, 4.5], [42, 49, 4.7], [33, 37, 4.9],
  [41, 25, 5.2], [55, 21, 5.6], [70, 20, 6.2], [90, 15, 9.5],
];

export function LogoMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={cn("text-accent", className)}>
      {dots.map(([cx, cy, r], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="currentColor"
          className={animated ? "dot-step" : undefined}
          style={animated ? ({ "--i": i, transformOrigin: `${cx}px ${cy}px` } as CSSProperties) : undefined}
        />
      ))}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className="size-7" />
      <span className="font-display text-[1.375rem] font-bold tracking-tight text-foreground">stride</span>
    </span>
  );
}
