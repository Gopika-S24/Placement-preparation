import { useState } from 'react'
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Info,
} from 'lucide-react'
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

const TOOLTIP_STYLE = {
  backgroundColor: '#0A0F1A',
  borderColor: 'rgba(255,255,255,0.12)',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#F8FAFC',
}

function ChartCard({ eyebrow, title, headerRight, children }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            {eyebrow}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">{title}</h3>
        </div>
        {headerRight || (
          <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-400">
            Local Calc
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

export function AptitudeAnalyticsSection({ analytics, onSelectTest }) {
  const [activityPeriod, setActivityPeriod] = useState('weekly')

  const {
    overview,
    categoryStats,
    questionBreakdown,
    weeklyActivity,
    monthlyActivity,
    marksTrend,
    recentTests,
    improvementInsights,
  } = analytics

  const activeActivitySeries =
    activityPeriod === 'weekly' ? weeklyActivity : monthlyActivity

  return (
    <section aria-labelledby="aptitude-analytics-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
            Performance Analytics
          </p>
          <h2
            id="aptitude-analytics-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            Category Benchmarks, Trends &amp; Insights
          </h2>
        </div>
        <p className="font-mono text-[11px] text-slate-400">
          Overall accuracy ({overview.overallAccuracy.toFixed(1)}%) calculated
          from combined attempted questions
        </p>
      </div>

      {/* Category-wise Performance Comparison Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {categoryStats.map((cat) => (
          <div
            key={cat.category}
            className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-semibold text-white">
                {cat.category}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                {cat.testsCount} {cat.testsCount === 1 ? 'test' : 'tests'}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between tabular-nums">
              <span className="text-xl font-semibold text-[#14B8A6]">
                {cat.testsCount > 0 ? `${cat.accuracy.toFixed(1)}%` : '—'}
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                Avg {cat.testsCount > 0 ? cat.averageMarks : '—'} pts
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                style={{ width: `${cat.testsCount > 0 ? cat.accuracy : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Row 1: 1. Category Distribution & 2. Accuracy Comparison */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          eyebrow="01 · Volume by Category"
          title="Category Distribution (Tests Taken)"
        >
          <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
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
                <Tooltip contentStyle={TOOLTIP_STYLE} />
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
        </ChartCard>

        <ChartCard
          eyebrow="02 · Accuracy by Category"
          title="Accuracy Comparison (%)"
        >
          <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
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
                  contentStyle={TOOLTIP_STYLE}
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
        </ChartCard>
      </div>

      {/* Row 2: 3. Question Breakdown, 4. Weekly/Monthly Activity & 5. Marks Trend */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ChartCard
            eyebrow="03 · Answer Outcome"
            title="Question Breakdown"
          >
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={questionBreakdown}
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
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="count"
                    name="Questions"
                    radius={[4, 4, 0, 0]}
                    barSize={28}
                  >
                    {questionBreakdown.map((item) => (
                      <Cell key={item.label} fill={item.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-4">
          <ChartCard
            eyebrow="04 · Practice Cadence"
            title="Tests Taken Over Time"
            headerRight={
              <div
                role="group"
                aria-label="Activity timeframe"
                className="inline-flex rounded-md border border-white/[0.1] bg-[#080C15] p-0.5"
              >
                {['weekly', 'monthly'].map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setActivityPeriod(period)}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] capitalize transition-colors cursor-pointer ${
                      activityPeriod === period
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            }
          >
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeActivitySeries}
                  margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="period"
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
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="tests"
                    name="Tests Taken"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-4">
          <ChartCard
            eyebrow="05 · Score Trajectory"
            title="Marks Trend Across Dates"
          >
            {marksTrend.length === 0 ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Log tests to plot marks trend.
              </div>
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={marksTrend}
                    margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="aptMarksFill" x1="0" y1="0" x2="0" y2="1">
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
                      contentStyle={TOOLTIP_STYLE}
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
                      fill="url(#aptMarksFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Row 3: Recent Tests & Areas for Improvement */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Recent Activity
              </p>
              <h3 className="mt-1 text-sm font-semibold text-white">
                Recently Completed Tests
              </h3>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              Latest 5 sessions
            </span>
          </div>

          {recentTests.length === 0 ? (
            <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-6 text-center text-xs text-slate-500">
              No recent aptitude tests recorded yet.
            </div>
          ) : (
            <ul className="space-y-2.5">
              {recentTests.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTest(t)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#080C15] px-4 py-3 text-left transition-colors hover:border-white/[0.16] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {t.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-400">
                        <span className="text-[#60A5FA]">{t.category}</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {t.testDate}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className="text-xs font-semibold text-[#14B8A6]">
                        {t.accuracy}%
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {t.obtainedMarks} / {t.totalMarks}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 lg:col-span-6">
          <div className="mb-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
              Diagnostics
            </p>
            <h3 className="mt-1 text-sm font-semibold text-white">
              Areas for Improvement
            </h3>
          </div>

          {!improvementInsights.hasEnoughData ? (
            <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#080C15] p-4 text-xs leading-relaxed text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              <div>
                <p className="font-medium text-white">
                  Not enough test data for reliable diagnostics
                </p>
                <p className="mt-1 text-slate-400">
                  {improvementInsights.message}
                </p>
              </div>
            </div>
          ) : improvementInsights.weakCategories.length === 0 ? (
            <div className="flex items-start gap-3 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-4 text-xs leading-relaxed text-teal-100">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
              <div>
                <p className="font-medium text-white">
                  Balanced accuracy across evaluated categories
                </p>
                <p className="mt-1 text-teal-100/80">
                  {improvementInsights.message}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                {improvementInsights.message}
              </p>
              {improvementInsights.weakCategories.map((cat) => (
                <div
                  key={cat.category}
                  className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-4 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-amber-200">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                      <span>{cat.category}</span>
                    </div>
                    <span className="font-mono font-semibold text-amber-300 tabular-nums">
                      {cat.accuracy}% accuracy
                    </span>
                  </div>
                  <p className="mt-1.5 text-amber-100/80">
                    Based on {cat.testsCount} tests ({cat.attemptedQuestions}{' '}
                    attempted questions: {cat.correct} correct, {cat.incorrect}{' '}
                    incorrect). Focus timed drills here to close the gap against
                    your {overview.overallAccuracy.toFixed(1)}% overall accuracy.
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
