import { Link } from 'react-router-dom'
import { ArrowUpRight, Target } from 'lucide-react'
import {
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

export function GoalsAnalyticsPanel({ goals, provenance }) {
  const {
    overview,
    statusDistribution,
    categoryDistribution,
    typeDistribution,
  } = goals

  const nonZeroStatuses = statusDistribution.filter((s) => s.count > 0)
  const hasGoals = overview.totalGoals > 0

  return (
    <section
      aria-labelledby="analytics-goals-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Target className="h-4 w-4 text-[#3B82F6]" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Goals Analytics
            </span>
            {provenance?.sampleCount > 0 && (
              <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                Includes {provenance.sampleCount} sample
              </span>
            )}
          </div>
          <h2
            id="analytics-goals-heading"
            className="mt-1.5 text-lg font-semibold text-white"
          >
            Goal Execution &amp; Deadline Status
          </h2>
        </div>

        <Link
          to="/goals"
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
        >
          <span>Open Goals</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 6 Metrics Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Total Goals
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.totalGoals}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Completed
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.completedCount}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            In Progress
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#60A5FA] tabular-nums">
            {overview.inProgressCount}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Not Started
          </p>
          <p className="mt-1.5 text-xl font-semibold text-slate-300 tabular-nums">
            {overview.notStartedCount}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Overdue
          </p>
          <p className="mt-1.5 text-xl font-semibold text-rose-400 tabular-nums">
            {overview.overdueCount}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Overall %
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#3B82F6] tabular-nums">
            {overview.overallCompletionPercentage}%
          </p>
        </div>
      </div>

      {/* 4 Charts (2x2 Grid) */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <AnalyticsChartCard
          eyebrow="01 · Status Split"
          title="Goal Status Distribution"
        >
          {!hasGoals ? (
            <AnalyticsEmptyChart message="No goals recorded in this date window." />
          ) : (
            <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={nonZeroStatuses}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {nonZeroStatuses.map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-2.5 font-mono text-[10px]">
                {statusDistribution.map((entry) => (
                  <div
                    key={entry.status}
                    className="flex items-center justify-between text-slate-300"
                  >
                    <span className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: entry.color }}
                      />
                      {entry.status}
                    </span>
                    <span className="text-white tabular-nums">
                      {entry.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AnalyticsChartCard>

        <AnalyticsChartCard
          eyebrow="02 · Category Split"
          title="Goal Category Distribution"
        >
          {!hasGoals ? (
            <AnalyticsEmptyChart message="No goals recorded in this date window." />
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryDistribution}
                  margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="shortLabel"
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
                    dataKey="count"
                    name="Total"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                  />
                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill="#14B8A6"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsChartCard>

        <AnalyticsChartCard
          eyebrow="03 · Horizon Cadence"
          title="Goal Type Distribution (Daily, Weekly, Monthly)"
        >
          {!hasGoals ? (
            <AnalyticsEmptyChart message="No goals recorded in this date window." />
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={typeDistribution}
                  margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="type"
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
                    dataKey="count"
                    name="Total"
                    fill="#2563EB"
                    radius={[4, 4, 0, 0]}
                    barSize={28}
                  />
                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill="#14B8A6"
                    radius={[4, 4, 0, 0]}
                    barSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsChartCard>

        <AnalyticsChartCard
          eyebrow="04 · Completion Overview"
          title="Goal Completion Overview"
        >
          <div className="space-y-3">
            <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">
                  Overall Average Completion
                </span>
                <span className="font-mono font-semibold text-[#14B8A6] tabular-nums">
                  {overview.overallCompletionPercentage}%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                  style={{ width: `${overview.overallCompletionPercentage}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-[10px] text-slate-500">
                Mean of individual goal completion percentages across{' '}
                {overview.totalGoals} goals
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <p className="font-mono text-[10px] uppercase text-slate-500">
                  Remaining
                </p>
                <p className="mt-1 text-lg font-semibold text-white tabular-nums">
                  {overview.remainingGoalsCount}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <p className="font-mono text-[10px] uppercase text-amber-300">
                  Due ≤3d
                </p>
                <p className="mt-1 text-lg font-semibold text-amber-300 tabular-nums">
                  {overview.approachingDeadlinesCount}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <p className="font-mono text-[10px] uppercase text-rose-300">
                  Overdue
                </p>
                <p className="mt-1 text-lg font-semibold text-rose-400 tabular-nums">
                  {overview.overdueCount}
                </p>
              </div>
            </div>
          </div>
        </AnalyticsChartCard>
      </div>
    </section>
  )
}
