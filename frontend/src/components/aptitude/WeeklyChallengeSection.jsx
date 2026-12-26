import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  HelpCircle,
  Loader2,
  Play,
  RotateCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  formatChallengeWeekRange,
  formatDurationLabel,
} from '../../services/weeklyChallengeService'

const TOOLTIP_STYLE = {
  backgroundColor: '#0A0F1A',
  borderColor: 'rgba(255,255,255,0.12)',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#F8FAFC',
}

function availabilityBadge(status) {
  if (status === 'completed') {
    return {
      label: 'Completed',
      classes: 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]',
    }
  }
  if (status === 'in_progress') {
    return {
      label: 'In Progress',
      classes: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
    }
  }
  return {
    label: 'Available Now',
    classes: 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]',
  }
}

function performanceStatusClass(status) {
  if (status === 'Strong') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (status === 'Good') {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  return 'border-amber-400/35 bg-amber-400/10 text-amber-300'
}

export function WeeklyChallengeSection({
  challenge,
  history,
  isLoadingChallenge,
  isStarting,
  onStartOrResume,
  onViewResults,
}) {
  const statusInfo = availabilityBadge(challenge?.availability_status)
  const attempt = challenge?.attempt || null
  const isCompleted = challenge?.availability_status === 'completed' && attempt
  const isInProgress = challenge?.availability_status === 'in_progress' && attempt

  const historyItems = Array.isArray(history?.items) ? history.items : []
  const trendData = Array.isArray(history?.trend) ? history.trend : []
  const historySummary = history?.summary || {
    total_completed: 0,
    average_score: 0,
    average_accuracy: 0,
    best_score: 0,
  }

  return (
    <section
      aria-labelledby="weekly-challenge-heading"
      className="space-y-5"
    >
      {/* Weekly Aptitude Challenge Hero Card */}
      <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B82F6]/35 bg-[#2563EB]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                <Sparkles className="h-3 w-3" />
                Weekly Assessment
              </span>
              {challenge && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusInfo.classes}`}
                >
                  {isCompleted && <CheckCircle2 className="h-3 w-3" />}
                  {statusInfo.label}
                </span>
              )}
              {challenge?.week_start_date && challenge?.week_end_date && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#080C15] px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                  <Calendar className="h-3 w-3 text-[#14B8A6]" />
                  {formatChallengeWeekRange(
                    challenge.week_start_date,
                    challenge.week_end_date,
                  )}
                </span>
              )}
            </div>

            <div>
              <h2
                id="weekly-challenge-heading"
                className="text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
              >
                Weekly Aptitude Challenge
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                Challenge yourself every week with a fresh aptitude test and
                track your preparation progress.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {isCompleted ? (
              <button
                type="button"
                onClick={() => onViewResults(attempt.attempt_id)}
                className="inline-flex items-center gap-2 rounded-md border border-[#14B8A6]/40 bg-[#14B8A6]/15 px-4 py-2.5 text-xs font-semibold text-[#14B8A6] transition-colors hover:bg-[#14B8A6]/25 cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>View Results &amp; Review</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isLoadingChallenge || isStarting || !challenge}
                onClick={() => challenge && onStartOrResume(challenge.challenge_id)}
                className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
              >
                {isStarting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isInProgress ? (
                  <RotateCw className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                <span>
                  {isStarting
                    ? 'Preparing Test...'
                    : isInProgress
                      ? 'Resume Test'
                      : 'Start Test'}
                </span>
              </button>
            )}
          </div>
        </div>

        {isLoadingChallenge && !challenge ? (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#080C15] p-5 text-xs text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
            <span>Loading this week&apos;s aptitude challenge...</span>
          </div>
        ) : challenge ? (
          <>
            {/* Challenge Configuration Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  <HelpCircle className="h-3.5 w-3.5 text-[#60A5FA]" />
                  Questions
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white tabular-nums">
                  {challenge.total_questions} MCQs
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                  {challenge.marks_per_question} marks each
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  <Award className="h-3.5 w-3.5 text-[#14B8A6]" />
                  Total Marks
                </div>
                <p className="mt-1.5 text-lg font-semibold text-[#14B8A6] tabular-nums">
                  {challenge.total_marks} pts
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                  Balanced Easy/Med/Hard
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  Time Limit
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white tabular-nums">
                  {challenge.time_limit_minutes} mins
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                  Auto-submits at 00:00
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-violet-400" />
                  {isCompleted ? 'Your Score' : 'Week Identifier'}
                </div>
                {isCompleted ? (
                  <>
                    <p className="mt-1.5 text-lg font-semibold text-[#14B8A6] tabular-nums">
                      {attempt.score} / {attempt.max_score}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
                      {attempt.accuracy_percentage}% accuracy ·{' '}
                      {formatDurationLabel(attempt.time_taken_seconds)}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-1.5 text-lg font-semibold text-white tabular-nums">
                      {challenge.week_key}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                      Refreshes every Monday
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Covered Categories */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Categories:
              </span>
              {(challenge.categories || []).map((cat) => (
                <span
                  key={cat}
                  className="rounded-md border border-white/[0.08] bg-[#080C15] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                >
                  {cat}
                </span>
              ))}
            </div>
          </>
        ) : null}
      </div>

      {/* Weekly Challenge History & Score Trend */}
      <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
              Weekly Performance Log
            </p>
            <h3 className="mt-1 text-base font-semibold text-white sm:text-lg">
              Weekly Challenge History
            </h3>
          </div>

          {historySummary.total_completed > 0 && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
              <span className="rounded-md border border-white/[0.08] bg-[#080C15] px-2.5 py-1 text-slate-300">
                Completed: {historySummary.total_completed}
              </span>
              <span className="rounded-md border border-white/[0.08] bg-[#080C15] px-2.5 py-1 text-[#60A5FA]">
                Avg Score: {historySummary.average_score}
              </span>
              <span className="rounded-md border border-white/[0.08] bg-[#080C15] px-2.5 py-1 text-[#14B8A6]">
                Best: {historySummary.best_score}
              </span>
            </div>
          )}
        </div>

        {historyItems.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-8 text-center">
            <TrendingUp className="mx-auto h-6 w-6 text-slate-500" />
            <p className="mt-2 text-sm font-medium text-white">
              No weekly challenges completed yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Complete this week&apos;s challenge above to record your score,
              accuracy trend, and detailed answer review.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            {/* Score Trend Across Weeks */}
            <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4 lg:col-span-5 select-none">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Score Trend Across Weeks
              </p>
              <div className="mt-3 h-52 w-full rounded-lg border border-white/[0.06] bg-[#070B13] p-2.5">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    accessibilityLayer={false}
                    data={trendData}
                    margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="wacScoreTrend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="week_key"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 10 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 10 }}
                    />
                    <Tooltip
                      cursor={{
                        stroke: 'rgba(20, 184, 166, 0.35)',
                        strokeWidth: 1,
                      }}
                      contentStyle={TOOLTIP_STYLE}
                      itemStyle={{ color: '#F8FAFC' }}
                      labelStyle={{ color: '#94A3B8', marginBottom: '2px' }}
                      formatter={(val, _name, item) => [
                        `${val} / ${item?.payload?.max_score ?? 100} (${item?.payload?.accuracy_percentage ?? 0}%)`,
                        'Score',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      name="Score"
                      stroke="#14B8A6"
                      strokeWidth={2}
                      fill="url(#wacScoreTrend)"
                      activeDot={{ r: 5, fill: '#14B8A6', stroke: '#070B13', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Past Weekly Attempts List */}
            <div className="lg:col-span-7">
              <div className="hidden overflow-x-auto rounded-xl border border-white/[0.07] sm:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.07] bg-[#080C15] font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      <th className="px-3.5 py-2.5">Week</th>
                      <th className="px-3.5 py-2.5">Test Date</th>
                      <th className="px-3.5 py-2.5">Score</th>
                      <th className="px-3.5 py-2.5">Accuracy</th>
                      <th className="px-3.5 py-2.5">Time</th>
                      <th className="px-3.5 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5 text-right">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {historyItems.map((row) => (
                      <tr
                        key={row.attempt_id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="px-3.5 py-3 font-mono text-[11px] font-medium text-white">
                          {row.week_key}
                        </td>
                        <td className="px-3.5 py-3 font-mono text-[11px] text-slate-300 tabular-nums">
                          {row.test_date}
                        </td>
                        <td className="px-3.5 py-3 font-mono text-xs font-semibold text-white tabular-nums">
                          {row.score} / {row.max_score}
                        </td>
                        <td className="px-3.5 py-3 font-mono text-xs font-semibold text-[#14B8A6] tabular-nums">
                          {row.accuracy_percentage}%
                        </td>
                        <td className="px-3.5 py-3 font-mono text-[11px] text-slate-300 tabular-nums">
                          {formatDurationLabel(row.time_taken_seconds)}
                        </td>
                        <td className="px-3.5 py-3">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] ${performanceStatusClass(row.performance_status)}`}
                          >
                            {row.performance_status}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onViewResults(row.attempt_id)}
                            className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#080C15] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Review</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid gap-3 sm:hidden">
                {historyItems.map((row) => (
                  <div
                    key={row.attempt_id}
                    className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-white">
                        {row.week_key}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] ${performanceStatusClass(row.performance_status)}`}
                      >
                        {row.performance_status}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Score</span>
                        <span className="text-white font-semibold">
                          {row.score}/{row.max_score}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Accuracy</span>
                        <span className="text-[#14B8A6] font-semibold">
                          {row.accuracy_percentage}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Time</span>
                        <span className="text-slate-300">
                          {formatDurationLabel(row.time_taken_seconds)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                      <span className="font-mono text-[10px] text-slate-400">
                        {row.test_date}
                      </span>
                      <button
                        type="button"
                        onClick={() => onViewResults(row.attempt_id)}
                        className="inline-flex items-center gap-1 rounded border border-white/[0.12] bg-[#0B101C] px-2.5 py-1 text-[11px] font-medium text-slate-200 cursor-pointer"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Review Answers</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
