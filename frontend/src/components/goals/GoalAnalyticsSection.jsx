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

const TOOLTIP_STYLE = {
  backgroundColor: '#0A0F1A',
  borderColor: 'rgba(255,255,255,0.12)',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#F8FAFC',
}

function ChartCard({ eyebrow, title, subtitle, children }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            {eyebrow}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p>
          )}
        </div>
        <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-400">
          Local Calc
        </span>
      </div>
      {children}
    </div>
  )
}

export function GoalAnalyticsSection({ analytics }) {
  const {
    overview,
    statusDistribution,
    categoryDistribution,
    typeDistribution,
    activityTrend,
  } = analytics

  const nonZeroStatuses = statusDistribution.filter((s) => s.count > 0)
  const hasGoals = overview.totalGoals > 0

  return (
    <section aria-labelledby="goals-analytics-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
            Goal Analytics
          </p>
          <h2
            id="goals-analytics-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            Distribution, Completion Progress &amp; Activity Trends
          </h2>
        </div>
        <p className="font-mono text-[11px] text-slate-400">
          Calculated live from localStorage records
        </p>
      </div>

      {/* D. Completion Progress & F. Upcoming Deadlines Summary Strip */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 lg:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            D · Completion Progress Summary
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">
            Overall Goal Completion vs Individual Average
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Overall completion aggregates progress across every goal; each
            individual goal&apos;s completion percentage tracks only its own
            target ratio.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
              <p className="font-mono text-[10px] uppercase text-slate-500">
                Overall %
              </p>
              <p className="mt-1.5 text-xl font-semibold text-[#3B82F6] tabular-nums">
                {overview.overallCompletionPercentage}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
              <p className="font-mono text-[10px] uppercase text-slate-500">
                Avg Individual %
              </p>
              <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
                {overview.overallCompletionPercentage}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
              <p className="font-mono text-[10px] uppercase text-slate-500">
                Completed Goals
              </p>
              <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
                {overview.completedCount}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
              <p className="font-mono text-[10px] uppercase text-slate-500">
                Remaining Goals
              </p>
              <p className="mt-1.5 text-xl font-semibold text-slate-300 tabular-nums">
                {overview.remainingGoalsCount}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 lg:col-span-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
            F · Deadline Horizon Summary
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">
            Approaching, Overdue &amp; Completed
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Approaching deadlines include incomplete goals due within the next
            3 days.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3.5 text-center">
              <p className="font-mono text-[10px] uppercase text-amber-300">
                Approaching
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-white tabular-nums">
                {overview.approachingDeadlinesCount}
              </p>
            </div>
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-3.5 text-center">
              <p className="font-mono text-[10px] uppercase text-rose-300">
                Overdue
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-rose-300 tabular-nums">
                {overview.overdueCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#14B8A6]/25 bg-[#14B8A6]/10 p-3.5 text-center">
              <p className="font-mono text-[10px] uppercase text-[#14B8A6]">
                Completed
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-[#14B8A6] tabular-nums">
                {overview.completedCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 1: A. Status Donut Chart & B. Category Distribution */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChartCard
            eyebrow="A · Status Split"
            title="Goal Status Distribution"
          >
            {!hasGoals ? (
              <div className="flex h-60 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add goals to view status distribution.
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={nonZeroStatuses}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={76}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {nonZeroStatuses.map((entry) => (
                          <Cell key={entry.status} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3 font-mono text-[11px]">
                  {statusDistribution.map((entry) => (
                    <div
                      key={entry.status}
                      className="flex items-center justify-between gap-2 text-slate-300"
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
          </ChartCard>
        </div>

        <div className="lg:col-span-7">
          <ChartCard
            eyebrow="B · Category Coverage"
            title="Goal Category Distribution"
          >
            {!hasGoals ? (
              <div className="flex h-60 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add goals to compare category distribution.
              </div>
            ) : (
              <div className="h-64 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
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
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      dataKey="count"
                      name="Total Goals"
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
          </ChartCard>
        </div>
      </div>

      {/* Charts Row 2: C. Goal Type Distribution & E. Timestamp-based Activity Trend */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChartCard
            eyebrow="C · Cadence Horizon"
            title="Goal Type Distribution (Daily, Weekly, Monthly)"
          >
            {!hasGoals ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add goals to view cadence breakdown.
              </div>
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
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
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      dataKey="count"
                      name="Total Goals"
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
          </ChartCard>
        </div>

        <div className="lg:col-span-7">
          <ChartCard
            eyebrow="E · Timestamp Activity"
            title="Goal Update & Activity Trend (Last 7 Days)"
            subtitle="Based strictly on stored created/updated timestamps; historical progress log events are not fabricated."
          >
            {!hasGoals ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add or update goals to plot timestamp activity.
              </div>
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activityTrend}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="goalCreatedFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="goalUpdatedFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.32} />
                        <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      type="monotone"
                      dataKey="created"
                      name="Created"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      fill="url(#goalCreatedFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="updated"
                      name="Updated"
                      stroke="#14B8A6"
                      strokeWidth={2}
                      fill="url(#goalUpdatedFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>
      </div>
    </section>
  )
}
