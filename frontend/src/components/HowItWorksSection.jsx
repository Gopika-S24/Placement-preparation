import {
  BarChart2,
  ClipboardCheck,
  TrendingUp,
  UserPlus,
} from 'lucide-react'
import { Reveal } from './Reveal'

const STEPS = [
  {
    step: 'Step 01',
    title: 'Set Up Your Profile',
    description:
      'Create your profile and add your academic details, skills, and coding profiles.',
    icon: UserPlus,
    accent: 'text-[#60A5FA]',
    ring: 'border-[#3B82F6]/35 bg-[#3B82F6]/10',
  },
  {
    step: 'Step 02',
    title: 'Start Practicing',
    description:
      'Track DSA problems, aptitude tests, projects, and mock interviews.',
    icon: ClipboardCheck,
    accent: 'text-[#818CF8]',
    ring: 'border-[#6366F1]/35 bg-[#6366F1]/10',
  },
  {
    step: 'Step 03',
    title: 'Monitor Your Progress',
    description:
      'View your preparation statistics, performance charts, and achievements.',
    icon: BarChart2,
    accent: 'text-[#14B8A6]',
    ring: 'border-[#14B8A6]/35 bg-[#14B8A6]/10',
  },
  {
    step: 'Step 04',
    title: 'Improve and Achieve',
    description:
      'Identify areas for improvement, follow your goals, and prepare consistently for placements.',
    icon: TrendingUp,
    accent: 'text-[#34D399]',
    ring: 'border-[#10B981]/35 bg-[#10B981]/10',
  },
]

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-white/[0.07] bg-[#070A10] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
              How It Works
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Four Simple Steps to Stay Placement Ready
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              A clear, repeatable routine that turns daily effort into measurable
              interview readiness.
            </p>
          </div>
        </Reveal>

        <div className="relative mt-14">
          {/* Connecting Line on Desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-12 left-12 hidden h-px bg-gradient-to-r from-[#3B82F6]/40 via-[#8B5CF6]/40 to-[#14B8A6]/40 lg:block"
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => {
              const Icon = item.icon
              return (
                <Reveal key={item.step} delay={idx * 70}>
                  <div className="relative h-full rounded-2xl border border-white/[0.08] bg-[#0B101C] p-6 transition-colors duration-200 hover:border-white/20">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-xl border ${item.ring} ${item.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-md border border-white/[0.08] bg-[#080C15] px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-300">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
