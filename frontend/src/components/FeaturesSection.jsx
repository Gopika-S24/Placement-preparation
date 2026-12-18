import { useState } from 'react'
import {
  Check,
  GitBranch,
  Terminal,
  Clock,
  ArrowUpRight,
} from 'lucide-react'
import {
  CORE_SKILLS_MATRIX,
  PIPELINE_STAGES,
  REVISION_QUEUE_INITIAL,
} from '../data/homepageData'
import { Reveal } from './Reveal'

const HEATMAP_WEEKS = [
  [1, 2, 0, 2, 3, 1, 0],
  [2, 3, 2, 1, 2, 2, 1],
  [1, 2, 3, 3, 1, 0, 1],
  [2, 1, 2, 3, 3, 2, 1],
  [3, 2, 3, 2, 3, 1, 2],
  [2, 3, 3, 3, 2, 2, 1],
  [3, 3, 2, 3, 3, 2, 1],
  [2, 3, 3, 4, 3, 2, 1],
  [3, 2, 4, 3, 3, 2, 2],
  [3, 4, 3, 3, 4, 2, 1],
  [4, 3, 3, 4, 3, 3, 2],
  [4, 4, 3, 4, 4, 2, 2],
]

const HEAT_CELL_CLASS = [
  'bg-white/[0.04]',
  'bg-[#1D4ED8]/30',
  'bg-[#2563EB]/55',
  'bg-[#3B82F6]/80',
  'bg-[#14B8A6]',
]

export function FeaturesSection() {
  const [revisionItems, setRevisionItems] = useState(REVISION_QUEUE_INITIAL)

  const toggleRevisionItem = (id) => {
    setRevisionItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    )
  }

  return (
    <section
      id="features"
      className="border-b border-white/[0.07] bg-[#070A10] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.07] pb-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#3B82F6]">
                Platform Capabilities
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                Eight focused systems. Engineered to work as one.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Every module shares one data graph—so solving a problem updates
              your skill profile, revision queue, and overall readiness score
              automatically.
            </p>
          </div>
        </Reveal>

        {/* Band A: 7 / 5 Asymmetric Split */}
        <Reveal delay={60}>
          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Feature 1: Coding Practice & Pattern Tracker */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-md">
                  <span className="font-mono text-[11px] text-slate-500">
                    01 / CODING PRACTICE
                  </span>
                  <h3 className="mt-2 text-xl font-semibold text-white">
                    Pattern-Indexed DSA Tracker
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Stop counting raw problem totals. Organize practice by
                    algorithmic pattern, time-to-solve, and hint dependency so
                    you master reusable templates.
                  </p>
                </div>
                <span className="rounded border border-[#2563EB]/30 bg-[#2563EB]/10 px-2.5 py-1 font-mono text-xs text-[#60A5FA] tabular-nums">
                  142 verified
                </span>
              </div>

              <div className="mt-6 rounded-lg border border-white/[0.07] bg-[#070B13] p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Difficulty Distribution</span>
                  <span className="font-mono text-slate-300 tabular-nums">
                    44 Easy · 72 Med · 26 Hard
                  </span>
                </div>
                <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-white/[0.05]">
                  <div className="bg-[#14B8A6]" style={{ width: '31%' }} />
                  <div className="bg-[#3B82F6]" style={{ width: '51%' }} />
                  <div className="bg-slate-400" style={{ width: '18%' }} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    'Sliding Window · 91%',
                    'Monotonic Stack · 86%',
                    'Trees & LCA · 84%',
                    'DP on Grids · 73%',
                    'Union Find · 88%',
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-white/[0.07] bg-white/[0.02] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature 2: Core Skill Readiness Matrix */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:col-span-5">
              <div>
                <span className="font-mono text-[11px] text-slate-500">
                  02 / TECHNICAL DEPTH
                </span>
                <h3 className="mt-2 text-xl font-semibold text-white">
                  CS &amp; System Skill Matrix
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Benchmark OS, DBMS, Networking, and System Design readiness
                  alongside your coding prep.
                </p>
              </div>

              <div className="mt-6 space-y-3.5">
                {CORE_SKILLS_MATRIX.map((skill) => (
                  <div key={skill.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200">{skill.name}</span>
                      <span className="font-mono text-[11px] tabular-nums">
                        <span className="text-white">{skill.level}%</span>{' '}
                        <span className="text-[#14B8A6]">{skill.delta}</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Band B: 3 Heterogeneous Columns (Manifest / Timeline / Metric) */}
        <Reveal delay={90}>
          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            {/* Feature 3: Project & Portfolio Vault */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:col-span-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-500">
                    03 / PORTFOLIO VAULT
                  </span>
                  <GitBranch className="h-4 w-4 text-slate-500" />
                </div>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Project Proof &amp; Tradeoffs
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Keep architecture decisions, latency numbers, and STAR
                  stories attached to every shipped build.
                </p>
              </div>

              <div className="mt-5 rounded-lg border border-white/[0.07] bg-[#070B13] p-3.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-[#3B82F6]" />
                    realtime-collab-canvas
                  </span>
                  <span className="text-[#14B8A6]">Live</span>
                </div>
                <div className="mt-2.5 space-y-1 text-slate-500">
                  <div>• p99 sync latency: 38ms</div>
                  <div>• 5/5 interview bullets verified</div>
                </div>
              </div>
            </div>

            {/* Feature 4: Mock & Real Interview Log */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:col-span-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-500">
                    04 / INTERVIEW LOG
                  </span>
                  <Clock className="h-4 w-4 text-slate-500" />
                </div>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Round-by-Round Debriefs
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Capture interviewer signals, edge cases missed, and follow-up
                  drills immediately after every round.
                </p>
              </div>

              <ol className="mt-5 space-y-3 border-l border-white/[0.1] pl-3.5 text-xs">
                <li>
                  <div className="font-medium text-slate-200">
                    Technical Screen · Frontend
                  </div>
                  <div className="text-slate-500">
                    Debrief: Strong state model; tighten abort handling
                  </div>
                </li>
                <li>
                  <div className="font-medium text-slate-200">
                    Mock System Design · Rate Limiter
                  </div>
                  <div className="text-[#14B8A6]">
                    Action queued: Token bucket Redis tradeoff
                  </div>
                </li>
              </ol>
            </div>

            {/* Feature 5: Placement Readiness Index */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:col-span-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-500">
                    05 / TELEMETRY SCORE
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#3B82F6]" />
                </div>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Composite Readiness Index
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  A transparent, weighted signal across algorithms, CS theory,
                  projects, and timed mocks.
                </p>
              </div>

              <div className="mt-5 rounded-lg border border-white/[0.07] bg-[#070B13] p-4">
                <div className="flex items-baseline justify-between">
                  <div className="tabular-nums">
                    <span className="text-3xl font-semibold text-white">
                      84
                    </span>
                    <span className="ml-1 text-sm text-slate-500">/ 100</span>
                  </div>
                  <span className="font-mono text-xs text-[#14B8A6]">
                    Interview-ready
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-slate-400 tabular-nums">
                  <div>
                    <div className="text-slate-500">DSA</div>
                    <div className="text-slate-200">86%</div>
                  </div>
                  <div>
                    <div className="text-slate-500">CS</div>
                    <div className="text-slate-200">81%</div>
                  </div>
                  <div>
                    <div className="text-slate-500">PROJ</div>
                    <div className="text-slate-200">90%</div>
                  </div>
                  <div>
                    <div className="text-slate-500">MOCK</div>
                    <div className="text-slate-200">79%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Band C: 5 / 7 Interactive Split (Revision Queue + Pipeline) */}
        <Reveal delay={110}>
          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            {/* Feature 6: Spaced Repetition Queue (interactive!) */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-500">
                    06 / SPACED REVISION
                  </span>
                  <span className="font-mono text-[11px] text-[#3B82F6]">
                    Interactive
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-semibold text-white">
                  Automated Recall Queue
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Never forget a pattern two weeks after solving it. Re-test
                  flagged problems at 3, 7, and 14-day intervals.
                </p>
              </div>

              <div className="mt-5 space-y-2">
                {revisionItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleRevisionItem(item.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      item.done
                        ? 'border-[#14B8A6]/30 bg-[#14B8A6]/[0.06]'
                        : 'border-white/[0.07] bg-[#070B13] hover:border-white/[0.14]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          item.done
                            ? 'border-[#14B8A6] bg-[#14B8A6] text-[#070A10]'
                            : 'border-white/20 bg-transparent'
                        }`}
                      >
                        {item.done && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                      <span
                        className={`truncate text-xs font-medium ${
                          item.done
                            ? 'text-slate-400 line-through'
                            : 'text-slate-200'
                        }`}
                      >
                        {item.problem}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-slate-500">
                      {item.interval}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Feature 7: Application Pipeline */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-md">
                  <span className="font-mono text-[11px] text-slate-500">
                    07 / APPLICATION PIPELINE
                  </span>
                  <h3 className="mt-2 text-xl font-semibold text-white">
                    Structured Company Funnel
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Track referrals, OA deadlines, technical loops, and offer
                    timelines in one linear pipeline linked directly to your
                    role-specific prep notes.
                  </p>
                </div>
                <span className="rounded border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-slate-300 tabular-nums">
                  32 tracked roles
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {PIPELINE_STAGES.map((stage) => (
                  <div
                    key={stage.stage}
                    className="rounded-lg border border-white/[0.07] bg-[#070B13] p-3.5"
                  >
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      {stage.stage}
                    </div>
                    <div className="mt-2 text-2xl font-semibold text-white tabular-nums">
                      {stage.count}
                    </div>
                    <div
                      className={`mt-3 h-1 w-full rounded-full ${
                        stage.tone === 'teal'
                          ? 'bg-[#14B8A6]/70'
                          : stage.tone === 'blue'
                            ? 'bg-[#3B82F6]/70'
                            : 'bg-white/20'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Band D: Full-width Feature 8 — Deep-Work Cadence Strip */}
        <Reveal delay={130}>
          <div className="mt-5 flex flex-col justify-between gap-6 rounded-xl border border-white/[0.08] bg-[#0B101B] p-6 transition-colors duration-200 hover:border-white/[0.15] lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <span className="font-mono text-[11px] text-slate-500">
                08 / CONSISTENCY PLANNER
              </span>
              <h3 className="mt-2 text-xl font-semibold text-white">
                Sustainable Deep-Work Cadence
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Replace last-minute cramming with steady weekly study blocks.
                Track real focus hours and protect momentum through exam weeks
                and internship sprints.
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.07] bg-[#070B13] p-4">
              <div className="mb-2.5 flex items-center justify-between gap-6 font-mono text-[11px] text-slate-400">
                <span>12-Week Study Consistency</span>
                <span className="text-[#14B8A6] tabular-nums">
                  18.4 hrs / wk avg
                </span>
              </div>
              <div className="flex gap-1.5" aria-label="12 week cadence grid">
                {HEATMAP_WEEKS.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    {week.map((level, dIdx) => (
                      <span
                        key={dIdx}
                        className={`h-3 w-3 rounded-[2px] ${HEAT_CELL_CLASS[level]}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
