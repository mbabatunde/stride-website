import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Rotate3d, X } from "lucide-react";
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

  const show = useCallback((next: ViewerItem) => {
    setItem(next);
    setOpen(true);
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = () => setOpen(false);
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, []);

  const viewer = (
    <dialog
      ref={dialog}
      aria-labelledby="badge-viewer-title"
      className="badge-dialog m-auto w-[min(26rem,calc(100vw-2rem))] rounded-card bg-surface p-0 text-foreground shadow-2xl ring-1 ring-border backdrop:bg-black/50 backdrop:backdrop-blur-sm"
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
          <div className="dot-grid mt-5 aspect-square w-full rounded-3xl bg-background">
            <Suspense
              fallback={
                <div className="grid size-full place-items-center">
                  <Sticker name={item.name} size={220} />
                </div>
              }
            >
              <Badge3D key={item.name} name={item.name} label={item.title} active={open} />
            </Suspense>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Rotate3d className="size-4 text-accent" aria-hidden="true" />
            Drag to spin it. Flick it for speed.
          </p>
        </div>
      )}
    </dialog>
  );

  return { show, viewer };
}
