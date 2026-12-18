import {
  Award,
  BrainCircuit,
  Calendar,
  Code2,
  Database,
  FolderGit2,
  MessageSquareCode,
  RefreshCw,
  Target,
} from 'lucide-react'

const TREND_PERIODS = [
  { id: 'weekly', label: 'Weekly Trends' },
  { id: 'monthly', label: 'Monthly Trends' },
]

export function AnalyticsOverviewSection({
  snapshot,
  trendPeriod,
  isLoading,
  onTrendPeriodChange,
  onRefresh,
}) {
  const { overviewCards, provenance, readiness } = snapshot
  const readinessScore = Number(readiness?.placement_readiness_score ?? 0)
  const readinessLevel = readiness?.readiness_level || 'Getting Started'

  return (
    <section aria-labelledby="analytics-overview-heading" className="space-y-4">
      <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
                <Database className="h-3 w-3" />
                Live Flask + MySQL Telemetry · {provenance.totalRecordsCount}{' '}
                database records
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B82F6]/30 bg-[#2563EB]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#93C5FD]">
                Readiness: {readinessScore}/100 ({readinessLevel})
              </span>
            </div>

            <h2
              id="analytics-overview-heading"
              className="mt-3 text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
            >
              Placement Preparation Analytics
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Cross-module analytics aggregated directly from MySQL across DSA,
              Projects, Technical Skills, Mock Interviews, Aptitude, and Goals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Analytics trend granularity"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.1] bg-[#080C15] p-1"
            >
              {TREND_PERIODS.map((range) => {
                const isSelected = trendPeriod === range.id
                return (
                  <button
                    key={range.id}
                    type="button"
                    onClick={() => onTrendPeriodChange(range.id)}
                    aria-pressed={isSelected}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {range.label}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" />
            Trend Window:{' '}
            {trendPeriod === 'monthly' ? 'Last 6 Months' : 'Last 8 Weeks'}
          </span>
          <span>Calculated via /api/analytics/* endpoints</span>
        </div>
      </div>

      {/* 8 Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              DSA Problems Solved
            </span>
            <Code2 className="h-3.5 w-3.5 text-[#3B82F6]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overviewCards.dsaSolved}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            of {overviewCards.dsaTotal} tracked
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Completed Projects
            </span>
            <FolderGit2 className="h-3.5 w-3.5 text-[#14B8A6]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#14B8A6] tabular-nums">
            {overviewCards.completedProjects}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            of {overviewCards.totalProjects} total
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Technical Skills
            </span>
            <Award className="h-3.5 w-3.5 text-[#3B82F6]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overviewCards.totalSkills}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Self-assessed inventory
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Mock Interviews
            </span>
            <MessageSquareCode className="h-3.5 w-3.5 text-[#60A5FA]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overviewCards.totalInterviews}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            {overviewCards.totalInterviews > 0
              ? `Avg ${overviewCards.avgInterviewScore} / 10`
              : 'No mocks yet'}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Aptitude Tests
            </span>
            <BrainCircuit className="h-3.5 w-3.5 text-[#60A5FA]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overviewCards.totalAptitudeTests}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            {overviewCards.aptitudeAttemptedQuestions} attempted Qs
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Aptitude Accuracy
            </span>
            <BrainCircuit className="h-3.5 w-3.5 text-[#14B8A6]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#14B8A6] tabular-nums">
            {overviewCards.totalAptitudeTests > 0
              ? `${overviewCards.overallAptitudeAccuracy.toFixed(1)}%`
              : '—'}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Combined Qs ratio
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Total Goals
            </span>
            <Target className="h-3.5 w-3.5 text-[#60A5FA]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overviewCards.totalGoals}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Active &amp; completed
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Completed Goals
            </span>
            <Target className="h-3.5 w-3.5 text-[#14B8A6]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#14B8A6] tabular-nums">
            {overviewCards.completedGoals}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            {overviewCards.totalGoals > 0
              ? `${Math.round(
                  (overviewCards.completedGoals / overviewCards.totalGoals) * 100,
                )}% achieved`
              : 'No goals yet'}
          </p>
        </div>
      </div>
    </section>
  )
}
