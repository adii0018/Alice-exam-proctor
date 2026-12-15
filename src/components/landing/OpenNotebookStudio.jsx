import AnimatedContent from '@/components/reactbits/official/AnimatedContent'
import SpotlightCard from '@/components/reactbits/official/SpotlightCard'
import { TESTIMONIALS } from './landingData'

/**
 * OpenNotebookStudio — Institutional Voices built with React Bits
 * SpotlightCard & AnimatedContent staggered reveals.
 */
export default function OpenNotebookStudio() {
  return (
    <section
      id="testimonials"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="aura-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
        03 · Institutional Voices
      </div>
      <h2 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-2xl lg:text-[2rem]">
        Faculty trust.{' '}
        <span className="alice-instrument font-normal italic text-purple-200">Student calm.</span>
      </h2>

      <AnimatedContent
        distance={26}
        duration={0.6}
        stagger={0.1}
        threshold={0.15}
        className="mt-8 grid gap-4 md:grid-cols-3 lg:gap-5"
      >
        {TESTIMONIALS.map((item) => (
          <SpotlightCard
            key={item.author}
            theme="dark"
            spotlightColor="rgba(168, 85, 247, 0.34)"
            intensity={0.18}
            borderGlow={0.5}
            className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0A0B10] p-6"
          >
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">“{item.quote}”</p>
            <footer className="mt-6 flex items-end justify-between gap-2 border-t border-white/[0.06] pt-4">
              <div>
                <div className="text-sm font-medium text-zinc-100">{item.author}</div>
                <div className="text-xs text-zinc-500">{item.role}</div>
              </div>
              <span className="aura-mono shrink-0 text-[10px] tracking-wider text-purple-300/85">
                {item.metric}
              </span>
            </footer>
          </SpotlightCard>
        ))}
      </AnimatedContent>
    </section>
  )
}
