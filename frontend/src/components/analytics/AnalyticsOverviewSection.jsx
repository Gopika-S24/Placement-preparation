import {
  Award,
  BrainCircuit,
  Code2,
  FolderGit2,
  Gauge,
  GraduationCap,
  MessageSquareCode,
  RefreshCw,
  Target,
  UserCheck,
} from 'lucide-react'

const TREND_PERIODS = [
  { id: 'weekly', label: 'Weekly Trends' },
  { id: 'monthly', label: 'Monthly Trends' },
]

export function AnalyticsOverviewSection({
  snapshot,
  studentFallbackName = 'Student',
  trendPeriod,
  isLoading,
  onTrendPeriodChange,
  onRefresh,
}) {
  const { overviewCards, readiness, welcome = {}, profileSummary = {} } = snapshot
  const readinessScore = Number(readiness?.placement_readiness_score ?? 0)
  const readinessLevel = readiness?.readiness_level || 'Developing'
  const studentName = welcome.studentName || studentFallbackName || 'Student'
  const profilePct = Number(
    profileSummary.percentage ?? welcome.profileCompletionPercentage ?? 0,
  )

  return (
    <section aria-labelledby="welcome-heading" className="space-y-6">
      {/* Section 1: Welcome Back Card */}
      <div className="relative overflow-hidden rounded-2xl border border-[#3B82F6]/25 bg-gradient-to-br from-[#0F1B3A] via-[#0E1630] to-[#0B101C] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.35)] sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#3B82F6]/15 blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#14B8A6]/12 blur-[90px]"
        />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <h2
              id="welcome-heading"
              className="text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl"
            >
              Welcome back, {studentName}!
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-300/90 sm:text-sm">
              Your placement preparation journey, all in one place. Track your
              progress, identify opportunities for improvement, and stay focused
              on your goals.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
              {welcome.department && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#080C15]/70 px-3 py-1 font-medium text-slate-200">
                  <GraduationCap className="h-3.5 w-3.5 text-[#60A5FA]" />
                  {welcome.department}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-3 py-1 font-mono text-[11px] text-[#5EEAD4]">
                <UserCheck className="h-3.5 w-3.5" />
                Profile {profilePct}% complete
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Analytics trend granularity"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.12] bg-[#080C15]/80 p-1"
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
                        : 'text-slate-300 hover:text-white'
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#080C15]/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: One Unified Grid of Exactly 8 Summary Cards */}
      <div
        aria-label="Placement preparation summary cards"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* Card 1: Placement Readiness (visually prominent) */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#3B82F6]/35 bg-gradient-to-br from-[#0F1B35] via-[#0B101C] to-[#0A141B] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#60A5FA]/55">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#93C5FD]">
                Placement Readiness
              </p>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-bold text-white">
                  {readinessScore}
                </span>
                <span className="text-xs font-medium text-slate-400">/ 100</span>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#3B82F6]/35 bg-[#2563EB]/20 text-[#60A5FA]">
              <Gauge className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-medium text-[#14B8A6]">{readinessLevel}</span>
              <span className="font-mono text-slate-400 tabular-nums">
                {Math.min(100, Math.round(readinessScore))}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#14B8A6]"
                style={{ width: `${Math.min(100, readinessScore)}%` }}
              />
            </div>
          </div>
        </article>

        {/* Card 2: DSA Problems Solved */}
        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3B82F6]/40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                DSA Problems Solved
              </p>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-bold text-white">
                  {overviewCards.dsaSolved}
                </span>
                <span className="text-xs text-slate-400">
                  / {overviewCards.dsaTotal} tracked
                </span>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#60A5FA]">
              <Code2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#14B8A6] tabular-nums">
            +{overviewCards.dsaSolvedThisWeek ?? 0} solved this week
          </p>
        </article>

        {/* Card 3: Completed Projects */}
        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#14B8A6]/40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Completed Projects
              </p>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-bold text-[#14B8A6]">
                  {overviewCards.completedProjects}
                </span>
                <span className="text-xs text-slate-400">
                  / {overviewCards.totalProjects} total
                </span>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6]">
              <FolderGit2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
              <span>Completion</span>
              <span>{overviewCards.projectCompletionRate ?? 0}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-[#14B8A6]"
                style={{ width: `${Math.min(100, overviewCards.projectCompletionRate ?? 0)}%` }}
              />
            </div>
          </div>
        </article>

        {/* Card 4: Technical Skills */}
        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6366F1]/40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Technical Skills
              </p>
              <p className="mt-2 text-3xl font-bold text-white tabular-nums">
                {overviewCards.totalSkills}
              </p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6366F1]/30 bg-[#6366F1]/10 text-[#A5B4FC]">
              <Award className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 font-mono text-[11px] text-slate-400 tabular-nums">
            {overviewCards.skillCategoriesCovered ?? 0} categories ·{' '}
            {overviewCards.advancedSkillsCount ?? 0} advanced/expert
          </p>
        </article>

        {/* Card 5: Mock Interviews */}
        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#38BDF8]/40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Mock Interviews
              </p>
              <p className="mt-2 text-3xl font-bold text-white tabular-nums">
                {overviewCards.totalInterviews}
              </p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#38BDF8]">
              <MessageSquareCode className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 font-mono text-[11px] text-slate-400 tabular-nums">
            {overviewCards.totalInterviews > 0
              ? `Average score: ${overviewCards.avgInterviewScore} / 10`
              : 'No interviews completed yet'}
          </p>
        </article>

        {/* Card 6: Aptitude Performance */}
        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8B5CF6]/40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Aptitude Performance
              </p>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-bold text-white">
                  {overviewCards.totalAptitudeTests}
                </span>
                <span className="text-xs text-slate-400">
                  {overviewCards.totalAptitudeTests === 1 ? 'test' : 'tests'}
                </span>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#C4B5FD]">
              <BrainCircuit className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#14B8A6] tabular-nums">
            {overviewCards.totalAptitudeTests > 0
              ? `${overviewCards.overallAptitudeAccuracy.toFixed(1)}% overall accuracy`
              : 'No aptitude tests yet'}
          </p>
        </article>

        {/* Card 7: Goals Progress */}
        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F59E0B]/40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Goals Progress
              </p>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-bold text-white">
                  {overviewCards.completedGoals}
                </span>
                <span className="text-xs text-slate-400">
                  / {overviewCards.totalGoals} completed
                </span>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#FBBF24]">
              <Target className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
              <span>Goal completion</span>
              <span>{Math.round(overviewCards.goalCompletionPercentage ?? 0)}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                style={{
                  width: `${Math.min(100, Math.round(overviewCards.goalCompletionPercentage ?? 0))}%`,
                }}
              />
            </div>
          </div>
        </article>

        {/* Card 8: Profile Completion */}
        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#14B8A6]/40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Profile Completion
              </p>
              <p className="mt-2 text-3xl font-bold text-[#14B8A6] tabular-nums">
                {profilePct}%
              </p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6]">
              <UserCheck className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 truncate font-mono text-[11px] text-slate-400">
            {profileSummary.totalSections
              ? `${profileSummary.completedSections}/${profileSummary.totalSections} sections${
                  profileSummary.missingSection
                    ? ` · Missing: ${profileSummary.missingSection}`
                    : ' complete'
                }`
              : `${profilePct}% complete`}
          </p>
        </article>
      </div>
    </section>
  )
}
