import type { CSSProperties } from "react";
import { Rotate3d } from "lucide-react";
import { Sticker } from "@/components/sticker";
import { preloadBadge3D, useBadgeViewer } from "@/components/badge-viewer";

/** The eight challenges from the app (ChallengeKind in Challenges.swift). */
const badges = [
  { name: "firstSteps", title: "First Steps", goal: "Record your first walk" },
  { name: "weekStreak", title: "Seven Straight", goal: "Walk 7 days in a row" },
  { name: "monthlyFifty", title: "Monthly 50", goal: "Walk 50 miles this month" },
  { name: "weekendDistance", title: "Weekend Distance", goal: "10 miles across one weekend" },
  { name: "cadence120", title: "Cadence 120", goal: "5 walks averaging 120+ steps a minute" },
  { name: "earlyBird", title: "Early Bird", goal: "5 walks that start before 8 AM" },
  { name: "marathonMonth", title: "Marathon Month", goal: "Walk 26.2 miles in one month" },
  { name: "hundredClub", title: "Hundred Club", goal: "Walk 100 miles in total" },
];

const stickers = [
  "fun-letsgo", "fun-omw", "fun-laceup", "fun-10k", "fun-grass", "fun-walktalk",
  "fun-sunrise", "fun-pr", "fun-brb", "fun-streak", "fun-walk", "fun-rest",
];

export function Badges() {
  const { show, viewer } = useBadgeViewer();
  return (
    <section id="badges" aria-labelledby="badges-title" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-32">
      <div data-reveal className="max-w-3xl">
        <p className="text-sm font-semibold text-accent">Challenges and badges</p>
        <h2 id="badges-title" className="mt-3 text-display">
          Eight badges, each minted in its own color.
        </h2>
        <p className="mt-5 max-w-2xl text-lead text-muted-foreground">
          Join a challenge and your walks count toward it automatically. Finish it and the badge is yours, with a little
          celebration to match.
        </p>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm font-medium shadow-sm ring-1 ring-border">
          <Rotate3d className="size-4 text-accent" aria-hidden="true" />
          Tap any badge to hold it in 3D
        </p>
      </div>

      <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4 md:mt-16">
        {badges.map((badge, i) => (
          <li
            key={badge.name}
            data-reveal
            style={{ "--reveal-delay": `${(i % 4) * 70}ms` } as CSSProperties}
          >
            <button
              type="button"
              onClick={() => show({ name: badge.name, title: badge.title, detail: badge.goal })}
              onPointerEnter={preloadBadge3D}
              onFocus={preloadBadge3D}
              className="group flex w-full cursor-pointer flex-col items-center rounded-3xl px-2 py-4 text-center transition-colors hover:bg-surface"
            >
              <span className="block transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-1 group-hover:rotate-[-4deg] group-hover:scale-105 group-active:scale-95">
                <Sticker name={badge.name} size={150} className="drop-shadow-[0_16px_24px_rgb(18_19_23/0.18)]" />
              </span>
              <span className="mt-4 text-base font-semibold tracking-tight">{badge.title}</span>
              <span className="mt-1 max-w-[16ch] text-[0.9375rem] leading-snug text-muted-foreground">{badge.goal}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                <Rotate3d className="size-4" aria-hidden="true" />
                View in 3D
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div data-reveal className="mt-24 grid items-center md:mt-32 gap-12 overflow-hidden rounded-card bg-accent-fill p-8 text-on-accent sm:p-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="text-display">Take your walk to iMessage.</h2>
          <p className="mt-5 max-w-md text-lead text-white/90">
            Stride comes with 20 stickers, every badge plus a few walking phrases. Tap one to send it, or drag it onto a
            message bubble.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/90">
            <Rotate3d className="size-4" aria-hidden="true" />
            Tap a sticker to spin it
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4" aria-label="A few of Stride's iMessage stickers">
          {stickers.map((name, i) => (
            <li key={name} style={{ rotate: `${((i * 37) % 13) - 6}deg` }}>
              <button
                type="button"
                onClick={() => show({ name, title: stickerLabel(name) })}
                onPointerEnter={preloadBadge3D}
                onFocus={preloadBadge3D}
                aria-label={`${stickerLabel(name)}, view in 3D`}
                className="wiggle-on-hover grid w-full cursor-pointer place-items-center rounded-3xl bg-white/12 p-1 transition-colors hover:bg-white/20 focus-visible:outline-white active:scale-95"
              >
                <Sticker name={name} size={120} className="w-full" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {viewer}
    </section>
  );
}

function stickerLabel(name: string) {
  const labels: Record<string, string> = {
    "fun-letsgo": "Let's go!",
    "fun-omw": "OMW",
    "fun-laceup": "Lace up!",
    "fun-10k": "10K steps",
    "fun-grass": "Touch grass",
    "fun-walktalk": "Walk & talk?",
    "fun-sunrise": "Sunrise stroll?",
    "fun-pr": "PR, personal best",
    "fun-brb": "Brb, walking",
    "fun-streak": "7 day streak",
    "fun-walk": "Walk?",
    "fun-rest": "Rest day",
  };
  return `“${labels[name] ?? name}” sticker`;
}
