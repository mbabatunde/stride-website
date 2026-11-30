import { Check } from "lucide-react";
import { PhoneScreen, type Screen } from "@/components/phone-screen";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
    body: "Stride searches for trails, parks, and preserves around you and sorts them by distance.",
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
  return (
    <section id="tour" aria-labelledby="tour-title" className="bg-surface py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <p className="font-semibold text-accent">Take the tour</p>
          <h2 id="tour-title" className="mt-3 text-display">
            Four tabs. Everything in reach.
          </h2>
        </div>

        <Tabs defaultValue="today" className="mt-12" data-reveal>
          <div className="flex justify-center">
            <TabsList aria-label="App screens">
              {screens.map((s) => (
                <TabsTrigger key={s.value} value={s.value}>
                  {s.tab}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {screens.map((s) => (
            <TabsContent
              key={s.value}
              value={s.value}
              className="mt-12 grid items-center gap-12 data-[state=active]:animate-in data-[state=active]:fade-in data-[state=active]:slide-in-from-bottom-4 data-[state=active]:duration-500 motion-reduce:animate-none md:grid-cols-2"
            >
              <div className="mx-auto w-[260px] sm:w-[300px] md:order-2">
                <PhoneScreen screen={s.value} alt={s.alt} sizes="300px" />
              </div>
              <div className="md:order-1 md:pl-6">
                <h3 className="text-title">{s.title}</h3>
                <p className="mt-4 max-w-md text-lead text-muted-foreground">{s.body}</p>
                <ul className="mt-8 space-y-4">
                  {s.points.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent" aria-hidden="true">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                      <span className="font-medium">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
