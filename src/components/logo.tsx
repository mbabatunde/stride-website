import { cn } from "@/lib/utils";

/**
 * Striding's app icon (the walker on blue). Follows the site's light/dark switch, like the app's own
 * dark-mode icon: both versions are in the HTML and CSS shows the one for the current theme.
 */
export function AppIcon({
  size,
  className,
  alt = "",
  eager = false,
}: {
  size: number;
  className?: string;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <>
      {(["light", "dark"] as const).map((mode) => {
        const base = `/images/app-icon${mode === "dark" ? "-dark" : ""}`;
        const set = (ext: string) => `${base}-128.${ext} 128w, ${base}-256.${ext} 256w`;
        return (
          <picture key={mode} className={`theme-${mode} contents`}>
            <source type="image/avif" srcSet={set("avif")} sizes={`${size}px`} />
            <img
              src={`${base}-256.webp`}
              srcSet={set("webp")}
              sizes={`${size}px`}
              width={size}
              height={size}
              alt={alt}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              // iOS icon corner radius is about 22.4% of the icon's width.
              className={cn("block shrink-0 rounded-[22.4%]", className)}
              style={{ width: size, height: size }}
            />
          </picture>
        );
      })}
    </>
  );
}

export function Wordmark({ className, eager = false }: { className?: string; eager?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <AppIcon size={30} eager={eager} className="shadow-sm" />
      <span className="text-xl font-semibold tracking-tight text-foreground">striding</span>
    </span>
  );
}
