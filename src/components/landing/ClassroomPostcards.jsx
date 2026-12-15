import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import AnimatedContent from '@/components/reactbits/official/AnimatedContent'
import { FAQ_ITEMS } from './landingData'

/**
 * ClassroomPostcards — Clean, breathable shadcn/ui Accordion FAQ section (#faq).
 */
export default function ClassroomPostcards() {
  return (
    <section id="faq" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <AnimatedContent distance={20} duration={0.6} className="lg:col-span-4">
          <div className="aura-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
            04 · FAQ
          </div>
          <h2 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-2xl lg:text-[2rem]">
            Quick{' '}
            <span className="alice-instrument font-normal italic text-purple-200">answers.</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
            Privacy commitments, bandwidth footprint, and built-in student portals.
          </p>
        </AnimatedContent>

        <AnimatedContent distance={20} duration={0.6} delay={0.08} className="lg:col-span-8">
          <Accordion type="single" collapsible className="border-t border-white/[0.08]">
            {FAQ_ITEMS.map((item, idx) => (
              <AccordionItem key={item.q} value={`faq-${idx}`}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </AnimatedContent>
      </div>
    </section>
  )
}
