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

const TOOLTIP_ITEM_STYLE = { color: '#F8FAFC' }
const TOOLTIP_LABEL_STYLE = { color: '#94A3B8', marginBottom: '2px' }

function ChartCard({ eyebrow, title, subtitle, children }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            {eyebrow}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">{title}</h3>
          {subtitle && (
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        <span className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2 py-0.5 font-mono text-[10px] text-[#14B8A6]">
          Live API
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
    typeDistribution,
    activityTrend,
    upcomingDeadlines = [],
    recentProgressUpdates = [],
  } = analytics

  const nonZeroStatuses = statusDistribution.filter((s) => s.count > 0)
  const hasGoals = overview.totalGoals > 0
  const remainingGoals = Math.max(
    0,
    overview.totalGoals - overview.completedCount,
  )
  const approachingCount = upcomingDeadlines.filter(
    (g) => g.isApproaching,
  ).length

  return (
    <section aria-labelledby="goals-analytics-heading" className="space-y-6">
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

      {/* Completion Progress & Deadline Horizon Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 lg:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            D · Completion Progress Summary
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">
            Goal Completion Snapshot
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Mean completion across all active and completed preparation goals.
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
                In Progress
              </p>
              <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
                {overview.inProgressCount}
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
                {remainingGoals}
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
            Approaching deadlines include incomplete goals due within 3 days.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3.5 text-center">
              <p className="font-mono text-[10px] uppercase text-amber-300">
                Approaching
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-white tabular-nums">
                {approachingCount}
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

      {/* Charts Row 1: Status Donut & Goal Type Distribution */}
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
            eyebrow="B · Cadence Horizon"
            title="Goal Cadence Distribution (Daily, Weekly, Monthly)"
          >
            {!hasGoals ? (
              <div className="flex h-60 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add goals to view cadence breakdown.
              </div>
            ) : (
              <div className="h-64 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={typeDistribution}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                    style={{ backgroundColor: 'transparent' }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                      fill="none"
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
                    <Tooltip
                      cursor={false}
                      contentStyle={TOOLTIP_STYLE}
                      itemStyle={TOOLTIP_ITEM_STYLE}
                      labelStyle={TOOLTIP_LABEL_STYLE}
                    />
                    <Bar
                      dataKey="count"
                      name="Total Goals"
                      fill="#2563EB"
                      radius={[4, 4, 0, 0]}
                      barSize={28}
                      activeBar={false}
                      background={false}
                    />
                    <Bar
                      dataKey="completed"
                      name="Completed"
                      fill="#14B8A6"
                      radius={[4, 4, 0, 0]}
                      barSize={28}
                      activeBar={false}
                      background={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Row 2: Weekly Progress History Trend & Recent Progress Logs */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartCard
            eyebrow="C · Progress Activity"
            title="Weekly Progress Logs & Net Increments"
            subtitle="Computed from goal_progress_history records across the last 8 weeks."
          >
            {activityTrend.length === 0 ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Log progress updates to plot weekly activity.
              </div>
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activityTrend}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="goalNetFill" x1="0" y1="0" x2="0" y2="1">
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
                      dataKey="netProgress"
                      name="Net Progress"
                      stroke="#14B8A6"
                      strokeWidth={2}
                      fill="url(#goalNetFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 lg:col-span-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            E · Audit Trail
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">
            Recent Progress Updates
          </h3>
          {recentProgressUpdates.length === 0 ? (
            <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#080C15] p-6 text-center text-xs text-slate-500">
              No progress increments logged yet.
            </div>
          ) : (
            <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
              {recentProgressUpdates.slice(0, 6).map((entry) => (
                <li
                  key={entry.progress_id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#080C15] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {entry.goal_title || `Goal #${entry.goal_id}`}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {entry.notes || 'Progress update'}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#14B8A6] tabular-nums">
                    {entry.progress_increment > 0
                      ? `+${entry.progress_increment}`
                      : entry.progress_increment}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
