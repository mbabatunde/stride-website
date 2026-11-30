import { cn } from "@/lib/utils";

/** A sticker or badge image from the app, served as AVIF/WebP. Decorative unless given alt text. */
export function Sticker({ name, alt = "", size = 160, className }: { name: string; alt?: string; size?: number; className?: string }) {
  const set = (ext: string) => `/images/stickers/${name}-160.${ext} 160w, /images/stickers/${name}-320.${ext} 320w`;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={`${size}px`} />
      <img
        src={`/images/stickers/${name}-320.webp`}
        srcSet={set("webp")}
        sizes={`${size}px`}
        width={size}
        height={size}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn("h-auto select-none", className)}
        style={{ width: size }}
        draggable={false}
      />
    </picture>
  );
}
