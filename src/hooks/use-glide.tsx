import { useLayoutEffect, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";

type Rect = { x: number; y: number; w: number; h: number };

/**
 * Measures the child of `container` marked `data-glide={key}`, so a highlight can glide to it.
 * The container must be positioned (it is the children's offsetParent).
 */
export function useGlideRect(container: RefObject<HTMLElement | null>, key: string | null) {
  const [rect, setRect] = useState<Rect | null>(null);
  useLayoutEffect(() => {
    const el = container.current;
    if (!el || key === null) return;
    const measure = () => {
      const target = el.querySelector<HTMLElement>(`[data-glide="${CSS.escape(key)}"]`);
      if (target) setRect({ x: target.offsetLeft, y: target.offsetTop, w: target.offsetWidth, h: target.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [container, key]);
  return rect;
}

/** A highlight that slides between items instead of jumping. Render it before the items. */
export function GlidePill({ rect, visible = true, className }: { rect: Rect | null; visible?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 rounded-full motion-safe:transition-[translate,width,height,opacity] motion-safe:duration-[450ms] motion-safe:ease-[cubic-bezier(0.32,0.72,0,1)]",
        className,
      )}
      style={
        rect
          ? { translate: `${rect.x}px ${rect.y}px`, width: rect.w, height: rect.h, opacity: visible ? 1 : 0 }
          : { opacity: 0 }
      }
    />
  );
}
