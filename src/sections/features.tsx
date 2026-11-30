import type { CSSProperties, ReactNode } from "react";
import { Bell, Flame, Footprints, Lock, Palette, Route, Timer, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

function Card({
  icon,
  title,
  children,
  visual,
  className,
  delay = 0,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  visual?: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <article
      data-reveal
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card bg-surface p-7 ring-1 ring-border transition-transform duration-500 ease-[var(--ease-out-quint)] hover:-translate-y-1 sm:p-8",
        className,
      )}
    >
      <div className="mb-5 grid size-11 place-items-center rounded-2xl bg-accent-fill text-on-accent" aria-hidden="true">
        {icon}
      </div>
      <h3 className="text-title">{title}</h3>
      <div className="mt-3 text-muted-foreground">{children}</div>
      {visual && <div className="mt-8 flex flex-1 items-end">{visual}</div>}
    </article>
  );
}

/** Five weeks of walks: bigger dots mean more of the daily goal, like the app's streak view. */
const streak = [
  0.4, 1, 0.8, 1, 0.6, 1, 1,
  1, 0.9, 1, 0.5, 1, 1, 0.7,
  1, 1, 0.8, 1, 1, 0.6, 1,
  0.9, 1, 1, 0.7, 1, 1, 1,
  1, 0.8, 1, 1, 1,
];

function StreakDots() {
  return (
    <div className="w-full">
      <div className="grid max-w-[17rem] grid-cols-7 gap-2" role="img" aria-label="A grid of 33 dots, one per day walked, all filled in.">
        {streak.map((amount, i) => (
          <span key={i} className="grid aspect-square place-items-center">
            <span
              className="dot-step block rounded-full bg-accent"
              style={{ "--i": i * 0.6, width: `${40 + amount * 60}%`, height: `${40 + amount * 60}%` } as CSSProperties}
            />
          </span>
        ))}
      </div>
      <p className="mt-5 flex items-center gap-2 font-display text-lg font-semibold text-foreground">
        <Flame className="size-5 text-accent" aria-hidden="true" />
        <span className="tabular">33 days</span> and counting
      </p>
    </div>
  );
}

const zones = [
  { label: "Stroll", range: "under 100", width: "34%" },
  { label: "Moderate", range: "100+", width: "56%" },
  { label: "Brisk", range: "120+", width: "78%" },
  { label: "Power", range: "130+", width: "100%" },
];

function CadenceZones() {
  return (
    <ul className="w-full space-y-3">
      {zones.map((zone, i) => (
        <li key={zone.label}>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="font-semibold text-foreground">{zone.label}</span>
            <span className="tabular text-muted-foreground">{zone.range} spm</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-raised">
            <div
              className="h-full origin-left rounded-full bg-accent transition-transform delay-[var(--d)] duration-1000 ease-[var(--ease-out-quint)] [[data-reveal]:not([data-visible])_&]:scale-x-0"
              style={{ width: zone.width, "--d": `${200 + i * 120}ms` } as CSSProperties}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function RouteChips() {
  return (
    <div className="flex flex-wrap gap-2" aria-hidden="true">
      {["All", "5–10 mi", "10–25 mi", "25–50 mi"].map((chip, i) => (
        <span
          key={chip}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-semibold",
            i === 0 ? "bg-accent-fill text-on-accent" : "bg-surface-raised text-foreground",
          )}
        >
          {chip}
        </span>
      ))}
    </div>
  );
}

function ReminderPreview() {
  return (
    <div className="w-full rounded-2xl bg-surface-raised p-4 shadow-sm transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-rotate-1 group-hover:scale-[1.02]">
      <div className="flex items-center gap-3">
        <img src="/images/app-icon-128.webp" width={36} height={36} alt="" className="rounded-[9px]" loading="lazy" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Walk in 10 minutes</p>
          <p className="truncate text-sm text-muted-foreground">Morning walk is coming up. Lace up!</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm font-semibold">
        <span className="rounded-xl bg-surface py-2 text-foreground">Start walk</span>
        <span className="rounded-xl bg-surface py-2 text-muted-foreground">Remind me in 15</span>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-32">
      <div data-reveal className="max-w-3xl">
        <p className="font-semibold text-accent">Everything a daily walker needs</p>
        <h2 id="features-title" className="mt-3 text-display">
          Small steps, every day, add up to something big.
        </h2>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-6">
        <Card
          className="md:col-span-3 md:row-span-2"
          icon={<Flame className="size-5" />}
          title="A streak worth protecting"
          visual={<StreakDots />}
        >
          Any recorded walk keeps your streak alive. Turn on the streak saver and Stride sends one evening nudge, only on
          days you haven't walked yet.
        </Card>
        <Card
          className="md:col-span-3"
          delay={80}
          icon={<Footprints className="size-5" />}
          title="Every walk, mapped"
          visual={<CadenceZones />}
        >
          Stride maps your route and records distance, moving time, splits, and cadence, so you can see when you're
          strolling and when you're powering along.
        </Card>
        <Card className="md:col-span-3" delay={160} icon={<Route className="size-5" />} title="Routes near you" visual={<RouteChips />}>
          Find trails, parks, and greenways nearby, filter them by length, and get walking directions to the start.
        </Card>
        <Card className="md:col-span-2" icon={<Bell className="size-5" />} title="Plan your walks" visual={<ReminderPreview />}>
          Schedule a walk and get a reminder with a Start walk button right in the notification.
        </Card>
        <Card className="md:col-span-2" delay={80} icon={<Timer className="size-5" />} title="A goal that fits you">
          Set a daily goal anywhere from half a mile to ten miles. The path on your Today screen fills in as you walk
          toward it.
        </Card>
        <Card className="md:col-span-2" delay={160} icon={<Lock className="size-5" />} title="Private by design">
          Your walks are stored on your iPhone. There's no account to create and no sign-up to get started.
        </Card>
        <Card className="md:col-span-3" icon={<Zap className="size-5" />} title="Start in one press">
          Press and hold the Stride icon on your Home Screen to start a walk, see your badges, or find a route.
        </Card>
        <Card className="md:col-span-3" delay={80} icon={<Palette className="size-5" />} title="Make it yours">
          Light or dark, and three app icons to choose from. Text scales with your iPhone's Dynamic Type setting, and
          animations respect Reduce Motion.
        </Card>
      </div>
    </section>
  );
}
