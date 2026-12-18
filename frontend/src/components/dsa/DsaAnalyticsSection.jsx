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
import { CheckCircle2, ExternalLink } from 'lucide-react'

const DIFFICULTY_COLORS = {
  Easy: '#14B8A6',
  Medium: '#3B82F6',
  Hard: '#8B5CF6',
}

const TOOLTIP_STYLE = {
  backgroundColor: '#0A0F1A',
  borderColor: 'rgba(255,255,255,0.12)',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#F8FAFC',
}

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

export function DsaAnalyticsSection({ analytics, onSelectProblem }) {
  const {
    difficultyDistribution,
    platformDistribution,
    topicDistribution,
    weeklyActivity,
    monthlyActivity,
    recentlySolved,
  } = analytics

  return (
    <section aria-labelledby="dsa-analytics-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
            Live Telemetry
          </p>
          <h2
            id="dsa-analytics-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            DSA Progress &amp; Activity Analytics
          </h2>
        </div>
        <p className="font-mono text-[11px] text-slate-400">
          Calculated live from MySQL database records
        </p>
      </div>

      {/* Row 1: 1. Difficulty Distribution & 2. Platform Distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          eyebrow="01 · Difficulty Split"
          title="Difficulty Distribution (Easy, Medium, Hard)"
        >
          <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={difficultyDistribution}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="difficulty"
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
                  dataKey="total"
                  name="Total"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                  fillOpacity={0.35}
                >
                  {difficultyDistribution.map((entry) => (
                    <Cell
                      key={entry.difficulty}
                      fill={DIFFICULTY_COLORS[entry.difficulty] || '#3B82F6'}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="solved"
                  name="Solved"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                >
                  {difficultyDistribution.map((entry) => (
                    <Cell
                      key={entry.difficulty}
                      fill={DIFFICULTY_COLORS[entry.difficulty] || '#3B82F6'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          eyebrow="02 · Platform Breakdown"
          title="Platform-wise Distribution"
        >
          <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={platformDistribution}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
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
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar
                  dataKey="total"
                  name="Total"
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
        </ChartCard>
      </div>

      {/* Row 2: 3. Topic-wise Problem Distribution & 4. Topic-wise Solving Progress */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartCard
            eyebrow="03 · Topic Coverage"
            title="Topic-wise Problem Distribution"
          >
            {topicDistribution.length === 0 ? (
              <div className="flex h-64 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add problems to view topic distribution.
              </div>
            ) : (
              <div className="h-72 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topicDistribution.slice(0, 10)}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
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
                      width={126}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar
                      dataKey="total"
                      name="Total"
                      fill="#1E3A8A"
                      radius={[0, 4, 4, 0]}
                      barSize={12}
                    />
                    <Bar
                      dataKey="solved"
                      name="Solved"
                      fill="#14B8A6"
                      radius={[0, 4, 4, 0]}
                      barSize={12}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            eyebrow="04 · Topic Completion"
            title="Topic-wise Solving Progress"
          >
            {topicDistribution.length === 0 ? (
              <div className="flex h-64 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                No topics tracked yet.
              </div>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {topicDistribution.map((item) => (
                  <div
                    key={item.topic}
                    className="rounded-xl border border-white/[0.07] bg-[#080C15] px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-slate-200">
                        {item.topic}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-[#14B8A6] tabular-nums">
                        {item.solved}/{item.total} ({item.progress}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Row 3: 5. Weekly Solving Activity, 6. Monthly Solving Activity & 7. Recently Solved */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ChartCard
            eyebrow="05 · Weekly Cadence"
            title="Weekly Solving Activity"
          >
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={weeklyActivity}
                  margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dsaWeekFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="week"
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
                  <Area
                    type="monotone"
                    dataKey="solved"
                    name="Solved"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    fill="url(#dsaWeekFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-4">
          <ChartCard
            eyebrow="06 · Monthly Trend"
            title="Monthly Solving Activity"
          >
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyActivity}
                  margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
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
                    dataKey="solved"
                    name="Solved"
                    fill="#14B8A6"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-4">
          <ChartCard
            eyebrow="07 · Recent Completions"
            title="Recently Solved Problems"
          >
            {recentlySolved.length === 0 ? (
              <div className="flex h-56 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Mark a problem as Solved to see recent completions.
              </div>
            ) : (
              <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {recentlySolved.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#080C15] px-3 py-2.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProblem(item)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left hover:text-white cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-200">
                          {item.title}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {item.topic} · {item.difficulty}
                        </p>
                      </div>
                    </button>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {item.solvingDate || '—'}
                      </span>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${item.title} on ${item.platform}`}
                          className="text-slate-400 hover:text-[#60A5FA]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </ChartCard>
        </div>
      </div>
    </section>
  )
}
