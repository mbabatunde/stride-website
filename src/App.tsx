import { useReveal } from "@/hooks/use-reveal";
import { Header } from "@/sections/header";
import { Hero } from "@/sections/hero";
import { Features } from "@/sections/features";
import { Tour } from "@/sections/tour";
import { Badges } from "@/sections/badges";
import { Faq } from "@/sections/faq";
import { FinalCta, Footer } from "@/sections/cta";

export function App() {
  useReveal();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-accent-fill px-5 py-3 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      {/* The page sits on top of the footer, with a rounded bottom edge lifting off it. */}
      <main
        id="main"
        tabIndex={-1}
        className="relative z-10 rounded-b-[2.5rem] bg-background shadow-[0_24px_48px_-24px_rgb(0_0_0/0.25)] outline-none"
      >
        <Hero />
        <Features />
        <Tour />
        <Badges />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
