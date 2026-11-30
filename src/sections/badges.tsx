import type { CSSProperties } from "react";
import { Sticker } from "@/components/sticker";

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
  return (
    <section id="badges" aria-labelledby="badges-title" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-32">
      <div data-reveal className="max-w-3xl">
        <p className="font-semibold text-accent">Challenges and badges</p>
        <h2 id="badges-title" className="mt-3 text-display">
          Eight badges, each minted in its own color.
        </h2>
        <p className="mt-5 max-w-2xl text-lead text-muted-foreground">
          Join a challenge and your walks count toward it automatically. Finish it and the badge is yours, with a little
          celebration to match.
        </p>
      </div>

      <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-4">
        {badges.map((badge, i) => (
          <li
            key={badge.name}
            data-reveal
            style={{ "--reveal-delay": `${(i % 4) * 70}ms` } as CSSProperties}
            className="flex flex-col items-center text-center"
          >
            <div className="wiggle-on-hover">
              <Sticker name={badge.name} size={150} className="drop-shadow-[0_16px_24px_rgb(18_19_23/0.18)]" />
            </div>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{badge.title}</h3>
            <p className="mt-1 max-w-[16ch] text-[0.9375rem] leading-snug text-muted-foreground">{badge.goal}</p>
          </li>
        ))}
      </ul>

      <div data-reveal className="mt-28 grid items-center gap-12 overflow-hidden rounded-card bg-accent-fill p-8 text-on-accent sm:p-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="text-display">Take your walk to iMessage.</h2>
          <p className="mt-5 max-w-md text-lead text-white/90">
            Stride comes with 20 stickers, every badge plus a few walking phrases. Tap one to send it, or drag it onto a
            message bubble.
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4" aria-label="A few of Stride's iMessage stickers">
          {stickers.map((name, i) => (
            <li
              key={name}
              className="wiggle-on-hover grid place-items-center rounded-3xl bg-white/12 p-1"
              style={{ rotate: `${((i * 37) % 13) - 6}deg` }}
            >
              <Sticker name={name} alt={stickerLabel(name)} size={120} className="w-full" />
            </li>
          ))}
        </ul>
      </div>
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
  return `${labels[name] ?? name} sticker`;
}
