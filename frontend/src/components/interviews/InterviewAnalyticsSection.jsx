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
import { Calendar } from 'lucide-react'
import { ANALYTICS_TOOLTIP_STYLE } from '../analytics/chartTheme'

function ChartCard({ eyebrow, title, children }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            {eyebrow}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">{title}</h3>
        </div>
        <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-400">
          Local Calc
        </span>
      </div>
      {children}
    </div>
  )
}

export function InterviewAnalyticsSection({ analytics, onSelectInterview }) {
  const {
    overview,
    statusDistribution,
    typeDistribution,
    categoryDistribution,
    scoreTrend,
    recentInterviews,
  } = analytics

  const hasInterviews = overview.total > 0
  const nonZeroStatuses = statusDistribution.filter((s) => s.count > 0)

  return (
    <section aria-labelledby="interview-analytics-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
            Interview Telemetry
          </p>
          <h2
            id="interview-analytics-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            Interview Distribution, Score Trend &amp; History
          </h2>
        </div>
        <p className="font-mono text-[11px] text-slate-400">
          Score metrics include completed rounds with valid scores (0–100) only
        </p>
      </div>

      {/* Row 1: Status Donut & Score Trend */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChartCard
            eyebrow="01 · Status Split"
            title="Interview Status Distribution"
          >
            {!hasInterviews ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add mock interviews to view status distribution.
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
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
                <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-2.5 font-mono text-[10px]">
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
          </ChartCard>
        </div>

        <div className="lg:col-span-7">
          <ChartCard
            eyebrow="02 · Performance Trajectory"
            title="Completed Interview Score Trend"
          >
            {scoreTrend.length === 0 ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Complete a mock interview with a score to plot the score trend.
              </div>
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={scoreTrend}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="intScoreFill" x1="0" y1="0" x2="0" y2="1">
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
                      tick={{ fill: '#64748B', fontSize: 10 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={ANALYTICS_TOOLTIP_STYLE}
                      formatter={(value, _name, item) => [
                        `${value} / 100`,
                        `${item?.payload?.company || ''} · ${item?.payload?.title || 'Score'}`,
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      name="Score"
                      stroke="#14B8A6"
                      strokeWidth={2}
                      fill="url(#intScoreFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Row 2: Type Distribution & Category Distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          eyebrow="03 · Round Format"
          title="Interview Type Distribution"
        >
          {!hasInterviews ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
              No interview records to group by type.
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
                    tick={{ fill: '#CBD5E1', fontSize: 10 }}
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
        </ChartCard>

        <ChartCard
          eyebrow="04 · Focus Areas"
          title="Interview Category Distribution"
        >
          {!hasInterviews ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
              No interview records to group by category.
            </div>
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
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
                    tick={{ fill: '#CBD5E1', fontSize: 10 }}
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
                    barSize={20}
                  />
                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill="#14B8A6"
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Recent Interviews */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Recent Activity
            </p>
            <h3 className="mt-1 text-sm font-semibold text-white">
              Recent Interviews
            </h3>
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            Latest 5 rounds
          </span>
        </div>

        {recentInterviews.length === 0 ? (
          <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-6 text-center text-xs text-slate-500">
            No mock interviews logged yet.
          </div>
        ) : (
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentInterviews.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectInterview(item)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#080C15] px-4 py-3 text-left transition-colors hover:border-white/[0.16] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {item.companyName} · {item.type}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 tabular-nums">
                      <Calendar className="h-3 w-3" />
                      {item.interviewDate}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <div className="text-xs font-semibold text-[#14B8A6]">
                      {item.score !== null && item.score !== undefined
                        ? `${item.score}%`
                        : item.status}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {item.status}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
