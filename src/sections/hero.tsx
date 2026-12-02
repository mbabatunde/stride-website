import { useState } from "react";
import { ArrowDown, Pause, Play } from "lucide-react";
import { AppStoreBadge } from "@/components/app-store-badge";
import { Footsteps } from "@/components/footsteps";
import { InteractivePhone } from "@/components/interactive-phone";
import { Sticker } from "@/components/sticker";

export function Hero() {
  const [paused, setPaused] = useState(false);
  const [walking, setWalking] = useState(false);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="dot-grid absolute inset-0 -z-20 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pt-16 pb-24 sm:px-8 md:pt-24 md:pb-32 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-8 lg:pt-28">
        {/* On wide screens, the copy sits level with the top third of the phone rather than its middle. */}
        <div className="max-w-2xl lg:pt-16">
          <h1 id="hero-title" className="text-hero font-semibold">
            Walk every <span className="text-accent">day.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lead text-muted-foreground">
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

        <div className="relative mx-auto w-[280px] lg:w-[320px]" data-walking={walking || undefined}>
          <Footsteps paused={paused} />
          <InteractivePhone onWalkingChange={setWalking} />
          {/* WCAG 2.2.2: motion that loops for more than five seconds needs a way to stop it. Sits centred under the phone. */}
          <div className="mt-4 flex justify-center motion-reduce:hidden">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              className="gloss-soft inline-flex min-h-11 items-center gap-2 rounded-full bg-surface/80 px-4 text-sm font-medium text-muted-foreground shadow-sm ring-1 ring-border backdrop-blur transition-colors hover:text-foreground"
            >
              {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
              {paused ? "Play footsteps" : "Pause footsteps"}
            </button>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -top-8 -left-24 hidden -rotate-12 animate-float sm:block">
            <Sticker name="fun-letsgo" size={150} />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-28 bottom-28 hidden rotate-12 animate-float [animation-delay:-2s] sm:block">
            <Sticker name="weekStreak" size={130} />
          </div>
        </div>
      </div>

    </section>
  );
}
