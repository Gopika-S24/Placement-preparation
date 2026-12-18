import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  TrendingUp,
} from 'lucide-react'

function formatRemainingDaysLabel(remainingDays) {
  if (remainingDays === 0) return 'Due today'
  if (remainingDays === 1) return '1 day left'
  if (remainingDays > 1) return `${remainingDays} days left`
  const overdueBy = Math.abs(remainingDays)
  return overdueBy === 1 ? '1 day overdue' : `${overdueBy} days overdue`
}

export function GoalDeadlinesSection({
  upcomingGoals,
  overdueGoals,
  onSelectGoal,
  onUpdateProgress,
}) {
  return (
    <section
      aria-labelledby="goals-deadlines-heading"
      className="grid gap-6 lg:grid-cols-12"
    >
      {/* Upcoming Deadlines */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-6">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Schedule Horizon
            </p>
            <h2
              id="goals-deadlines-heading"
              className="mt-1 text-base font-semibold text-white"
            >
              Upcoming Deadlines
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {upcomingGoals.length}{' '}
            {upcomingGoals.length === 1 ? 'active goal' : 'active goals'}
          </span>
        </div>

        {upcomingGoals.length === 0 ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#080C15] p-5 text-xs text-slate-400">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
            <div>
              <p className="font-medium text-white">No upcoming deadlines</p>
              <p className="mt-1 leading-relaxed text-slate-400">
                All non-overdue goals are either completed or no active goals
                have upcoming deadlines.
              </p>
            </div>
          </div>
        ) : (
          <ul className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
            {upcomingGoals.map((goal) => (
              <li
                key={goal.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  goal.isApproaching
                    ? 'border-amber-400/35 bg-amber-400/[0.06]'
                    : 'border-white/[0.07] bg-[#080C15]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectGoal(goal)}
                    className="min-w-0 text-left text-xs font-semibold text-white hover:text-[#60A5FA] cursor-pointer"
                  >
                    {goal.title}
                  </button>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                      goal.isApproaching
                        ? 'border-amber-400/35 bg-amber-400/15 text-amber-300'
                        : 'border-white/[0.1] bg-[#0B101C] text-slate-300'
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {formatRemainingDaysLabel(goal.remainingDays)}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[#60A5FA]">{goal.category}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <CalendarClock className="h-3 w-3" />
                      {goal.deadline}
                    </span>
                    <span className="rounded border border-white/[0.08] bg-[#0B101C] px-1.5 py-0.5 text-slate-300">
                      {goal.status}
                    </span>
                  </div>
                  <span className="text-[#14B8A6] tabular-nums">
                    {goal.currentProgress}/{goal.targetValue} (
                    {goal.completionPercentage}%)
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                      style={{ width: `${goal.completionPercentage}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateProgress(goal)}
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
                  >
                    <TrendingUp className="h-3 w-3" />
                    Update
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Overdue Goals */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-6">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-rose-400">
              Attention Required
            </p>
            <h3 className="mt-1 text-base font-semibold text-white">
              Overdue Goals
            </h3>
          </div>
          <span className="font-mono text-[11px] text-rose-300 tabular-nums">
            {overdueGoals.length}{' '}
            {overdueGoals.length === 1 ? 'overdue goal' : 'overdue goals'}
          </span>
        </div>

        {overdueGoals.length === 0 ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-5 text-xs text-teal-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
            <div>
              <p className="font-medium text-white">No overdue goals</p>
              <p className="mt-1 leading-relaxed text-teal-100/80">
                Every incomplete goal is currently within its target deadline.
                Completed goals are excluded automatically.
              </p>
            </div>
          </div>
        ) : (
          <ul className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
            {overdueGoals.map((goal) => (
              <li
                key={goal.id}
                className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectGoal(goal)}
                    className="min-w-0 text-left text-xs font-semibold text-white hover:text-rose-200 cursor-pointer"
                  >
                    {goal.title}
                  </button>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded border border-rose-500/35 bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] text-rose-300 tabular-nums">
                    <AlertTriangle className="h-3 w-3" />
                    {formatRemainingDaysLabel(goal.remainingDays)}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-300">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-rose-200">{goal.category}</span>
                    <span className="inline-flex items-center gap-1 text-slate-400 tabular-nums">
                      <CalendarClock className="h-3 w-3" />
                      Due {goal.deadline}
                    </span>
                    <span className="rounded border border-rose-500/30 bg-[#0B101C] px-1.5 py-0.5 text-rose-300">
                      {goal.status}
                    </span>
                  </div>
                  <span className="text-rose-200 tabular-nums">
                    {goal.currentProgress}/{goal.targetValue} (
                    {goal.completionPercentage}%)
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-rose-500"
                      style={{ width: `${goal.completionPercentage}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateProgress(goal)}
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-rose-200 hover:text-white cursor-pointer"
                  >
                    <TrendingUp className="h-3 w-3" />
                    Log Progress
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
