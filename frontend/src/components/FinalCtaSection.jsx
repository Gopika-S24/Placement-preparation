import { ArrowRight } from 'lucide-react'
import { Reveal } from './Reveal'

export function FinalCtaSection({ onOpenAccess }) {
  return (
    <section
      id="get-started"
      className="border-b border-white/[0.07] bg-[#080C14] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B101C] p-8 sm:p-12 lg:p-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#2563EB]/[0.08] to-transparent"
            />
            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#14B8A6]">
                  Ready When You Are
                </p>
                <h2 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
                  Prepare with Purpose.{' '}
                  <span className="text-slate-400">
                    Progress with Confidence.
                  </span>
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-400">
                  Bring your DSA queue, technical skills, project proof, and
                  interview loop history into one disciplined workspace.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
                <button
                  type="button"
                  onClick={() => onOpenAccess('signup')}
                  className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-5 py-3 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors duration-200 hover:bg-[#3B82F6] cursor-pointer"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#features"
                  className="inline-flex items-center rounded-md border border-white/[0.12] bg-[#070A10] px-5 py-3 text-sm font-medium text-slate-200 transition-colors duration-200 hover:border-white/25 hover:text-white"
                >
                  Review Features
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
