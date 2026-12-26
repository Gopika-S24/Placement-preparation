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
import {
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Target,
  Trash2,
} from 'lucide-react'
import { formatWeekRangeLabel } from '../../services/dsaService'

const DIFFICULTY_COLORS = {
  Easy: '#14B8A6',
  Medium: '#3B82F6',
  Hard: '#8B5CF6',
}

const TOOLTIP_STYLE = {
  backgroundColor: '#0A0F1A',
  borderColor: 'rgba(255,255,255,0.14)',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#F8FAFC',
  boxShadow: '0 10px 25px rgba(0,0,0,0.45)',
}

const TOOLTIP_ITEM_STYLE = { color: '#F8FAFC' }
const TOOLTIP_LABEL_STYLE = { color: '#94A3B8', marginBottom: '2px' }

function ChartCard({ eyebrow, title, action, children }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            {eyebrow}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">{title}</h3>
        </div>
        {action || null}
      </div>
      {children}
    </div>
  )
}

export function DsaAnalyticsSection({
  analytics,
  weeklyTargets = [],
  availableWeeks = [],
  selectedWeek,
  currentWeek,
  onPrevWeek,
  onNextWeek,
  onSelectWeek,
  onAddWeeklyTarget,
  onEditWeeklyTarget,
  onDeleteWeeklyTarget,
}) {
  const {
    difficultyDistribution,
    platformDistribution,
    topicDistribution,
    weeklyActivity,
    monthlyActivity,
  } = analytics

  const solvedTopicData = [...topicDistribution]
    .sort((a, b) => b.solved - a.solved || a.topic.localeCompare(b.topic))
    .slice(0, 12)

  const selectedWeekLabel = selectedWeek
    ? formatWeekRangeLabel(selectedWeek.weekStartDate, selectedWeek.weekEndDate)
    : ''
  const isCurrentWeek =
    selectedWeek &&
    currentWeek &&
    selectedWeek.weekStartDate === currentWeek.weekStartDate &&
    selectedWeek.weekEndDate === currentWeek.weekEndDate

  return (
    <section aria-labelledby="dsa-analytics-heading" className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
          Progress Insights
        </p>
        <h2
          id="dsa-analytics-heading"
          className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-xl"
        >
          DSA Progress &amp; Activity Analytics
        </h2>
      </div>

      {/* Row 1: 1. Difficulty Distribution & 2. Platform Distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          eyebrow="01 · Difficulty Split"
          title="Difficulty Distribution (Easy, Medium, Hard)"
        >
          <div className="h-64 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                accessibilityLayer={false}
                data={difficultyDistribution}
                margin={{ top: 10, right: 12, left: -16, bottom: 8 }}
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
                <Tooltip
                  cursor={false}
                  contentStyle={TOOLTIP_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                />
                <Bar
                  dataKey="solved"
                  name="Solved"
                  radius={[4, 4, 0, 0]}
                  barSize={28}
                  activeBar={false}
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
          <div className="h-64 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                accessibilityLayer={false}
                data={platformDistribution}
                margin={{ top: 10, right: 16, left: -12, bottom: 16 }}
                barGap={4}
              >
                <CartesianGrid
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="platform"
                  interval={0}
                  angle={-22}
                  textAnchor="end"
                  height={56}
                  tickMargin={6}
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
                  dataKey="solved"
                  name="Solved"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  barSize={22}
                  activeBar={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: 3. Solved Problems by Topic & 4. Weekly Topic Targets */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ChartCard
            eyebrow="03 · Topic Mastery"
            title="Solved Problems by Topic"
          >
            {solvedTopicData.length === 0 ? (
              <div className="flex h-72 items-center justify-center rounded-xl border border-white/[0.07] bg-[#070B13] text-xs text-slate-500">
                Add problems to view solved counts by topic.
              </div>
            ) : (
              <div className="h-80 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    accessibilityLayer={false}
                    data={solvedTopicData}
                    layout="vertical"
                    margin={{ top: 6, right: 20, left: 8, bottom: 6 }}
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
                      width={130}
                      interval={0}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    />
                    <Tooltip
                      cursor={false}
                      contentStyle={TOOLTIP_STYLE}
                      itemStyle={TOOLTIP_ITEM_STYLE}
                      labelStyle={TOOLTIP_LABEL_STYLE}
                      formatter={(value) => [`${value} solved`, 'Solved']}
                    />
                    <Bar
                      dataKey="solved"
                      name="Solved"
                      fill="#14B8A6"
                      radius={[0, 4, 4, 0]}
                      barSize={14}
                      activeBar={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        <div className="lg:col-span-6">
          <ChartCard
            eyebrow="04 · Weekly Goals"
            title="Weekly Topic Targets"
            action={
              <button
                type="button"
                onClick={onAddWeeklyTarget}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3B82F6] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Weekly Target
              </button>
            }
          >
            {/* Week Navigation Header */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#070B13] px-3 py-2">
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span className="font-mono text-[11px] font-medium">
                  Week: {selectedWeekLabel}
                </span>
                {isCurrentWeek && (
                  <span className="rounded bg-[#14B8A6]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#14B8A6]">
                    Current
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrevWeek}
                  aria-label="Previous week"
                  className="inline-flex items-center gap-0.5 rounded-md border border-white/[0.1] bg-[#0B101C] px-2 py-1 text-[11px] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                {!isCurrentWeek && currentWeek && (
                  <button
                    type="button"
                    onClick={() => onSelectWeek(currentWeek)}
                    className="rounded-md border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-2 py-1 font-mono text-[10px] text-[#60A5FA] hover:bg-[#3B82F6]/20 cursor-pointer"
                  >
                    Today
                  </button>
                )}
                <button
                  type="button"
                  onClick={onNextWeek}
                  aria-label="Next week"
                  className="inline-flex items-center gap-0.5 rounded-md border border-white/[0.1] bg-[#0B101C] px-2 py-1 text-[11px] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {availableWeeks.length > 0 && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Saved weeks:
                </span>
                {availableWeeks.slice(0, 5).map((wk) => {
                  const active =
                    selectedWeek &&
                    wk.weekStartDate === selectedWeek.weekStartDate &&
                    wk.weekEndDate === selectedWeek.weekEndDate
                  return (
                    <button
                      key={`${wk.weekStartDate}-${wk.weekEndDate}`}
                      type="button"
                      onClick={() => onSelectWeek(wk)}
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                        active
                          ? 'border-[#14B8A6]/45 bg-[#14B8A6]/15 text-[#14B8A6]'
                          : 'border-white/[0.08] bg-[#080C15] text-slate-400 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {formatWeekRangeLabel(wk.weekStartDate, wk.weekEndDate)}
                    </button>
                  )
                })}
              </div>
            )}

            {weeklyTargets.length === 0 ? (
              <div className="flex min-h-[216px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.12] bg-[#070B13] px-4 py-6 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0B101C] text-slate-400">
                  <Target className="h-5 w-5 text-[#60A5FA]" />
                </div>
                <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
                  No weekly targets yet. Set your topic-wise targets and track
                  your progress.
                </p>
                <button
                  type="button"
                  onClick={onAddWeeklyTarget}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#3B82F6]/35 bg-[#3B82F6]/10 px-3 py-1.5 text-xs font-medium text-[#60A5FA] hover:bg-[#3B82F6]/20 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Weekly Target
                </button>
              </div>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {weeklyTargets.map((item) => {
                  const pct = Math.min(100, Math.max(0, item.completion_percentage))
                  return (
                    <div
                      key={item.target_id}
                      className="rounded-xl border border-white/[0.07] bg-[#080C15] px-3.5 py-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-medium text-slate-100">
                              {item.topic}
                            </span>
                            {item.is_exceeded && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#14B8A6]/40 bg-[#14B8A6]/15 px-2 py-0.5 font-mono text-[10px] text-[#14B8A6]">
                                <Award className="h-3 w-3" />
                                Exceeded (+{item.exceeded_by})
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                            {item.solved_count} / {item.target_count} problems
                            solved
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="mr-1 font-mono text-xs font-semibold text-[#14B8A6] tabular-nums">
                            {item.completion_percentage}% completed
                          </span>
                          <button
                            type="button"
                            onClick={() => onEditWeeklyTarget(item)}
                            aria-label={`Edit ${item.topic} target`}
                            className="rounded border border-white/[0.08] bg-[#0B101C] p-1 text-slate-400 hover:border-[#3B82F6]/40 hover:text-white cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteWeeklyTarget(item)}
                            aria-label={`Delete ${item.topic} target`}
                            className="rounded border border-white/[0.08] bg-[#0B101C] p-1 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            item.is_exceeded || pct >= 100
                              ? 'bg-[#14B8A6]'
                              : 'bg-gradient-to-r from-[#2563EB] to-[#14B8A6]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Row 3: 5. Weekly Solving Activity & 6. Monthly Solving Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <ChartCard
            eyebrow="05 · Weekly Cadence"
            title="Weekly Solving Activity"
          >
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  accessibilityLayer={false}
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
                  <Tooltip
                    cursor={{
                      stroke: 'rgba(96, 165, 250, 0.35)',
                      strokeWidth: 1,
                    }}
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                  />
                  <Area
                    type="monotone"
                    dataKey="solved"
                    name="Solved"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    fill="url(#dsaWeekFill)"
                    activeDot={{ r: 5, fill: '#60A5FA', stroke: '#070B13', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div>
          <ChartCard
            eyebrow="06 · Monthly Trend"
            title="Monthly Solving Activity"
          >
            <div className="h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  accessibilityLayer={false}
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
                  <Tooltip
                    cursor={false}
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                  />
                  <Bar
                    dataKey="solved"
                    name="Solved"
                    fill="#14B8A6"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                    activeBar={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </section>
  )
}
