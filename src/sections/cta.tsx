import { AppStoreBadge } from "@/components/app-store-badge";
import { AppIcon, Wordmark } from "@/components/logo";
import { site } from "@/config";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="mx-auto max-w-6xl px-5 pb-24 sm:px-8 md:pb-32">
      <div
        data-reveal
        className="dot-grid relative overflow-hidden rounded-card bg-surface px-6 py-20 text-center ring-1 ring-border sm:px-12 md:py-28"
      >
        <div className="cta-icon mx-auto w-fit">
          <AppIcon size={112} className="shadow-[0_20px_40px_-12px_rgb(43_75_255/0.5)]" />
        </div>
        <h2 id="cta-title" className="mx-auto mt-8 max-w-3xl text-display">
          Your next walk starts here.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lead text-muted-foreground">
          Download Stride, set a daily goal, and take the first step on your streak today.
        </p>
        <div className="mt-10 flex justify-center">
          <AppStoreBadge height={60} />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <Wordmark />
          <p className="mt-3 text-[0.9375rem] text-muted-foreground">
            Designed and built by{" "}
            <a
              href={site.author.url}
              className="font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              {site.author.name}
            </a>
            .
          </p>
        </div>
        <div className="text-sm text-muted-foreground md:max-w-sm md:text-right">
          <p>© {year} {site.author.name}. All rights reserved.</p>
          <p className="mt-2">
            Apple, the Apple logo, iPhone, iPad, iMessage, and App Store are trademarks of Apple Inc., registered in the
            U.S. and other countries and regions.
          </p>
        </div>
      </div>
    </footer>
  );
}
