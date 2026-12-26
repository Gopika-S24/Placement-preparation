import { ArrowRight } from 'lucide-react'
import { Reveal } from './Reveal'

export function FinalCtaSection({ onOpenAccess }) {
  return (
    <section
      id="get-started"
      className="border-b border-white/[0.07] bg-[#080C14] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B101C] px-6 py-14 text-center sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#2563EB]/25 via-[#8B5CF6]/20 to-[#14B8A6]/20 blur-[100px]"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl lg:text-[42px]">
                Ready to Begin Your Placement Journey?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
                Bring your preparation, practice, and progress together with
                Cadence.
              </p>
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => onOpenAccess('signup')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#14B8A6] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:scale-[1.02] hover:brightness-110 cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
