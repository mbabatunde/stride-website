import { useRef, useState, type PointerEvent } from "react";
import { Check } from "lucide-react";
import { phoneFrame, ScreenStack, type Screen } from "@/components/phone-screen";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GlidePill, useGlideRect } from "@/hooks/use-glide";
import { cn } from "@/lib/utils";

const screens: { value: Screen; tab: string; title: string; body: string; points: string[]; alt: string }[] = [
  {
    value: "today",
    tab: "Today",
    title: "Your day at a glance",
    body: "Miles walked, your goal, your streak, and steps, with one big button to start walking.",
    points: ["Goal path that fills as you walk", "Streak and step count side by side", "Your last walk and what's planned next"],
    alt: "Today screen: 3.13 miles with goal reached, a 23-day streak, 6,700 steps, and a Start walk button.",
  },
  {
    value: "activity",
    tab: "Progress",
    title: "See how far you've come",
    body: "Flip between day, week, month, and year to see your totals and how they compare with the last period.",
    points: ["Weekly bars and trends", "Cadence and pace for every walk", "Every walk, with splits and route map"],
    alt: "Progress screen: 6.9 miles this week shown as daily bars, with recent walks listed below.",
  },
  {
    value: "routes",
    tab: "Routes",
    title: "Somewhere new to walk",
    body: "Striding searches for trails, parks, and preserves around you and sorts them by distance.",
    points: ["Map of nearby routes", "Filter by length, from 5 to 100 miles", "Walking directions to the start"],
    alt: "Routes screen: a map with nearby trails, length filters, and a list of parks and trailheads.",
  },
  {
    value: "profile",
    tab: "Profile",
    title: "Badges you earn on foot",
    body: "Join challenges, watch your progress fill in from walks you've already recorded, and collect a badge for each one.",
    points: ["Lifetime miles, walks, and badges", "Eight challenges to join", "Share a badge when you earn it"],
    alt: "Profile screen: 717 lifetime miles, 218 walks, and a grid of badges, three of them earned.",
  },
];

export function Tour() {
  const [value, setValue] = useState<Screen>("today");
  const [hovered, setHovered] = useState<Screen | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const activeRect = useGlideRect(list, value);
  const hoverRect = useGlideRect(list, hovered ?? value);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  // On touch screens, swipe the phone sideways to move between tabs.
  const step = (dir: 1 | -1) => {
    const i = screens.findIndex((x) => x.value === value);
    const next = screens[i + dir];
    if (next) setValue(next.value);
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y) * 1.5) step(dx < 0 ? 1 : -1);
  };

  return (
    <section id="tour" aria-labelledby="tour-title" className="bg-surface py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Take the tour</p>
          <h2 id="tour-title" className="mt-3 text-display">
            Four tabs. Everything in reach.
          </h2>
        </div>

        <Tabs
          value={value}
          onValueChange={(next) => setValue(next as Screen)}
          className="mt-8 md:mt-10"
          data-reveal
        >
          <div className="flex justify-center">
            <TabsList
              ref={list}
              aria-label="App screens"
              // One row on every phone: four equal columns below 640px, a pill-shaped row above.
              className="relative grid w-full max-w-sm grid-cols-4 sm:inline-flex sm:w-auto sm:max-w-none"
              onPointerLeave={() => setHovered(null)}
            >
              <GlidePill rect={hoverRect} visible={hovered !== null && hovered !== value} className="bg-surface/60" />
              <GlidePill rect={activeRect} className="gloss-soft bg-surface shadow-sm ring-1 ring-border" />
              {screens.map((s) => (
                <TabsTrigger
                  key={s.value}
                  value={s.value}
                  data-glide={s.value}
                  onPointerEnter={() => setHovered(s.value)}
                  // Until the pill is measured (prerendered HTML), the active tab draws its own background.
                  className={cn("relative px-2 sm:px-5", activeRect && "data-[state=active]:bg-transparent data-[state=active]:shadow-none")}
                >
                  {s.tab}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="mt-8 grid items-start gap-10 md:mt-10 md:grid-cols-2">
            {/* One phone for every tab, on a plain panel: only what's on its screen changes. */}
            <div className="app-panel px-6 py-10 [--panel:var(--background)] sm:py-14 md:order-2">
              <div
                className="mx-auto w-[240px] touch-pan-y select-none sm:w-[280px]"
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => (swipe.current = null)}
              >
                <div className={phoneFrame}>
                  <ScreenStack screens={screens} active={value} sizes="280px" />
                </div>
              </div>
            </div>

            {/* All four descriptions share one grid cell and crossfade, so the layout never jumps. */}
            {/* Aligned near the top of the phone panel, so the text reads straight on from the tabs. */}
            <div className="grid md:order-1 md:pt-14 md:pl-6">
              {screens.map((s) => (
                <TabsContent
                  key={s.value}
                  value={s.value}
                  forceMount
                  className="tour-copy [grid-area:1/1]"
                >
                  <h3 className="text-title">{s.title}</h3>
                  <p className="mt-4 max-w-md text-lead text-muted-foreground">{s.body}</p>
                  <ul className="mt-8 space-y-4">
                    {s.points.map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <span className="gloss mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent" aria-hidden="true">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </TabsContent>
              ))}
            </div>
          </div>
        </Tabs>
      </div>
    </section>
  );
}
