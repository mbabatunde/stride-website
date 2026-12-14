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
      className={cn("gloss-card group relative flex flex-col overflow-hidden rounded-card bg-surface p-6 ring-1 ring-border sm:p-8", className)}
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

/** The daily goal used across these demos, in miles (the goal card starts here too). */
const DAILY_GOAL = 3;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Walk = { date: string; miles: number; minutes: number; steps: number };

/**
 * One walk per dot. Fixed dates (the streak ends Sunday, November 29; "today" is Monday, November 30,
 * as on the app screenshots), so the server and the browser render the same thing.
 */
function walkFor(i: number, amount: number): Walk {
  const day = new Date(Date.UTC(2026, 10, 29 - (streak.length - 1 - i)));
  const date = `${WEEKDAYS[day.getUTCDay()]}, ${MONTHS[day.getUTCMonth()]} ${day.getUTCDate()}`;
  const miles = amount < 1 ? Math.round(amount * DAILY_GOAL * 100) / 100 : DAILY_GOAL + ((i * 37) % 12) / 10;
  return { date, miles, minutes: Math.round(miles * 18.6), steps: Math.round((miles * 2140) / 10) * 10 };
}
const TODAY: Walk = { date: "Mon, Nov 30", miles: 3.13, minutes: 58, steps: 6700 };

const formatTime = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`);

function StreakDots() {
  const [logged, setLogged] = useState(false);
  // The dot whose walk is showing: on hover with a mouse, on tap with touch, on focus with the keyboard.
  const [active, setActive] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const pointer = useRef("");
  const tipId = useId();
  const days = logged ? [...streak, 1] : streak;
  const rows = Math.ceil(days.length / 7);
  const walkAt = (i: number) => (i === streak.length ? TODAY : walkFor(i, streak[i]));

  // Tapping anywhere else, or pressing Escape, closes it.
  useEffect(() => {
    if (active === null) return;
    const onDown = (e: PointerEvent) => !grid.current?.contains(e.target as Node) && setActive(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [active]);

  const walk = active === null ? null : walkAt(active);
  const pct = walk ? Math.round((walk.miles / DAILY_GOAL) * 100) : 0;
  const col = active === null ? 0 : active % 7;

  return (
    <div className="w-full">
      {/* The dots, centred in the card. */}
      <div>
      <div
        ref={grid}
        role="group"
        aria-label="Days walked. Hover over, tap, or focus a day to see that walk."
        className="relative mx-auto grid max-w-[19rem] grid-cols-7 gap-1"
        // Leaving the grid (dots and tooltip together) hides it, so the tooltip itself can be hovered.
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      >
        {days.map((amount, i) => {
          const w = walkAt(i);
          const isActive = i === active;
          return (
            <button
              key={i}
              type="button"
              aria-label={`${w.date}: ${w.miles} miles`}
              aria-describedby={isActive ? tipId : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              // Keyboard focus shows it; a tap or click also focuses, but those are handled by hover and click.
              onFocus={() => pointer.current === "" && setActive(i)}
              onPointerDown={(e) => (pointer.current = e.pointerType)}
              // Touch and pen: a tap shows the walk, and tapping the same dot again hides it.
              onClick={() => {
                const tapped = pointer.current !== "" && pointer.current !== "mouse";
                pointer.current = "";
                if (tapped) setActive(isActive ? null : i);
              }}
              className="group/dot grid aspect-square cursor-pointer place-items-center rounded-full"
            >
              <span
                className={cn(
                  "dot-step dot-sphere block aspect-square rounded-full transition-[scale,box-shadow] duration-200 group-hover/dot:scale-110",
                  isActive && "shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--accent)]",
                  i === streak.length && "streak-new",
                )}
                style={{ "--i": i * 0.6, width: `${40 + amount * 50}%`, height: `${40 + amount * 50}%` } as CSSProperties}
              />
            </button>
          );
        })}

        {/* The walk for the active day, just above its dot (kept inside the card at the edges). */}
        {walk && active !== null && (
          <div
            id={tipId}
            role="tooltip"
            className="streak-tip absolute z-10 w-56 rounded-2xl bg-surface p-3 text-sm shadow-lg ring-1 ring-border"
            style={{
              bottom: `calc(${((rows - Math.floor(active / 7)) / rows) * 100}% + 0.25rem)`,
              left: col <= 1 ? 0 : col >= 5 ? "auto" : `${((col + 0.5) / 7) * 100}%`,
              right: col >= 5 ? 0 : "auto",
              translate: col <= 1 || col >= 5 ? "0 0" : "-50% 0",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-foreground">{walk.date}</p>
              <p className={cn("flex items-center gap-1 text-xs font-semibold", pct >= 100 ? "text-accent" : "text-muted-foreground")}>
                {pct >= 100 && <Check className="size-3.5" aria-hidden="true" />}
                {pct >= 100 ? "Goal met" : `${pct}% of goal`}
              </p>
            </div>
            <dl className="mt-2 grid grid-cols-3 gap-1.5">
              {[
                ["Distance", `${walk.miles} mi`],
                ["Time", formatTime(walk.minutes)],
                ["Steps", walk.steps.toLocaleString("en-US")],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="tabular text-[0.8125rem] font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="flex items-center gap-2 text-base font-semibold text-foreground" aria-live="polite">
          <Flame className={cn("size-5 text-accent", logged && "motion-safe:animate-bounce")} aria-hidden="true" />
          <span>
            <span className="tabular">{days.length}</span> days and counting
          </span>
        </p>
        <button
          type="button"
          onClick={() => {
            setLogged((l) => !l);
            setActive(null);
          }}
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
  // Each choice swaps the buttons, so focus moves to whichever button takes the pressed one's place.
  const actions = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  const choose = (next: typeof state) => {
    changed.current = true;
    setState(next);
  };
  useEffect(() => {
    if (!changed.current) return;
    changed.current = false;
    actions.current?.querySelector("button")?.focus();
  }, [state]);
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
      <div ref={actions}>
        {state === "idle" ? (
          <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm font-semibold">
            <button type="button" onClick={() => choose("started")} className="gloss-soft min-h-11 rounded-xl bg-surface text-foreground transition-colors hover:bg-accent-fill hover:text-on-accent active:scale-95">
              Start walk
            </button>
            <button type="button" onClick={() => choose("snoozed")} className="gloss-soft min-h-11 rounded-xl bg-surface text-muted-foreground transition-colors hover:text-foreground active:scale-95">
              Remind me in 15
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => choose("idle")} className="gloss-soft mt-3 min-h-11 w-full rounded-xl bg-surface text-sm font-semibold text-accent active:scale-95">
            Show the reminder again
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Goal: drag to set it, watch the path fill ---------- */

function GoalPath() {
  const id = useId();
  // Miles walked today toward the fixed daily goal. It starts at the goal, so the path is full and
  // reads "Goal completed" as the card scrolls in; drag the slider to see it at any point of the walk.
  const [walked, setWalked] = useState(DAILY_GOAL);
  const done = walked >= DAILY_GOAL;
  // The curve and the slider share one scale (0 to the goal), so their fills always match.
  const filled = (walked / DAILY_GOAL) * 100;
  const curve = "M8 40 C 60 10, 100 10, 150 38 S 240 66, 292 30";
  // The end of the walk, placed along the curve once it can be measured (after the first render).
  const track = useRef<SVGPathElement>(null);
  const [marker, setMarker] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const path = track.current;
    if (!path) return;
    const point = path.getPointAtLength((path.getTotalLength() * filled) / 100);
    setMarker({ x: point.x, y: point.y });
  }, [filled]);

  return (
    <div className="w-full">
      <svg viewBox="0 0 300 70" className="w-full overflow-visible" aria-hidden="true">
        <path ref={track} d={curve} fill="none" stroke="var(--surface-raised)" strokeWidth="8" strokeLinecap="round" />
        <path
          d={curve}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - filled}
          // Draws itself once as the card scrolls in, then follows the slider exactly (see .goal-fill).
          className="goal-fill"
        />
        {marker && (
          <circle
            r="6"
            cx="0"
            cy="0"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="3"
            className="goal-marker"
            style={{ transform: `translate(${marker.x}px, ${marker.y}px)` }}
          />
        )}
      </svg>
      <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-foreground" aria-live="polite">
        <span>
          <span className="tabular">{walked.toFixed(1)}</span> of <span className="tabular">{DAILY_GOAL}</span> mi ·
        </span>
        {done ? (
          <span className="flex items-center gap-1 text-accent">
            <Check className="size-4" aria-hidden="true" />
            Goal completed
          </span>
        ) : (
          <span className="tabular">{Math.round(filled)}%</span>
        )}
      </p>
      <label htmlFor={id} className="sr-only">
        Miles walked today, toward a {DAILY_GOAL} mile goal
      </label>
      <div className="mt-2">
        <Slider id={id} min={0} max={DAILY_GOAL} step={0.1} value={walked} onChange={setWalked} valueText={`${walked.toFixed(1)} of ${DAILY_GOAL} miles`} />
      </div>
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
  const iconButton = useRef<HTMLButtonElement>(null);
  useEffect(() => () => clearTimeout(hold.current), []);
  // Escape closes the menu and puts focus back on the icon.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      iconButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    // A small Home Screen: it fills the card, so the menu has room to open above the icon.
    <div className="dot-grid relative flex min-h-44 w-full items-end gap-4 self-stretch rounded-2xl bg-background p-4">
      <span
        aria-hidden="true"
        className={cn("absolute bottom-9 left-24 text-sm text-muted-foreground transition-opacity", open && "opacity-0")}
      >
        Tap or press on the icon
      </span>
      <button
        ref={iconButton}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Striding app icon. Tap or press it for quick actions."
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
          Any recorded walk keeps your streak alive. Turn on the streak saver and Striding sends one evening nudge, only on
          days you haven't walked yet.
        </Card>
        <Card className="md:col-span-3" delay={80} icon={<Footprints className="size-5" />} title="Every walk, mapped" visual={<CadenceZones />}>
          Striding maps your route and records distance, moving time, splits, and cadence, so you can see when you're
          strolling and when you're powering along.
        </Card>
        <Card className="md:col-span-3" icon={<Route className="size-5" />} title="Routes near you" visual={<RouteFilter />}>
          Find trails, parks, and greenways nearby, filter them by length, and get walking directions to the start.
        </Card>
        <Card className="md:col-span-3" delay={80} icon={<Zap className="size-5" />} title="Start in one press" visual={<QuickActions />}>
          Press and hold the Striding icon on your Home Screen to start a walk, see your badges, or find a route.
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
          className="gloss-card grid items-center gap-8 rounded-card bg-surface p-6 ring-1 ring-border sm:p-8 md:col-span-6 md:grid-cols-[1fr_auto]"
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
