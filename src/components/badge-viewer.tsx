import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Rotate3d, X } from "lucide-react";
import { Sticker } from "@/components/sticker";

const loadBadge3D = () => import("@/components/badge-3d");
const Badge3D = lazy(loadBadge3D);

/** Warm the 3D code before a click (call on hover or focus of anything that opens the viewer). */
export const preloadBadge3D = () => void loadBadge3D();

export type ViewerItem = { name: string; title: string; detail?: string };

/**
 * A native modal <dialog> that shows a badge or sticker in 3D. The dialog gives focus trapping,
 * Escape to close and the backdrop for free; CSS animates it in and out (see .badge-dialog).
 */
export function useBadgeViewer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [item, setItem] = useState<ViewerItem | null>(null);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);

  // Whether the last input was a pointer (tap or click) rather than the keyboard.
  const byPointer = useRef(false);

  const show = useCallback((next: ViewerItem) => {
    setItem(next);
    setOpen(true);
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    // Focus the dialog itself rather than its first button, so no focus ring appears on opening
    // (Safari shows one on the close button). Tab still moves to the close button and the badge.
    el.focus();
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onPointer = () => (byPointer.current = true);
    const onKey = () => (byPointer.current = false);
    const onClose = () => {
      setOpen(false);
      // The browser returns focus to the badge that opened the viewer. Keep that for keyboard
      // users, but after a tap or click let it go, so the badge isn't left with a ring.
      if (byPointer.current) requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.blur());
    };
    window.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("keydown", onKey, true);
    el.addEventListener("close", onClose);
    return () => {
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("keydown", onKey, true);
      el.removeEventListener("close", onClose);
    };
  }, []);

  const viewer = (
    <dialog
      ref={dialog}
      aria-labelledby="badge-viewer-title"
      tabIndex={-1}
      className="badge-dialog m-auto outline-none w-[min(26rem,calc(100vw-2rem))] rounded-card bg-surface p-0 text-foreground shadow-2xl ring-1 ring-border backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      // Clicking the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      {item && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="badge-viewer-title" className="text-title">
                {item.title}
              </h2>
              {item.detail && <p className="mt-1 text-muted-foreground">{item.detail}</p>}
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-raised text-foreground transition-colors hover:bg-accent-fill hover:text-on-accent"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3 aspect-square w-full">
            <Suspense
              fallback={
                <div className="grid size-full place-items-center">
                  <Sticker name={item.name} size={220} />
                </div>
              }
            >
              <Badge3D key={item.name} name={item.name} label={item.title} active={open} paused={paused} />
            </Suspense>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Rotate3d className="size-4 text-accent" aria-hidden="true" />
            Drag to spin it. Flick it for speed.
          </p>
          {/* WCAG 2.2.2: the slow turn loops, so it needs a way to stop. With Reduce Motion it never turns on its own. */}
          <div className="mt-3 flex justify-center motion-reduce:hidden">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              className="gloss-soft inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-raised px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
              {paused ? "Play spin" : "Pause spin"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );

  return { show, viewer };
}
