import type { ReactNode } from "react";
import { site } from "@/config";

/** Shown on the page and used for the prerendered page's metadata. Update it with every change. */
export const privacyUpdated = "December 4, 2026";

const summary = [
  "No account and no sign-up.",
  "No ads, analytics, or tracking.",
  "Your walks stay on your devices and in your own iCloud.",
  "Nothing is sold or shared.",
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t pt-10">
      <h2 id={id} className="text-title font-semibold">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-[1.0625rem] leading-relaxed text-muted-foreground [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

const link = "font-medium text-foreground underline decoration-accent decoration-2 underline-offset-4 hover:text-accent";

export function Privacy() {
  return (
    <article className="mx-auto max-w-3xl px-5 pt-14 pb-24 sm:px-8 md:pt-20 md:pb-32">
      <p className="eyebrow">Privacy</p>
      <h1 className="mt-3 text-display font-semibold">Privacy policy</h1>
      <p className="mt-5 text-lead text-muted-foreground">
        Striding is built to keep your walks private. This page explains what the app and this website store, where it
        lives, and how to delete it.
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        Last updated <time dateTime="2026-12-04">{privacyUpdated}</time>
      </p>

      <div className="app-panel mt-10 px-6 py-8 sm:px-8">
        <h2 className="text-title font-semibold">The short version</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {summary.map((item) => (
            <li key={item} className="flex gap-3 text-[1.0625rem] leading-snug">
              <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-accent" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-14 space-y-10">
        <Section id="stored" title="What Striding stores">
          <p>Striding keeps the things you create in the app:</p>
          <ul>
            <li>Walks you record: the route, distance, time, steps, cadence, and splits.</li>
            <li>Routes you save, walks you plan, and the reminders you set.</li>
            <li>Your streak, the challenges you join, and the badges you earn.</li>
            <li>Weight entries, if you choose to log them.</li>
            <li>Your settings, such as your daily goal and appearance.</li>
          </ul>
          <p>
            This data is stored on your device. If iCloud is turned on for Striding, it also syncs through your private
            iCloud account so it appears on your other devices. Apple stores that copy, and the developer can't see or
            access it.
          </p>
        </Section>

        <Section id="permissions" title="Permissions">
          <ul>
            <li>
              <strong>Location</strong> maps your walk while you're recording one and finds walking routes near you.
            </li>
            <li>
              <strong>Motion &amp; Fitness</strong> counts your steps and measures your cadence.
            </li>
            <li>
              <strong>Notifications</strong> are optional and only used for reminders you turn on. They're scheduled on
              your device.
            </li>
          </ul>
          <p>You can change any of these at any time in the Settings app. Striding still works without them, with fewer features.</p>
        </Section>

        <Section id="apple" title="Services from Apple">
          <p>
            Striding uses a few Apple services. When you search for routes, the area around you is sent to Apple Maps to
            find trails and parks. iCloud sync, Maps, the App Store, and TestFlight are covered by{" "}
            <a href="https://www.apple.com/legal/privacy/" className={link}>
              Apple's privacy policy
            </a>
            .
          </p>
          <p>
            If you've chosen to share analytics with app developers in your device settings, Apple may share crash
            reports and anonymous usage statistics with the developer. TestFlight testers can also send screenshots and
            feedback. Both are optional.
          </p>
        </Section>

        <Section id="sharing" title="Sharing">
          <p>
            Striding only shares something when you do: a walk or a badge sent from the share sheet, or a sticker in
            iMessage. Striding has no ads, no third-party analytics, and doesn't track you across apps or websites. Your
            data is never sold.
          </p>
        </Section>

        <Section id="delete" title="Deleting your data">
          <p>
            You can delete a walk, a planned walk, a saved route, or a weight entry in the app. Deleting Striding removes
            its data from that device. To remove the iCloud copy too, open Settings, tap your name, then iCloud, and
            delete Striding's data from your iCloud storage.
          </p>
        </Section>

        <Section id="website" title="This website">
          <p>
            This website has no cookies, no analytics, and no sign-up. It remembers your light or dark choice in your
            browser's local storage. The site is hosted by Vercel, which handles standard request details such as your
            IP address to deliver and protect the site.
          </p>
        </Section>

        <Section id="children" title="Children">
          <p>Striding doesn't collect personal information from anyone, including children.</p>
        </Section>

        <Section id="changes" title="Changes">
          <p>If this policy changes, this page will be updated and the date at the top will change with it.</p>
        </Section>

        <Section id="contact" title="Contact">
          <p>
            Questions about privacy? Contact {site.author.name} through{" "}
            <a href={site.author.url} className={link}>
              markbabatunde.com
            </a>{" "}
            or{" "}
            <a href={`${site.repoUrl}/issues`} className={link}>
              open an issue on GitHub
            </a>
            .
          </p>
        </Section>
      </div>
    </article>
  );
}
