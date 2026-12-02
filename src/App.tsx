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
      <main id="main" tabIndex={-1} className="outline-none">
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
