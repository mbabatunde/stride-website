import { useReveal } from "@/hooks/use-reveal";
import { Header } from "@/sections/header";
import { Hero } from "@/sections/hero";
import { Features } from "@/sections/features";
import { Tour } from "@/sections/tour";
import { Badges } from "@/sections/badges";
import { Faq } from "@/sections/faq";
import { FinalCta, Footer } from "@/sections/cta";
import { Privacy } from "@/pages/privacy";
import { Support } from "@/pages/support";

export type Page = "home" | "privacy" | "support";

/** Picks the page from a URL path. Shared by the client entry and the prerender. */
export function pageFor(pathname: string): Page {
  const path = pathname.replace(/\.html$/, "").replace(/\/$/, "");
  return path === "/privacy" ? "privacy" : path === "/support" ? "support" : "home";
}

export function App({ page = "home" }: { page?: Page }) {
  useReveal();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-accent-fill px-5 py-3 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header onHome={page === "home"} />
      <main id="main" tabIndex={-1} className="outline-none">
        {page === "privacy" ? (
          <Privacy />
        ) : page === "support" ? (
          <Support />
        ) : (
          <>
            <Hero />
            <Features />
            <Tour />
            <Badges />
            <Faq />
            <FinalCta />
          </>
        )}
      </main>
      <Footer onHome={page === "home"} />
    </>
  );
}
