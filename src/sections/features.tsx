import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Bell, Check, Flame, Footprints, Lock, MapPin, Palette, Plus, Route, Timer, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeSwitch } from "@/components/theme-toggle";
import { AppIcon } from "@/components/logo";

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
      className={cn("gloss-card group relative flex flex-col overflow-hidden rounded-card bg-surface p-7 ring-1 ring-border sm:p-8", className)}
    >
      <div className="gloss mb-5 grid size-10 place-items-center rounded-tile bg-accent-fill text-on-accent" aria-hidden="true">
        {icon}
      </div>
      <h3 className="text-title">{title}</h3>
      <div className="mt-3 text-muted-foreground">{children}</div>
      {visual && <div className="mt-8 flex flex-1 items-end">{visual}</div>}
    </article>
  );
}

/** A slider styled to match the site; the native input keeps keyboard and screen reader support. */
function Slider(props: { id: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void; valueText: string }) {
  const { onChange, valueText, ...rest } = props;
  const pct = ((props.value - props.min) / (props.max - props.min)) * 100;
  return (
    <input
      type="range"
      {...rest}
      aria-valuetext={valueText}
      onChange={(e) => onChange(Number(e.target.value))}
      className="range w-full"
      style={{ "--fill": `${pct}%` } as CSSProperties}
    />
  );
}

/* ---------- Streak: tap to log today's walk ---------- */

const streak = [
  0.4, 1, 0.8, 1, 0.6, 1, 1,
  1, 0.9, 1, 0.5, 1, 1, 0.7,
  1, 1, 0.8, 1, 1, 0.6, 1,
  0.9, 1, 1, 0.7, 1, 1, 1,
  1, 0.8, 1, 1, 1,
];

function StreakDots() {
  const [logged, setLogged] = useState(false);
  const days = logged ? [...streak, 1] : streak;
  return (
    <div className="w-full">
      <div className="grid max-w-[17rem] grid-cols-7 gap-2" role="img" aria-label={`A grid of ${days.length} dots, one per day walked, all filled in.`}>
        {days.map((amount, i) => (
          <span key={i} className="grid aspect-square place-items-center">
            <span
              className={cn("dot-step block rounded-full bg-accent", i === streak.length && "streak-new")}
              style={{ "--i": i * 0.6, width: `${40 + amount * 60}%`, height: `${40 + amount * 60}%` } as CSSProperties}
            />
          </span>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-base font-semibold text-foreground" aria-live="polite">
          <Flame className={cn("size-5 text-accent", logged && "motion-safe:animate-bounce")} aria-hidden="true" />
          <span className="tabular">{days.length} days</span> and counting
        </p>
        <button
          type="button"
          onClick={() => setLogged((l) => !l)}
          aria-pressed={logged}
          className={cn(
            "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-[background-color,color,scale] active:scale-95",
            logged ? "bg-surface-raised text-foreground" : "gloss bg-accent-fill text-on-accent shadow-sm hover:bg-accent-fill/90",
          )}
        >
          {logged ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          {logged ? "Walked today" : "Log today's walk"}
        </button>
      </div>
    </div>
  );
}

/* ---------- Cadence: drag to find your zone ---------- */

const zones = [
  { label: "Stroll", range: "under 100", min: 0, width: "34%" },
  { label: "Moderate", range: "100+", min: 100, width: "56%" },
  { label: "Brisk", range: "120+", min: 120, width: "78%" },
  { label: "Power", range: "130+", min: 130, width: "100%" },
];

function CadenceZones() {
  const id = useId();
  const [cadence, setCadence] = useState(112);
  const current = [...zones].reverse().find((z) => cadence >= z.min)!;
  return (
    <div className="w-full">
      <ul className="space-y-3">
        {zones.map((zone, i) => {
          const on = zone === current;
          return (
            <li key={zone.label}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className={cn("font-semibold transition-colors", on ? "text-accent" : "text-foreground")}>{zone.label}</span>
                <span className="tabular text-muted-foreground">{zone.range} spm</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-surface-raised">
                <div
                  className={cn(
                    "h-full origin-left rounded-full transition-[transform,opacity] delay-[var(--d)] duration-700 ease-[var(--ease-out-quint)] [[data-reveal]:not([data-visible])_&]:scale-x-0",
                    "bg-accent",
                    on ? "opacity-100" : "opacity-30",
                  )}
                  style={{ width: zone.width, "--d": `${200 + i * 120}ms` } as CSSProperties}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <label htmlFor={id} className="mt-6 flex items-baseline justify-between text-sm font-semibold text-foreground">
        Your cadence
        <span className="tabular text-accent">
          {cadence} spm · {current.label}
        </span>
      </label>
      <Slider id={id} min={80} max={140} step={1} value={cadence} onChange={setCadence} valueText={`${cadence} steps a minute, ${current.label}`} />
    </div>
  );
}

/* ---------- Routes: working length filter ---------- */

const filters = [
  { label: "All", min: 0, max: Infinity },
  { label: "5–10 mi", min: 5, max: 10 },
  { label: "10–25 mi", min: 10, max: 25 },
  { label: "25–50 mi", min: 25, max: 50 },
];
// Example results, to show how the filter works.
const sampleRoutes = [
  { name: "River Loop", kind: "Greenway", miles: 6.4 },
  { name: "Lakeshore Path", kind: "Park", miles: 8.1 },
  { name: "Ridge Trail", kind: "Trail", miles: 12.8 },
  { name: "Canal Towpath", kind: "Greenway", miles: 31.5 },
];

function RouteFilter() {
  const [filter, setFilter] = useState(filters[0]);
  const shown = sampleRoutes.filter((r) => r.miles >= filter.min && r.miles < filter.max);
  return (
    <div className="w-full">
      {/* Always one row: a four-column grid while cards are narrow, free-flowing chips on wide screens. */}
      <div className="grid grid-cols-[auto_1fr_1fr_1fr] gap-1.5 lg:flex lg:flex-wrap lg:gap-2" role="group" aria-label="Filter routes by length">
        {filters.map((f) => (
          <button
            key={f.label}
            type="button"
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
            className={cn(
              "min-h-11 rounded-full px-2.5 text-[0.8125rem] font-semibold whitespace-nowrap transition-[background-color,color,scale] active:scale-95 lg:px-4 lg:text-sm",
              f === filter ? "gloss bg-accent-fill text-on-accent" : "bg-surface-raised text-foreground hover:bg-border",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ul className="mt-4 divide-y rounded-2xl bg-background px-4" aria-live="polite" aria-label="Example routes">
        {shown.map((r) => (
          <li key={r.name} className="route-row flex items-center gap-3 py-3 text-sm">
            <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
            <span className="min-w-0 truncate font-semibold text-foreground">{r.name}</span>
            <span className="hidden text-muted-foreground sm:inline">{r.kind}</span>
            <span className="tabular ml-auto shrink-0 font-semibold whitespace-nowrap text-foreground">{r.miles} mi</span>
          </li>
        ))}
        {shown.length === 0 && <li className="py-3 text-sm text-muted-foreground">No example routes in this range.</li>}
      </ul>
    </div>
  );
}

/* ---------- Reminder: the notification's buttons work ---------- */

function ReminderPreview() {
  const [state, setState] = useState<"idle" | "started" | "snoozed">("idle");
  return (
    <div className="w-full rounded-2xl bg-surface-raised p-4 shadow-sm transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-rotate-1 group-hover:scale-[1.02]">
      <div className="flex items-center gap-3">
        <AppIcon size={36} />
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="text-sm font-semibold text-foreground">
            {state === "idle" ? "Walk in 10 minutes" : state === "started" ? "Walk started" : "Snoozed"}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {state === "idle" ? "Morning walk is coming up. Lace up!" : state === "started" ? "Recording. Enjoy the walk!" : "We'll remind you in 15 minutes."}
          </p>
        </div>
      </div>
      {state === "idle" ? (
        <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm font-semibold">
          <button type="button" onClick={() => setState("started")} className="gloss-soft min-h-11 rounded-xl bg-surface text-foreground transition-colors hover:bg-accent-fill hover:text-on-accent active:scale-95">
            Start walk
          </button>
          <button type="button" onClick={() => setState("snoozed")} className="gloss-soft min-h-11 rounded-xl bg-surface text-muted-foreground transition-colors hover:text-foreground active:scale-95">
            Remind me in 15
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setState("idle")} className="gloss-soft mt-3 min-h-11 w-full rounded-xl bg-surface text-sm font-semibold text-accent active:scale-95">
          Show the reminder again
        </button>
      )}
    </div>
  );
}

/* ---------- Goal: drag to set it, watch the path fill ---------- */

const WALKED = 3.13;

function GoalPath() {
  const id = useId();
  const [goal, setGoal] = useState(4);
  const pct = Math.min(1, WALKED / goal);
  return (
    <div className="w-full">
      <svg viewBox="0 0 300 70" className="w-full overflow-visible" aria-hidden="true">
        <path d="M8 40 C 60 10, 100 10, 150 38 S 240 66, 292 30" fill="none" stroke="var(--surface-raised)" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M8 40 C 60 10, 100 10, 150 38 S 240 66, 292 30"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - pct * 100}
          className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500 motion-safe:ease-[var(--ease-out-quint)]"
        />
      </svg>
      <p className="mt-3 text-sm font-semibold text-foreground" aria-live="polite">
        <span className="tabular">{WALKED}</span> of <span className="tabular">{goal}</span> mi ·{" "}
        <span className={cn("tabular", pct >= 1 && "text-accent")}>{pct >= 1 ? "Goal reached" : `${Math.round(pct * 100)}%`}</span>
      </p>
      <label htmlFor={id} className="sr-only">
        Daily goal in miles
      </label>
      <Slider id={id} min={0.5} max={10} step={0.5} value={goal} onChange={setGoal} valueText={`${goal} miles a day`} />
    </div>
  );
}

/* ---------- Privacy: the facts, as a short list ---------- */

const privacy = [
  { label: "Walk history", value: "On your iPhone" },
  { label: "Account", value: "None needed" },
  { label: "Route search", value: "Apple Maps" },
];

function PrivacyFacts() {
  return (
    <dl className="w-full divide-y rounded-2xl bg-background px-4 text-sm">
      {privacy.map(({ label, value }) => (
        <div key={label} className="flex items-center justify-between gap-3 py-3">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="flex items-center gap-1.5 font-semibold text-foreground">
            <Check className="size-4 text-accent" aria-hidden="true" />
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Quick actions: press and hold the icon ---------- */

const actions = [
  { label: "Start a walk", href: "#top", icon: Footprints },
  { label: "See your badges", href: "#badges", icon: Flame },
  { label: "Find a route", href: "#tour", icon: Route },
];

function QuickActions() {
  const [open, setOpen] = useState(false);
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false);
  const menuId = useId();
  useEffect(() => () => clearTimeout(hold.current), []);

  return (
    // A small Home Screen: it fills the card, so the menu has room to open above the icon.
    <div className="dot-grid relative flex min-h-44 w-full items-end gap-4 self-stretch rounded-2xl bg-background p-4">
      <span
        aria-hidden="true"
        className={cn("absolute bottom-9 left-24 text-sm text-muted-foreground transition-opacity", open && "opacity-0")}
      >
        Press and hold the icon
      </span>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Stride app icon. Press and hold, or click, for quick actions."
        onPointerDown={() => {
          held.current = false;
          hold.current = setTimeout(() => {
            held.current = true;
            setOpen(true);
          }, 350);
        }}
        onPointerUp={() => clearTimeout(hold.current)}
        onPointerLeave={() => clearTimeout(hold.current)}
        onClick={() => !held.current && setOpen((o) => !o)}
        onContextMenu={(e) => e.preventDefault()}
        className={cn(
          "shrink-0 rounded-[22.4%] transition-transform duration-300 ease-[var(--ease-spring)] select-none active:scale-90",
          open && "scale-105",
        )}
      >
        <AppIcon size={64} className="shadow-md" />
      </button>
      <ul
        id={menuId}
        className={cn(
          "min-w-0 flex-1 origin-bottom-left rounded-2xl bg-surface-raised p-1.5 shadow-lg transition-[opacity,scale,visibility] duration-300 ease-[var(--ease-spring)]",
          open ? "visible scale-100 opacity-100" : "invisible scale-75 opacity-0",
        )}
      >
        {actions.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <a href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-sm font-semibold text-foreground hover:bg-surface">
              {label}
              <Icon className="size-4 text-accent" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>

    </div>
  );
}

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-32">
      <div data-reveal className="max-w-3xl">
        <p className="eyebrow">Everything a daily walker needs</p>
        <h2 id="features-title" className="mt-3 text-display">
          Small steps, every day, add up to something big.
        </h2>
        <p className="mt-5 text-lead text-muted-foreground">Go ahead and try them: every card below works.</p>
      </div>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-6">
        <Card className="md:col-span-3" icon={<Flame className="size-5" />} title="A streak worth protecting" visual={<StreakDots />}>
          Any recorded walk keeps your streak alive. Turn on the streak saver and Stride sends one evening nudge, only on
          days you haven't walked yet.
        </Card>
        <Card className="md:col-span-3" delay={80} icon={<Footprints className="size-5" />} title="Every walk, mapped" visual={<CadenceZones />}>
          Stride maps your route and records distance, moving time, splits, and cadence, so you can see when you're
          strolling and when you're powering along.
        </Card>
        <Card className="md:col-span-3" icon={<Route className="size-5" />} title="Routes near you" visual={<RouteFilter />}>
          Find trails, parks, and greenways nearby, filter them by length, and get walking directions to the start.
        </Card>
        <Card className="md:col-span-3" delay={80} icon={<Zap className="size-5" />} title="Start in one press" visual={<QuickActions />}>
          Press and hold the Stride icon on your Home Screen to start a walk, see your badges, or find a route.
        </Card>
        <Card className="md:col-span-3 xl:col-span-2" icon={<Bell className="size-5" />} title="Plan your walks" visual={<ReminderPreview />}>
          Schedule a walk and get a reminder with a Start walk button right in the notification.
        </Card>
        <Card className="md:col-span-3 xl:col-span-2" delay={80} icon={<Timer className="size-5" />} title="A goal that fits you" visual={<GoalPath />}>
          Set a daily goal anywhere from half a mile to ten miles. The path on your Today screen fills in as you walk
          toward it.
        </Card>
        <Card className="md:col-span-6 xl:col-span-2" delay={160} icon={<Lock className="size-5" />} title="Private by design" visual={<PrivacyFacts />}>
          Your walks are stored on your iPhone. There's no account to create and no sign-up to get started.
        </Card>
        <article
          data-reveal
          className="gloss-card grid items-center gap-8 rounded-card bg-surface p-7 ring-1 ring-border sm:p-8 md:col-span-6 md:grid-cols-[1fr_auto]"
        >
          <div>
            <div className="gloss mb-5 grid size-10 place-items-center rounded-tile bg-accent-fill text-on-accent" aria-hidden="true">
              <Palette className="size-5" />
            </div>
            <h3 className="text-title">Make it yours</h3>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Light or dark, and three app icons to choose from. Text scales with your iPhone's Dynamic Type setting, and
              animations respect Reduce Motion. Try it here: this page and every screen on it switch too.
            </p>
          </div>
          <ThemeSwitch />
        </article>
      </div>
    </section>
  );
}
