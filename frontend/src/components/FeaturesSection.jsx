import {
  BarChart3,
  BrainCircuit,
  Code2,
  Cpu,
  FolderGit2,
  MessageSquareCheck,
  Target,
} from 'lucide-react'
import { Reveal } from './Reveal'

const FEATURE_CARDS = [
  {
    title: 'Dashboard & Analytics',
    description:
      'Monitor your preparation progress through performance insights and visual analytics.',
    icon: BarChart3,
    accent: 'text-[#60A5FA]',
    borderHover: 'hover:border-[#3B82F6]/45',
    iconBg: 'border-[#3B82F6]/30 bg-[#3B82F6]/10',
    glow: 'from-[#3B82F6]/15',
  },
  {
    title: 'DSA Tracker',
    description:
      'Track coding problems, topics, difficulty levels, and solving progress.',
    icon: Code2,
    accent: 'text-[#14B8A6]',
    borderHover: 'hover:border-[#14B8A6]/45',
    iconBg: 'border-[#14B8A6]/30 bg-[#14B8A6]/10',
    glow: 'from-[#14B8A6]/15',
  },
  {
    title: 'Aptitude Tracker',
    description:
      'Record aptitude practice, take weekly challenges, and analyze performance.',
    icon: BrainCircuit,
    accent: 'text-[#A78BFA]',
    borderHover: 'hover:border-[#8B5CF6]/45',
    iconBg: 'border-[#8B5CF6]/30 bg-[#8B5CF6]/10',
    glow: 'from-[#8B5CF6]/15',
  },
  {
    title: 'Mock Interviews',
    description:
      'Track interview practice, scores, feedback, and improvement.',
    icon: MessageSquareCheck,
    accent: 'text-[#38BDF8]',
    borderHover: 'hover:border-[#38BDF8]/45',
    iconBg: 'border-[#38BDF8]/30 bg-[#38BDF8]/10',
    glow: 'from-[#38BDF8]/15',
  },
  {
    title: 'Skills',
    description:
      'Manage technical skills and monitor your skill development.',
    icon: Cpu,
    accent: 'text-[#818CF8]',
    borderHover: 'hover:border-[#6366F1]/45',
    iconBg: 'border-[#6366F1]/30 bg-[#6366F1]/10',
    glow: 'from-[#6366F1]/15',
  },
  {
    title: 'Projects',
    description:
      'Organize projects, technologies, descriptions, and development progress.',
    icon: FolderGit2,
    accent: 'text-[#34D399]',
    borderHover: 'hover:border-[#10B981]/45',
    iconBg: 'border-[#10B981]/30 bg-[#10B981]/10',
    glow: 'from-[#10B981]/15',
  },
  {
    title: 'Goals',
    description:
      'Set preparation goals, track progress, and monitor deadlines.',
    icon: Target,
    accent: 'text-[#F59E0B]',
    borderHover: 'hover:border-[#F59E0B]/45',
    iconBg: 'border-[#F59E0B]/30 bg-[#F59E0B]/10',
    glow: 'from-[#F59E0B]/15',
  },
]

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-white/[0.07] bg-[#080C14] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4B5FD]">
              Powerful Features
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Everything You Need to Crack Placements
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              Seven focused modules designed to keep your coding practice,
              assessments, portfolio, and milestones aligned.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((feature, idx) => {
            const Icon = feature.icon
            const isLastOdd = idx === FEATURE_CARDS.length - 1
            return (
              <Reveal
                key={feature.title}
                delay={idx * 45}
                className={isLastOdd ? 'sm:col-span-2 lg:col-span-1 lg:col-start-2' : ''}
              >
                <article
                  className={`group relative h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B101C] p-6 transition-all duration-300 hover:-translate-y-1 ${feature.borderHover}`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br ${feature.glow} to-transparent opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100`}
                  />

                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feature.iconBg} ${feature.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
