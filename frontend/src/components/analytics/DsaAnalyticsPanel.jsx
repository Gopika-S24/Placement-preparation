import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, Code2, ExternalLink } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ANALYTICS_TOOLTIP_STYLE } from './chartTheme'
import {
  AnalyticsChartCard,
  AnalyticsEmptyChart,
} from './AnalyticsChartCard'

const DIFFICULTY_COLORS = {
  Easy: '#14B8A6',
  Medium: '#3B82F6',
  Hard: '#8B5CF6',
}

export function DsaAnalyticsPanel({ dsa, provenance }) {
  const [activityHorizon, setActivityHorizon] = useState('weekly')

  const {
    overview,
    difficultyDistribution,
    platformDistribution,
    topicDistribution,
    weeklyActivity,
    monthlyActivity,
    recentlySolved,
  } = dsa

  const solvedDifficultyData = difficultyDistribution.filter((d) => d.solved > 0)
  const hasProblems = overview.total > 0
  const hasSolved = overview.solved > 0
  const activitySeries =
    activityHorizon === 'weekly' ? weeklyActivity : monthlyActivity

  return (
    <section
      aria-labelledby="analytics-dsa-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-[#3B82F6]" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              DSA Tracker Analytics
            </span>
            {provenance?.sampleCount > 0 && (
              <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                Includes {provenance.sampleCount} sample
              </span>
            )}
          </div>
          <h2
            id="analytics-dsa-heading"
            className="mt-1.5 text-lg font-semibold text-white"
          >
            DSA Problem-Solving Telemetry
          </h2>
        </div>

        <Link
          to="/dsa"
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
        >
          <span>Open DSA Tracker</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Metrics Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Total Solved
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.solved}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
            of {overview.total} tracked
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Easy Solved
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.easySolved}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#14B8A6] tabular-nums">
            of {overview.easyTotal} Easy
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Medium Solved
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.mediumSolved}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#60A5FA] tabular-nums">
            of {overview.mediumTotal} Medium
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Hard Solved
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.hardSolved}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-violet-400 tabular-nums">
            of {overview.hardTotal} Hard
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Active Streak
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.currentStreak}d
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
            {overview.solvedThisWeek} solved last 7d
          </p>
        </div>
      </div>

      {/* Charts Row 1: 1. Difficulty Donut & 2. Topic-wise Solved Bar Chart */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <AnalyticsChartCard
            eyebrow="01 · Difficulty Donut"
            title="Solved Problems by Difficulty"
          >
            {!hasSolved ? (
              <AnalyticsEmptyChart message="No solved DSA problems in this date range." />
            ) : (
              <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={solvedDifficultyData}
                        dataKey="solved"
                        nameKey="difficulty"
                        cx="50%"
                        cy="50%"
                        innerRadius={44}
                        outerRadius={70}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {solvedDifficultyData.map((entry) => (
                          <Cell
                            key={entry.difficulty}
                            fill={
                              DIFFICULTY_COLORS[entry.difficulty] || '#3B82F6'
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-2.5 font-mono text-[11px]">
                  {difficultyDistribution.map((entry) => (
                    <div
                      key={entry.difficulty}
                      className="flex items-center justify-between gap-1 text-slate-300"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              DIFFICULTY_COLORS[entry.difficulty] || '#3B82F6',
                          }}
                        />
                        {entry.difficulty}
                      </span>
                      <span className="text-white tabular-nums">
                        {entry.solved}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </AnalyticsChartCard>
        </div>

        <div className="lg:col-span-7">
          <AnalyticsChartCard
            eyebrow="02 · Topic Mastery"
            title="Topic-wise Solved Problems"
          >
            {topicDistribution.length === 0 ? (
              <AnalyticsEmptyChart message="No DSA topic records in this date range." />
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topicDistribution.slice(0, 8)}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="topic"
                      width={122}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    <Bar
                      dataKey="total"
                      name="Tracked"
                      fill="#1E3A8A"
                      radius={[0, 4, 4, 0]}
                      barSize={11}
                    />
                    <Bar
                      dataKey="solved"
                      name="Solved"
                      fill="#14B8A6"
                      radius={[0, 4, 4, 0]}
                      barSize={11}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </AnalyticsChartCard>
        </div>
      </div>

      {/* Charts Row 2: 3. Weekly/Monthly Activity & 4. Platform Distribution */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <AnalyticsChartCard
            eyebrow="03 · Solving Cadence"
            title="Weekly / Monthly Solving Activity"
            headerRight={
              <div
                role="group"
                aria-label="DSA activity horizon"
                className="inline-flex rounded-md border border-white/[0.1] bg-[#0B101C] p-0.5"
              >
                {['weekly', 'monthly'].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setActivityHorizon(h)}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] capitalize transition-colors cursor-pointer ${
                      activityHorizon === h
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            }
          >
            {!hasSolved ? (
              <AnalyticsEmptyChart message="No solved DSA timestamps in this window." />
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activitySeries}
                    margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="anDsaActFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.32} />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey={activityHorizon === 'weekly' ? 'week' : 'month'}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 10 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    <Area
                      type="monotone"
                      dataKey="solved"
                      name="Solved"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      fill="url(#anDsaActFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </AnalyticsChartCard>
        </div>

        <div className="lg:col-span-6">
          <AnalyticsChartCard
            eyebrow="04 · Platform Split"
            title="Platform-wise Problem Distribution"
          >
            {!hasProblems ? (
              <AnalyticsEmptyChart message="No DSA problems in this date range." />
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={platformDistribution}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="platform"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    <Bar
                      dataKey="total"
                      name="Tracked"
                      fill="#1E3A8A"
                      radius={[4, 4, 0, 0]}
                      barSize={24}
                    />
                    <Bar
                      dataKey="solved"
                      name="Solved"
                      fill="#3B82F6"
                      radius={[4, 4, 0, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </AnalyticsChartCard>
        </div>
      </div>

      {/* Topic Progress & Recently Solved */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-4 sm:p-5 lg:col-span-6">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            Topic-wise Progress
          </p>
          {topicDistribution.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No topic progress available in this date range.
            </p>
          ) : (
            <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto pr-1">
              {topicDistribution.map((t) => (
                <div key={t.topic}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200">{t.topic}</span>
                    <span className="font-mono text-[11px] text-[#14B8A6] tabular-nums">
                      {t.solved}/{t.total} ({t.progress}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                      style={{ width: `${t.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-4 sm:p-5 lg:col-span-6">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
            Recently Solved Problems
          </p>
          {recentlySolved.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No solved DSA problems recorded in this date window.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {recentlySolved.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0B101C] px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]" />
                    <span className="truncate font-medium text-white">
                      {p.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-slate-400 tabular-nums">
                    <span>{p.difficulty}</span>
                    <span>{p.solvingDate || '—'}</span>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${p.title}`}
                        className="text-slate-400 hover:text-[#60A5FA]"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
