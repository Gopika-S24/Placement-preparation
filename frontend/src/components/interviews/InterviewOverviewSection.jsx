import { Database, Plus, RotateCcw, Trophy } from 'lucide-react'

export function InterviewOverviewSection({
  overview,
  onAddInterview,
  onResetSample,
}) {
  return (
    <section aria-labelledby="interviews-overview-heading" className="space-y-4">
      <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                <Database className="h-3 w-3" />
                Local Preview Mode · Browser localStorage
              </span>
              {overview.sampleCount > 0 && (
                <span className="font-mono text-[11px] text-slate-400">
                  Includes {overview.sampleCount} sample preview interviews
                </span>
              )}
            </div>

            <h2
              id="interviews-overview-heading"
              className="mt-3 text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
            >
              Mock Interview Management
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Schedule practice rounds, log scores and interviewer feedback, and
              review improvement areas in{' '}
              <code className="text-slate-300">localStorage</code> (not synced
              to Flask/MySQL yet).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Sample Data</span>
            </button>

            <button
              type="button"
              onClick={onAddInterview}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Interview</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Total Interviews
          </p>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.total}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            All logged sessions
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Scheduled
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#60A5FA] tabular-nums">
            {overview.scheduledCount}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Upcoming queue
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Completed
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.completedCount}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Scored evaluations
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Cancelled
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-300 tabular-nums">
            {overview.cancelledCount}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Excluded from avg
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Average Score
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#3B82F6] tabular-nums">
            {overview.averageScore !== null ? `${overview.averageScore}%` : '—'}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            {overview.scoredCompletedCount} completed
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Highest Score
            </p>
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.highestScore !== null ? `${overview.highestScore}%` : '—'}
          </p>
          <p className="mt-1 truncate font-mono text-[10px] text-slate-400">
            {overview.highestScoreCompany || 'No completed score'}
          </p>
        </div>
      </div>
    </section>
  )
}
