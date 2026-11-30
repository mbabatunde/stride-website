import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Theme } from "@/lib/theme";

export type Screen = "today" | "activity" | "routes" | "profile";

export const phoneFrame =
  "relative overflow-hidden rounded-[13.5%/6.2%] bg-surface shadow-[0_40px_80px_-30px_rgb(18_19_23/0.45),0_0_0_1px_var(--border)]";

/**
 * One app screenshot that follows the site's light/dark switch. Both versions are in the HTML and
 * CSS shows the one matching <html data-theme>; the hidden one is lazy, so it isn't downloaded
 * until the visitor switches. For the hero (priority), the light image loads eagerly, and the
 * inline script in index.html preloads the dark one instead when dark mode was chosen.
 */
export function ScreenPicture({
  screen,
  alt,
  priority = false,
  sizes = "(min-width: 1024px) 320px, 280px",
}: {
  screen: Screen;
  alt: string;
  priority?: boolean;
  sizes?: string;
}) {
  const set = (mode: Theme, ext: "avif" | "webp") =>
    `/images/screens/${screen}-${mode}-360.${ext} 360w, /images/screens/${screen}-${mode}-540.${ext} 540w, /images/screens/${screen}-${mode}-720.${ext} 720w`;
  return (
    <>
      {(["light", "dark"] as const).map((mode) => {
        const eager = priority && mode === "light";
        return (
          <picture key={mode} className={`theme-${mode} block`}>
            <source type="image/avif" srcSet={set(mode, "avif")} sizes={sizes} />
            <img
              src={`/images/screens/${screen}-${mode}-720.webp`}
              srcSet={set(mode, "webp")}
              sizes={sizes}
              width={1320}
              height={2868}
              alt={alt}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : undefined}
              decoding={eager ? "sync" : "async"}
              className="block h-auto w-full"
            />
          </picture>
        );
      })}
    </>
  );
}

/**
 * A real screenshot of the app, shown as a rounded screen with no drawn device around it.
 * To present it inside Apple's official iPhone bezel, wrap this in the bezel artwork from
 * https://developer.apple.com/design/resources/#product-bezels (unmodified, per Apple's guidelines).
 */
export function PhoneScreen({
  className,
  ...props
}: {
  screen: Screen;
  alt: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  return (
    <div className={cn(phoneFrame, className)}>
      <ScreenPicture {...props} />
    </div>
  );
}

/**
 * Several screens stacked in one phone frame. Changing `active` fades the new screen in over the
 * old one (which stays fully visible underneath until it's covered), so the device itself never
 * reloads or flashes empty. All layers stay mounted, so each screenshot is fetched only once.
 */
export function ScreenStack({
  screens,
  active,
  sizes,
  priority = false,
  loadAll = true,
}: {
  screens: { value: Screen; alt: string }[];
  active: Screen;
  sizes?: string;
  /** The first screen is the page's LCP image: load it eagerly. */
  priority?: boolean;
  /** Mount the other screens (false keeps them unloaded until needed). */
  loadAll?: boolean;
}) {
  // Remember the screen we're leaving, so it can stay underneath while the new one fades in.
  const [state, setState] = useState<{ active: Screen; prev: Screen | null }>({ active, prev: null });
  if (state.active !== active) setState({ active, prev: state.active });

  return (
    // Its own stacking context, so the layers' z-index never covers controls laid over the phone.
    <div className="relative isolate">
      {screens.map((s, i) => {
        if (i > 0 && !loadAll && s.value !== active) return null;
        const layer = s.value === active ? "active" : s.value === state.prev ? "prev" : "idle";
        return (
          <div
            key={s.value}
            className={cn("screen-layer bg-surface", i === 0 ? "relative" : "absolute inset-0")}
            data-layer={layer}
            aria-hidden={layer !== "active"}
          >
            <ScreenPicture screen={s.value} alt={s.alt} priority={priority && i === 0} sizes={sizes} />
          </div>
        );
      })}
    </div>
  );
}
