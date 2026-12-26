import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertCircle, Calendar } from 'lucide-react'
import { ANALYTICS_TOOLTIP_STYLE } from '../analytics/chartTheme'

const TOOLTIP_ITEM_STYLE = { color: '#F8FAFC' }
const TOOLTIP_LABEL_STYLE = { color: '#94A3B8', marginBottom: '2px' }

function ChartCard({ eyebrow, title, children }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 select-none">
      <div className="mb-4">
        <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
          {eyebrow}
        </p>
        <h3 className="mt-1 text-sm font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  )
}

export function InterviewAnalyticsSection({
  analytics,
  onSelectInterview,
  showRecentInterviews = true,
}) {
  const {
    overview,
    dimensionBreakdown,
    scoreTrend,
    typeDistribution,
    companyDistribution,
    recentInterviews,
    areasRequiringImprovement,
  } = analytics

  const hasInterviews = overview.total > 0

  return (
    <section aria-labelledby="interview-analytics-heading" className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
          Performance Insights
        </p>
        <h2
          id="interview-analytics-heading"
          className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-xl"
        >
          Dimension Breakdown, Score Trend &amp; History
        </h2>
      </div>

      {/* Row 1: Evaluation Rubric Averages & Overall Score Trend */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChartCard
            eyebrow="01 · Rubric Averages"
            title="Score by Evaluation Dimension"
          >
            {!hasInterviews ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add mock interviews to view rubric averages.
              </div>
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    accessibilityLayer={false}
                    data={dimensionBreakdown}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="dimension"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 10 }}
                    />
                    <YAxis
                      domain={[0, 10]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip
                      cursor={false}
                      contentStyle={ANALYTICS_TOOLTIP_STYLE}
                      itemStyle={TOOLTIP_ITEM_STYLE}
                      labelStyle={TOOLTIP_LABEL_STYLE}
                      formatter={(val) => [`${val} / 10`, 'Average']}
                    />
                    <Bar
                      dataKey="score"
                      fill="#14B8A6"
                      radius={[4, 4, 0, 0]}
                      barSize={28}
                      activeBar={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        <div className="lg:col-span-7">
          <ChartCard
            eyebrow="02 · Performance Trajectory"
            title="Overall Score Trend Over Time"
          >
            {scoreTrend.length === 0 ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Log mock interviews to plot your overall score trend.
              </div>
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    accessibilityLayer={false}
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
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 10 }}
                    />
                    <YAxis
                      domain={[0, 10]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip
                      cursor={{
                        stroke: 'rgba(20, 184, 166, 0.35)',
                        strokeWidth: 1,
                      }}
                      contentStyle={ANALYTICS_TOOLTIP_STYLE}
                      itemStyle={TOOLTIP_ITEM_STYLE}
                      labelStyle={TOOLTIP_LABEL_STYLE}
                      formatter={(val) => [`${val} / 10`, 'Overall Score']}
                    />
                    <Area
                      type="monotone"
                      dataKey="overallScore"
                      stroke="#14B8A6"
                      strokeWidth={2}
                      fill="url(#intScoreFill)"
                      activeDot={{ r: 5, fill: '#14B8A6', stroke: '#070B13', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Row 2: Type Distribution & Company Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          eyebrow="03 · Round Format"
          title="Interview Type Distribution"
        >
          {typeDistribution.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
              No interview records to group by type.
            </div>
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  accessibilityLayer={false}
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
                  <Tooltip
                    cursor={false}
                    contentStyle={ANALYTICS_TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                  />
                  <Bar
                    dataKey="count"
                    name="Interviews"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    barSize={24}
                    activeBar={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          eyebrow="04 · Company Breakdown"
          title="Company-wise Interview Count"
        >
          {companyDistribution.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
              No company records yet.
            </div>
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  accessibilityLayer={false}
                  data={companyDistribution}
                  margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="company"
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
                  <Tooltip
                    cursor={false}
                    contentStyle={ANALYTICS_TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                  />
                  <Bar
                    dataKey="count"
                    name="Interviews"
                    fill="#2563EB"
                    radius={[4, 4, 0, 0]}
                    barSize={24}
                    activeBar={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Improvement Highlights */}
      {areasRequiringImprovement?.lowDimensions?.length > 0 && (
        <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.05] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-400" />
            <span>Dimensions Below Target (&lt; 7.0 / 10)</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {areasRequiringImprovement.lowDimensions.map((dim) => (
              <span
                key={dim.dimension}
                className="rounded-md border border-amber-400/30 bg-[#0B101C] px-3 py-1 font-mono text-xs text-amber-200 tabular-nums"
              >
                {dim.label}: {dim.average_score} / 10
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Interviews */}
      {showRecentInterviews && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Recent Activity
              </p>
              <h3 className="mt-1 text-sm font-semibold text-white">
                Recent Mock Interviews
              </h3>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              Latest {recentInterviews.length} rounds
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
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#080C15] px-4 py-3 text-left transition-colors hover:border-white/[0.16] focus:outline-none active:bg-[#080C15] select-none cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {item.companyName}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {item.type}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {item.interviewDate}
                      </p>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className="text-xs font-semibold text-[#14B8A6]">
                        {item.overallScore} / 10
                      </div>
                      <div className="text-[10px] text-slate-400">Overall</div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
