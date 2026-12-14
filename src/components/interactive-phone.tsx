import { useEffect, useRef, useState } from "react";
import { Footprints, MousePointerClick, Square } from "lucide-react";
import { phoneFrame, ScreenStack, type Screen } from "@/components/phone-screen";
import { cn } from "@/lib/utils";

const tabs: { value: Screen; label: string; alt: string }[] = [
  {
    value: "today",
    label: "Today",
    alt: "Striding's Today screen: 3.13 miles walked, goal reached, a 23-day streak, and 6,700 steps.",
  },
  { value: "activity", label: "Progress", alt: "Progress screen: 6.9 miles this week shown as daily bars, with recent walks." },
  { value: "routes", label: "Routes", alt: "Routes screen: a map with nearby trails, length filters, and a list of parks." },
  { value: "profile", label: "Profile", alt: "Profile screen: 717 lifetime miles, 218 walks, and a grid of badges." },
];

/**
 * The hero screenshot, made tappable: the app's own tab bar switches screens (with a crossfade),
 * and Start walk opens a live walk card. Hit areas sit exactly over the tab bar in the screenshots.
 */
export function InteractivePhone({ onWalkingChange }: { onWalkingChange?: (walking: boolean) => void }) {
  const [active, setActive] = useState<Screen>("today");
  // Other screens are only fetched once the visitor shows interest in the phone.
  const [warm, setWarm] = useState(false);
  const [walking, setWalking] = useState(false);
  const [touched, setTouched] = useState(false);
  // "End walk" disappears with the walk card, so focus moves back to the Start button.
  const startButton = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!walking && refocus.current) {
      refocus.current = false;
      startButton.current?.focus();
    }
  }, [walking]);

  // Also fetch the other screens once the page has loaded and the browser is idle, so the first
  // tap switches at once. This never competes with the first paint.
  useEffect(() => {
    let idle = 0;
    const warmUp = () => {
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(() => setWarm(true), { timeout: 4000 })
          : window.setTimeout(() => setWarm(true), 2000);
    };
    if (document.readyState === "complete") warmUp();
    else window.addEventListener("load", warmUp, { once: true });
    return () => {
      window.removeEventListener("load", warmUp);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  const startWalk = () => {
    setWalking(true);
    onWalkingChange?.(true);
  };
  const endWalk = () => {
    refocus.current = true;
    setWalking(false);
    onWalkingChange?.(false);
  };

  return (
    <div onPointerEnter={() => setWarm(true)} onFocus={() => setWarm(true)}>
      <div className={phoneFrame}>
        <ScreenStack screens={tabs} active={active} priority loadAll={warm} />

        {/* "Start walk" on Today, and the floating "Start" button on every screen. */}
        {active === "today" && !walking && (
          <button
            type="button"
            onClick={startWalk}
            aria-label="Start walk"
            className="phone-hit absolute top-[49.2%] left-[3.7%] h-[8.6%] w-[92.6%] rounded-full"
          />
        )}
        {!walking && (
          <button
            ref={startButton}
            type="button"
            onClick={startWalk}
            aria-label="Start a walk"
            className="phone-hit absolute top-[85.6%] left-[73.4%] h-[4.4%] w-[20.6%] rounded-full"
          />
        )}

        {walking && <WalkCard onEnd={endWalk} />}

        <div role="group" aria-label="App tabs" className="absolute top-[91.4%] left-[5.6%] grid h-[7.1%] w-[89%] grid-cols-4 gap-[2%]">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-label={`${tab.label} tab`}
              aria-pressed={active === tab.value}
              onClick={() => {
                setWarm(true);
                setTouched(true);
                setActive(tab.value);
              }}
              className="phone-hit rounded-full"
            />
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {touched ? `Showing the ${tabs.find((t) => t.value === active)!.label} screen` : ""}
      </p>
      <p className="mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <MousePointerClick className="size-4 text-accent" aria-hidden="true" />
        Try it: tap the tabs, or start a walk
      </p>
    </div>
  );
}

/** A live walk in progress, drawn over the screenshot in the app's own card style. */
function WalkCard({ onEnd }: { onEnd: () => void }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const steps = Math.round(seconds * 1.9); // about 115 steps a minute
  const miles = (steps * 0.00045).toFixed(2);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="walk-card absolute inset-x-[4%] bottom-[9.5%] rounded-[1.4rem] bg-surface p-4 shadow-[0_20px_40px_-12px_rgb(18_19_23/0.35)] ring-1 ring-border">
      <p className="flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wide text-accent uppercase">
        <span className="relative flex size-2" aria-hidden="true">
          <span className="absolute inline-flex size-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
        Walking
      </p>
      <p className="tabular mt-1 text-4xl font-semibold tracking-tight" aria-label={`${time} elapsed`}>
        {time}
      </p>
      <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Steps</dt>
          <dd className="tabular flex items-center gap-1 font-semibold">
            <Footprints className="size-3.5 text-accent" aria-hidden="true" />
            {steps}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Distance</dt>
          <dd className="tabular font-semibold">{miles} mi</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={onEnd}
        autoFocus
        className={cn(
          "gloss mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent-fill text-sm font-semibold text-on-accent",
          "transition-transform active:scale-[0.97]",
        )}
      >
        <Square className="size-3.5 fill-current" aria-hidden="true" />
        End walk
      </button>
    </div>
  );
}
