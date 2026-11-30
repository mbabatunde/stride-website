import { site } from "@/config";
import { cn } from "@/lib/utils";

/**
 * Apple's official "Download on the App Store" badge, used exactly as provided
 * (https://developer.apple.com/app-store/marketing/guidelines/):
 * - the preferred black artwork, unmodified, never animated or angled;
 * - at least 40px tall on screen;
 * - clear space of one quarter of the badge height on every side (the padding here).
 */
export function AppStoreBadge({ height = 54, className }: { height?: number; className?: string }) {
  const width = Math.round((height * 119.66407) / 40);
  return (
    <a
      href={site.appStoreUrl}
      className={cn("inline-block shrink-0 rounded-[12px]", className)}
      style={{ padding: height / 4, margin: -height / 4 }}
    >
      <img
        src="/images/app-store-badge.svg"
        width={width}
        height={height}
        alt={`Download ${site.appName} on the App Store`}
        decoding="async"
        className="block max-w-none"
      />
    </a>
  );
}
