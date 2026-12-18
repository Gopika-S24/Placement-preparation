import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  FolderGit2,
  LayoutGrid,
  CalendarClock,
  Activity,
  ChevronRight,
  Sparkles,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  Tooltip,
} from 'recharts'
import {
  HERO_TABS,
  HERO_VELOCITY_SERIES,
  HERO_OVERVIEW_TASKS,
  HERO_DSA_TOPICS,
  HERO_INTERVIEW_ROUNDS,
  HERO_PROJECTS,
} from '../data/homepageData'

function PreviewOverview() {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-white/[0.07] bg-[#0E1422] p-3.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              Readiness
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-semibold text-white">84</span>
              <span className="text-xs text-slate-500">/ 100</span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#14B8A6]">
              +6.4 vs 30d
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#0E1422] p-3.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              Verified DSA
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-semibold text-white">142</span>
              <span className="text-xs text-slate-500">solved</span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#3B82F6]">
              82% recall rate
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#0E1422] p-3.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              Pipeline
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-semibold text-white">3</span>
              <span className="text-xs text-slate-500">active</span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-400">
              Next round Thu
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-white/[0.07] bg-[#0E1422] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-200">
                Weekly Practice Velocity
              </p>
              <p className="text-[11px] text-slate-500">
                Problems solved &amp; spaced-recall checkpoints
              </p>
            </div>
            <span className="rounded border border-[#2563EB]/30 bg-[#2563EB]/10 px-2 py-0.5 font-mono text-[11px] text-[#60A5FA]">
              On target
            </span>
          </div>
          <div className="h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={HERO_VELOCITY_SERIES}
                margin={{ top: 6, right: 6, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="heroBlueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="week"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0F1A',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="solved"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#heroBlueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-lg border border-white/[0.07] bg-[#0E1422] p-4 lg:col-span-5">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-200">
              Today&apos;s Focus Queue
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              3 items
            </span>
          </div>
          <div className="space-y-2.5">
            {HERO_OVERVIEW_TASKS.map((task) => (
              <div
                key={task.id}
                className="rounded-md border border-white/[0.06] bg-[#0A0E18] p-3 transition-colors hover:border-white/[0.12]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    {task.id}
                  </span>
                  <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                    {task.tag}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium leading-snug text-slate-200">
                  {task.title}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-[#14B8A6]">
                  {task.due}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-slate-400">
          <span>Target: Product SDE-1</span>
          <span className="font-mono text-slate-300">18d streak</span>
        </div>
      </div>
    </div>
  )
}

function PreviewDsa() {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-lg border border-white/[0.07] bg-[#0E1422] p-4 lg:col-span-8">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-200">
            Pattern Coverage &amp; Recall Accuracy
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            106 / 141 core problems
          </span>
        </div>
        <div className="space-y-3 pt-1">
          {HERO_DSA_TOPICS.map((item) => {
            const pct = Math.round((item.solved / item.total) * 100)
            return (
              <div key={item.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200">{item.topic}</span>
                  <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                    <span className="text-slate-400">
                      {item.solved}/{item.total}
                    </span>
                    <span className="text-[#14B8A6]">{item.accuracy}% acc</span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-[#3B82F6] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="flex flex-col justify-between rounded-lg border border-white/[0.07] bg-[#0E1422] p-4 lg:col-span-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Spaced Repetition
          </span>
          <p className="mt-2 text-sm font-medium text-white">
            4 problems queued for timed recall
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Cadence schedules 3d, 7d, and 14d check-ins on problems solved with
            editorial hints.
          </p>
        </div>
        <div className="mt-4 rounded-md border border-[#14B8A6]/25 bg-[#14B8A6]/10 p-3 font-mono text-[11px] text-[#2DD4BF]">
          Next check: DP on Subsequences · 25m timer
        </div>
      </div>
    </div>
  )
}

function PreviewInterviews() {
  return (
    <div className="space-y-3">
      {HERO_INTERVIEW_ROUNDS.map((round) => (
        <div
          key={round.company}
          className="flex flex-col justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#0E1422] p-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-medium text-white">
                {round.company}
              </span>
              <span className="rounded border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                {round.stage}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">Focus: {round.focus}</p>
          </div>
          <div className="flex items-center gap-4 sm:text-right">
            <div>
              <div className="font-mono text-[11px] text-slate-500">
                Scheduled
              </div>
              <div className="font-mono text-xs text-slate-200">
                {round.date}
              </div>
            </div>
            <div className="rounded-md border border-[#2563EB]/30 bg-[#2563EB]/10 px-2.5 py-1 font-mono text-xs text-[#60A5FA] tabular-nums">
              {round.readiness} ready
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function PreviewProjects() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {HERO_PROJECTS.map((project) => (
        <div
          key={project.name}
          className="flex flex-col justify-between rounded-lg border border-white/[0.07] bg-[#0E1422] p-4"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-white">
                {project.name}
              </span>
              <span className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2 py-0.5 font-mono text-[10px] text-[#2DD4BF]">
                {project.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-400">{project.stack}</p>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3">
            <span className="text-xs text-slate-300">
              {project.bulletsReady}
            </span>
            <span className="font-mono text-xs text-[#60A5FA] tabular-nums">
              Audit {project.score}/100
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

const RAIL_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'dsa', label: 'DSA Queue', icon: Code2 },
  { id: 'interviews', label: 'Interviews', icon: CalendarClock },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
]

export function HeroSection({ onOpenAccess }) {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <section className="relative border-b border-white/[0.07] bg-architectural-grid">
      {/* Subtle directional top illumination, strictly restrained */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#2563EB]/[0.07] via-transparent to-transparent"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24">
        {/* Asymmetric 12-col editorial header */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#0C111C] px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                Placement Operating System
              </span>
            </div>

            <h1 className="text-4xl font-semibold leading-[1.03] tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.25rem]">
              Your Placement Journey.{' '}
              <span className="text-slate-400">Under Control.</span>
            </h1>
          </div>

          <div className="space-y-6 lg:col-span-4 lg:pb-1">
            <p className="text-base leading-relaxed text-slate-400 sm:text-[17px]">
              One platform to organize your coding practice, technical skills,
              projects and interview preparation.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAccess('signup')}
                className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:bg-[#3B82F6] cursor-pointer"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#analytics"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B101B] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors duration-200 hover:border-white/25 hover:text-white"
              >
                Explore Platform
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Interactive Product Interface Preview */}
        <div
          id="platform-preview"
          className="mt-12 overflow-hidden rounded-xl border border-white/[0.09] bg-[#0A0E17] shadow-[0_30px_90px_-24px_rgba(0,0,0,0.95)] sm:mt-16"
        >
          {/* Window Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0D121E] px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <span className="hidden h-4 w-px bg-white/10 sm:inline-block" />
              <span className="font-mono text-xs text-slate-400">
                workspace / product-sde-2027
              </span>
            </div>

            {/* Interactive View Switcher */}
            <div
              role="tablist"
              aria-label="Product workspace preview tabs"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.07] bg-[#080B12] p-1"
            >
              {HERO_TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#172033] text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="hidden items-center gap-2 font-mono text-[11px] text-[#14B8A6] md:flex">
              <Activity className="h-3.5 w-3.5" />
              <span>Telemetry live</span>
            </div>
          </div>

          {/* Workspace Shell */}
          <div className="grid md:grid-cols-12">
            {/* Slim App Sidebar */}
            <aside className="hidden border-r border-white/[0.07] bg-[#090D15] p-3 md:col-span-3 md:flex md:flex-col md:justify-between lg:col-span-2">
              <div className="space-y-1">
                <div className="px-2.5 pb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Workspace
                </div>
                {RAIL_ITEMS.map((item) => {
                  const Icon = item.icon
                  const isActive = activeTab === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#2563EB]/15 text-white'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 ${
                          isActive ? 'text-[#3B82F6]' : 'text-slate-500'
                        }`}
                      />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>

              <div className="rounded-md border border-white/[0.06] bg-[#0D121F] p-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" />
                  <span>Weekly Sprint</span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-slate-500">
                  14 / 18 hrs logged
                </p>
              </div>
            </aside>

            {/* Main Interactive Preview Canvas */}
            <div className="p-4 sm:p-6 md:col-span-9 lg:col-span-10">
              {activeTab === 'overview' && <PreviewOverview />}
              {activeTab === 'dsa' && <PreviewDsa />}
              {activeTab === 'interviews' && <PreviewInterviews />}
              {activeTab === 'projects' && <PreviewProjects />}
            </div>
          </div>
        </div>

        {/* Quiet confidence baseline metadata strip */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>Interactive workspace preview — select any tab above</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-mono text-[11px]">
            <span>DSA + CS Fundamentals</span>
            <span>STAR Project Audits</span>
            <span>Round-by-Round Telemetry</span>
          </div>
        </div>
      </div>
    </section>
  )
}
