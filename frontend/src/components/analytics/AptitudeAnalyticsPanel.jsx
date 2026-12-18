import { Link } from 'react-router-dom'
import { ArrowUpRight, BrainCircuit } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

export function AptitudeAnalyticsPanel({ aptitude, provenance }) {
  const { overview, categoryStats, questionBreakdown, marksTrend } = aptitude
  const hasTests = overview.totalTests > 0
  const correctVsIncorrect = questionBreakdown.filter(
    (q) => q.label === 'Correct' || q.label === 'Incorrect',
  )

  return (
    <section
      aria-labelledby="analytics-aptitude-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-[#3B82F6]" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Aptitude Analytics
            </span>
            {provenance?.sampleCount > 0 && (
              <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                Includes {provenance.sampleCount} sample
              </span>
            )}
          </div>
          <h2
            id="analytics-aptitude-heading"
            className="mt-1.5 text-lg font-semibold text-white"
          >
            Aptitude Accuracy &amp; Marks Trends
          </h2>
        </div>

        <Link
          to="/aptitude"
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
        >
          <span>Open Aptitude</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 7 Metrics Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Total Tests
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.totalTests}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Attempted Qs
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.totalQuestionsAttempted}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Total Correct
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.totalCorrect}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Total Incorrect
          </p>
          <p className="mt-1.5 text-xl font-semibold text-rose-400 tabular-nums">
            {overview.totalIncorrect}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Overall Accuracy
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#3B82F6] tabular-nums">
            {hasTests ? `${overview.overallAccuracy.toFixed(1)}%` : '—'}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            Combined Qs ratio
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Average Marks
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {hasTests ? overview.averageMarks : '—'}
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Highest Score
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {hasTests ? overview.highestScore : '—'}
            {hasTests && overview.highestScoreTotal > 0 && (
              <span className="ml-1 text-xs font-normal text-slate-500">
                /{overview.highestScoreTotal}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* 4 Charts (2x2 Grid) */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <AnalyticsChartCard
          eyebrow="01 · Category Accuracy"
          title="Category-wise Accuracy (%)"
        >
          {!hasTests ? (
            <AnalyticsEmptyChart message="No aptitude tests in this date window." />
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryStats}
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
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={ANALYTICS_TOOLTIP_STYLE}
                    formatter={(value) => [`${value}%`, 'Category Accuracy']}
                  />
                  <Bar
                    dataKey="accuracy"
                    name="Accuracy (%)"
                    fill="#14B8A6"
                    radius={[4, 4, 0, 0]}
                    barSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsChartCard>

        <AnalyticsChartCard
          eyebrow="02 · Score Trajectory"
          title="Test Performance Trend (Obtained Marks)"
        >
          {marksTrend.length === 0 ? (
            <AnalyticsEmptyChart message="No aptitude test dates in this date window." />
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={marksTrend}
                  margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="anAptTrendFill" x1="0" y1="0" x2="0" y2="1">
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
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={ANALYTICS_TOOLTIP_STYLE}
                    formatter={(value, _name, item) => [
                      `${value} / ${item?.payload?.totalMarks ?? ''}`,
                      item?.payload?.title || 'Obtained Marks',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="obtainedMarks"
                    name="Obtained Marks"
                    stroke="#14B8A6"
                    strokeWidth={2}
                    fill="url(#anAptTrendFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsChartCard>

        <AnalyticsChartCard
          eyebrow="03 · Answer Comparison"
          title="Correct vs Incorrect Questions"
        >
          {!hasTests ? (
            <AnalyticsEmptyChart message="No aptitude questions recorded in this window." />
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={correctVsIncorrect}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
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
                    name="Questions"
                    radius={[4, 4, 0, 0]}
                    barSize={36}
                  >
                    {correctVsIncorrect.map((item) => (
                      <Cell key={item.label} fill={item.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsChartCard>

        <AnalyticsChartCard
          eyebrow="04 · Test Distribution"
          title="Aptitude Category Distribution"
        >
          {!hasTests ? (
            <AnalyticsEmptyChart message="No aptitude tests in this date window." />
          ) : (
            <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryStats}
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
                    dataKey="testsCount"
                    name="Tests Taken"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    barSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AnalyticsChartCard>
      </div>
    </section>
  )
}
