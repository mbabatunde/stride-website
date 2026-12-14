import { ArrowUpRight, Bug, MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { site } from "@/config";

const link = "font-medium text-foreground underline decoration-accent decoration-2 underline-offset-4 hover:text-accent";

const fixes: { q: string; a: ReactNode }[] = [
  {
    q: "My steps or cadence aren't counting",
    a: (
      <p>
        Striding needs Motion &amp; Fitness to count steps. Open Settings, then Privacy &amp; Security, then Motion &amp;
        Fitness, and make sure Fitness Tracking and Striding are both on.
      </p>
    ),
  },
  {
    q: "My route isn't on the map, or no routes show up nearby",
    a: (
      <p>
        Both use your location. Open Settings, then Privacy &amp; Security, then Location Services, then Striding, and
        choose While Using the App. Turn on Precise Location for the most accurate map.
      </p>
    ),
  },
  {
    q: "I'm not getting reminders",
    a: (
      <p>
        Open Settings, then Notifications, then Striding, and turn on Allow Notifications. Reminders only arrive for the
        walks you plan and for the streak saver, if you've turned it on. A Focus mode can also hold them back.
      </p>
    ),
  },
  {
    q: "My walks are missing on a new iPhone or iPad",
    a: (
      <p>
        Walks sync through your own iCloud account. Sign in with the same Apple Account on both devices, then open
        Settings, tap your name, then iCloud, and make sure Striding is allowed to use iCloud. Syncing can take a few
        minutes on Wi-Fi.
      </p>
    ),
  },
  {
    q: "How do I delete my data?",
    a: (
      <p>
        You can delete any walk, planned walk, saved route, or weight entry in the app. The{" "}
        <a href="/privacy#delete" className={link}>
          privacy policy
        </a>{" "}
        explains how to remove everything, including the copy in iCloud.
      </p>
    ),
  },
];

const contacts = [
  {
    icon: Bug,
    title: "Report a problem",
    body: "Something not working, or have an idea for the app? Open an issue on GitHub and follow along there.",
    label: "Open an issue on GitHub",
    href: `${site.repoUrl}/issues/new`,
  },
  {
    icon: MessageCircle,
    title: `Contact ${site.author.name}`,
    body: "For anything else, including privacy questions, send a message through markbabatunde.com.",
    label: "Go to markbabatunde.com",
    href: site.author.url,
  },
];

export function Support() {
  return (
    <article className="mx-auto max-w-3xl px-5 pt-14 pb-24 sm:px-8 md:pt-20 md:pb-32">
      <p className="eyebrow">Support</p>
      <h1 className="mt-3 text-display font-semibold">Need a hand?</h1>
      <p className="mt-5 text-lead text-muted-foreground">
        Most problems come down to a setting on your iPhone. Start with the fixes below, and if that doesn't sort it
        out, get in touch.
      </p>

      <section aria-labelledby="fixes" className="mt-14">
        <h2 id="fixes" className="text-title font-semibold">
          Quick fixes
        </h2>
        <Accordion type="single" collapsible className="mt-4 border-t">
          {fixes.map((item, i) => (
            <AccordionItem key={item.q} value={`fix-${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent className="text-[1.0625rem] leading-relaxed">{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section aria-labelledby="contact" className="mt-16">
        <h2 id="contact" className="text-title font-semibold">
          Get in touch
        </h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2">
          {contacts.map(({ icon: Icon, title, body, label, href }) => (
            <li key={title} className="gloss-card flex flex-col rounded-card bg-surface p-6 ring-1 ring-border">
              <div className="gloss mb-5 grid size-10 place-items-center rounded-tile bg-accent-fill text-on-accent" aria-hidden="true">
                <Icon className="size-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 flex-1 text-muted-foreground">{body}</p>
              <a
                href={href}
                className="gloss-soft mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-surface-raised px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent-fill hover:text-on-accent"
              >
                {label}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <div className="app-panel mt-8 px-6 py-6 sm:px-8">
          <h3 className="font-semibold">To help get it fixed faster, include:</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted-foreground">
            <li>Your iPhone or iPad model and iOS version</li>
            <li>What you were doing, and what happened instead</li>
            <li>A screenshot, if you can</li>
          </ul>
        </div>
      </section>
    </article>
  );
}
