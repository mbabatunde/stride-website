import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/config";
import { cn } from "@/lib/utils";
import { GlidePill, useGlideRect } from "@/hooks/use-glide";

const links = [
  { href: "#features", label: "Features" },
  { href: "#tour", label: "Tour" },
  { href: "#badges", label: "Badges" },
  { href: "#faq", label: "FAQ" },
];

/** Off the home page, section links point back to it. */
export function Header({ onHome = true }: { onHome?: boolean }) {
  const base = onHome ? "" : "/";
  const [scrolled, setScrolled] = useState(false);
  const nav = useRef<HTMLUListElement>(null);
  // The pill stays where it last was while hidden, so it glides in from there next time.
  const [hovered, setHovered] = useState<string | null>(null);
  const [lastHovered, setLastHovered] = useState<string | null>(null);
  const rect = useGlideRect(nav, hovered ?? lastHovered);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40">
      {/* The frosted bar is always there and only fades in, so the blur itself is never animated. */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 bg-background/80 opacity-0 shadow-[0_1px_0_var(--border)] backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-300",
          scrolled && "opacity-100",
        )}
      />
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href={onHome ? "#top" : "/"}
          className="-mx-2 rounded-xl px-2 py-1"
          aria-label={onHome ? "Striding, back to top" : "Striding home"}
        >
          <Wordmark eager />
        </a>
        <nav aria-label="Main" className="relative hidden md:block">
          {/* Positions are measured relative to this nav, the links' offset parent. */}
          <GlidePill rect={rect} visible={hovered !== null} className="bg-surface-raised" />
          <ul ref={nav} className="flex items-center gap-1" onPointerLeave={() => setHovered(null)}>
            {links.map((link) => (
              <li key={link.href} data-glide={link.href}>
                <a
                  href={base + link.href}
                  onPointerEnter={() => {
                    setHovered(link.href);
                    setLastHovered(link.href);
                  }}
                  className="relative inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Button asChild size="sm">
          <a href={site.appStoreUrl}>
            Get the app
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
