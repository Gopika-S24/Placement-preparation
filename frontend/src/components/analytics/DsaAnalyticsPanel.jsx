import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Code2 } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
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
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Easy Solved
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.easySolved}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Medium Solved
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.mediumSolved}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Hard Solved
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.hardSolved}
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Active Streak
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.currentStreak}d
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
                    margin={{ top: 4, right: 60, left: 8, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      horizontal={false}
                      fill="none"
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
                    <Tooltip
                      cursor={false}
                      contentStyle={ANALYTICS_TOOLTIP_STYLE}
                      itemStyle={{ color: '#F8FAFC' }}
                      labelStyle={{ color: '#94A3B8', marginBottom: '2px' }}
                      formatter={(value) => [`${value} solved`, 'Solved']}
                    />
                    <Bar
                      dataKey="solved"
                      name="Solved"
                      fill="#14B8A6"
                      radius={[0, 4, 4, 0]}
                      barSize={16}
                      activeBar={false}
                    >
                      <LabelList
                        dataKey="solved"
                        position="right"
                        formatter={(value) => `${value} solved`}
                        style={{ fill: '#CBD5E1', fontSize: 11 }}
                      />
                    </Bar>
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
    </section>
  )
}
