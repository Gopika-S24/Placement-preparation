import { Database, Plus, RotateCcw, Trophy } from 'lucide-react'

export function AptitudeOverviewSection({
  overview,
  onAddTest,
  onResetSample,
}) {
  return (
    <section aria-labelledby="aptitude-overview-heading" className="space-y-4">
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
                  Includes {overview.sampleCount} sample preview tests
                </span>
              )}
            </div>

            <h2
              id="aptitude-overview-heading"
              className="mt-3 text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
            >
              Aptitude Performance Tracker
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Track Quantitative, Logical, Verbal, Data Interpretation, and
              Mixed drills. Overall accuracy is computed from combined attempted
              questions across all tests in{' '}
              <code className="text-slate-300">localStorage</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Sample Data</span>
            </button>

            <button
              type="button"
              onClick={onAddTest}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Aptitude Test</span>
            </button>
          </div>
        </div>
      </div>

      {/* 7 Overview KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Tests Taken
          </p>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.totalTests}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Logged sessions
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Attempted Qs
          </p>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.totalQuestionsAttempted}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            Correct + Incorrect
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Total Correct
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.totalCorrect}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Verified answers
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Total Incorrect
          </p>
          <p className="mt-2 text-2xl font-semibold text-rose-400 tabular-nums">
            {overview.totalIncorrect}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            {overview.totalUnattempted} unattempted
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Overall Accuracy
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#3B82F6] tabular-nums">
            {overview.overallAccuracy.toFixed(1)}%
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Combined Qs ratio
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Average Marks
          </p>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.averageMarks}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Per logged test
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 sm:col-span-1">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Highest Score
            </p>
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.highestScore}
            {overview.highestScoreTotal > 0 && (
              <span className="ml-1 text-xs font-normal text-slate-500">
                /{overview.highestScoreTotal}
              </span>
            )}
          </p>
          <p className="mt-1 truncate font-mono text-[10px] text-slate-400">
            {overview.highestScoreTitle || 'No tests yet'}
          </p>
        </div>
      </div>
    </section>
  )
}
