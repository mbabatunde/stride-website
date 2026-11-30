import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { AppStoreBadge } from "@/components/app-store-badge";
import { PhoneScreen } from "@/components/phone-screen";
import { Sticker } from "@/components/sticker";

const HeroScene = lazy(() => import("@/components/hero-scene"));

/**
 * Loads the 3D scene only where it adds something and costs little: larger screens,
 * no Reduce Motion, no Data Saver, and only once the page has finished loading.
 */
function useShouldRenderScene() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!wide || calm || saveData) return;

    let idle: number | undefined;
    const start = () => {
      // Safari has no requestIdleCallback, so fall back to a short timeout there.
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(() => setReady(true), { timeout: 2500 })
          : (setTimeout(() => setReady(true), 1200) as unknown as number);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (idle === undefined) return;
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, []);
  return ready;
}

export function Hero() {
  const showScene = useShouldRenderScene();

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Decorative background: dotted paper plus the 3D trail on larger screens. */}
      <div aria-hidden="true" className="dot-grid absolute inset-0 -z-20 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 hidden [mask-image:linear-gradient(to_right,transparent_38%,black_62%)] md:block lg:[mask-image:linear-gradient(to_right,transparent_48%,black_68%)]">
        {showScene && (
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>
        )}
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-10 pb-20 sm:px-8 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8 lg:pb-28">
        <div className="max-w-2xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-sm ring-1 ring-border">
            <span className="relative flex size-2.5" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
            </span>
            A walking app for iPhone
          </p>
          <h1 id="hero-title" className="text-hero font-extrabold">
            Walk every <span className="text-accent">day.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lead text-muted-foreground">
            Stride turns your daily walk into a streak worth keeping. Record every walk, find trails near you, and earn
            badges for the miles you put in.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-6">
            <AppStoreBadge height={54} />
            <a
              href="#tour"
              className="group inline-flex min-h-11 items-center gap-2 font-semibold text-foreground underline-offset-4 hover:underline"
            >
              Take the tour
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </a>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">Requires iOS 27.2 or later. Works on iPhone and iPad.</p>
        </div>

        <div className="relative mx-auto w-[280px] lg:w-[320px]">
          <PhoneScreen
            screen="today"
            priority
            alt="Stride's Today screen: 3.13 miles walked, goal reached, a 23-day streak, and 6,700 steps."
          />
          <div aria-hidden="true" className="absolute -top-8 -left-24 hidden -rotate-12 animate-float sm:block">
            <Sticker name="fun-letsgo" size={150} />
          </div>
          <div aria-hidden="true" className="absolute -right-28 bottom-20 hidden rotate-12 animate-float [animation-delay:-3s] sm:block">
            <Sticker name="weekStreak" size={130} />
          </div>
        </div>
      </div>
    </section>
  );
}
