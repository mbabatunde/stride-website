import { cn } from "@/lib/utils";

export type Screen = "today" | "activity" | "routes" | "profile";

/**
 * A real screenshot of the app, shown as a rounded screen with no drawn device around it.
 * Light and dark versions switch with the visitor's system appearance, no JavaScript needed.
 * To present it inside Apple's official iPhone bezel, wrap this in the bezel artwork from
 * https://developer.apple.com/design/resources/#product-bezels (unmodified, per Apple's guidelines).
 */
export function PhoneScreen({
  screen,
  alt,
  priority = false,
  className,
  sizes = "(min-width: 1024px) 320px, 280px",
}: {
  screen: Screen;
  alt: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const set = (mode: "light" | "dark", ext: "avif" | "webp") =>
    `/images/screens/${screen}-${mode}-360.${ext} 360w, /images/screens/${screen}-${mode}-720.${ext} 720w`;
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[13.5%/6.2%] bg-surface shadow-[0_40px_80px_-30px_rgb(18_19_23/0.45),0_0_0_1px_var(--border)]",
        className,
      )}
    >
      <picture>
        <source media="(prefers-color-scheme: dark)" type="image/avif" srcSet={set("dark", "avif")} sizes={sizes} />
        <source media="(prefers-color-scheme: dark)" type="image/webp" srcSet={set("dark", "webp")} sizes={sizes} />
        <source type="image/avif" srcSet={set("light", "avif")} sizes={sizes} />
        <img
          src={`/images/screens/${screen}-light-720.webp`}
          srcSet={set("light", "webp")}
          sizes={sizes}
          width={1320}
          height={2868}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          className="block h-auto w-full"
        />
      </picture>
    </div>
  );
}
