import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "Which devices does Stride work on?",
    a: "Stride runs on iPhone and iPad with iOS 27.2 or later. Stride's iMessage stickers come along with it.",
  },
  {
    q: "Where is my walking data stored?",
    a: "On your device. Stride doesn't need an account, and your walk history stays on your iPhone. Route search uses Apple Maps to find trails and parks near you.",
  },
  {
    q: "What permissions does Stride ask for?",
    a: "Location, to map your walks and find routes near you, and Motion & Fitness, to count your steps and measure your cadence. Notifications are optional and only used for reminders you turn on.",
  },
  {
    q: "What happens if I forget to walk one day?",
    a: "Turn on the streak saver and Stride sends a single evening reminder, only on days you haven't walked yet. Any recorded walk keeps your streak going.",
  },
  {
    q: "How do challenges work?",
    a: "Join any of the eight challenges from your Profile. Progress is calculated from the walks you record, and finishing a challenge earns its badge, which you can share with friends.",
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-6xl px-5 pb-24 sm:px-8 md:pb-32">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div data-reveal>
          <p className="text-sm font-semibold text-accent">Questions</p>
          <h2 id="faq-title" className="mt-3 text-display">
            Good to know.
          </h2>
        </div>
        <div data-reveal>
          <Accordion type="single" collapsible className="border-t">
            {faqs.map((item, i) => (
              <AccordionItem key={item.q} value={`item-${i}`}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
