import { AppStoreBadge } from "@/components/app-store-badge";
import { AppIcon, Wordmark } from "@/components/logo";
import { site } from "@/config";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="mx-auto max-w-6xl px-5 pb-24 sm:px-8 md:pb-32">
      <div data-reveal className="app-panel px-6 py-20 text-center sm:px-12 md:py-28">
        <div className="cta-icon mx-auto w-fit">
          <AppIcon size={112} className="shadow-[0_20px_40px_-12px_rgb(43_75_255/0.5)]" />
        </div>
        <h2 id="cta-title" className="mx-auto mt-8 max-w-3xl text-display">
          Your next walk starts here.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lead text-muted-foreground">
          Download Striding, set a daily goal, and take the first step on your streak today.
        </p>
        <div className="mt-10 flex justify-center">
          <AppStoreBadge height={60} />
        </div>
      </div>
    </section>
  );
}

const footerColumns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: "Striding",
    links: [
      { label: "Features", href: "#features" },
      { label: "Tour", href: "#tour" },
      { label: "Badges", href: "#badges" },
      { label: "FAQ", href: "#faq" },
      { label: "Support", href: "/support" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
  {
    title: "Get the app",
    links: [
      { label: "App Store", href: site.appStoreUrl, external: true },
      { label: "Requirements", href: "#faq" },
    ],
  },
  {
    title: "Made by",
    links: [
      { label: site.author.name, href: site.author.url, external: true },
      { label: "GitHub", href: site.author.github, external: true },
      { label: "Source code", href: site.repoUrl, external: true },
    ],
  },
];

/** A light, open footer: the page fades into a soft tint, with columns of links and no hard edges. */
export function Footer({ onHome = true }: { onHome?: boolean }) {
  // Off the home page, section links (#…) point back to it.
  const resolve = (href: string) => (!onHome && href.startsWith("#") ? `/${href}` : href);
  const year = new Date().getFullYear();
  return (
    <footer className="footer-fade">
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-12 sm:px-8 md:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-8">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs text-[0.9375rem] text-muted-foreground">
              Streaks, routes, and badges for your daily walk. On iPhone and iPad.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h2 className="text-sm font-semibold tracking-normal text-foreground">{column.title}</h2>
                <ul className="mt-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={resolve(link.href)}
                        {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                        className="inline-flex min-h-11 items-center text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                        {link.external && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-16 flex flex-col gap-3 text-sm text-muted-foreground md:flex-row md:items-start md:justify-between md:gap-12">
          <p className="shrink-0">© {year} {site.author.name}</p>
          <p className="max-w-xl md:text-right">
            Apple, the Apple logo, iPhone, iPad, iMessage, and App Store are trademarks of Apple Inc., registered in the
            U.S. and other countries and regions.
          </p>
        </div>
      </div>
    </footer>
  );
}
