import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Award,
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Code2,
  FolderGit2,
  Loader2,
  MessageSquareCode,
  RefreshCw,
  Target,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { useAuth } from '../context/useAuth'
import { normalizeApiError } from '../services/api'
import { getDashboardLiveBundle } from '../services/dashboardService'
import { APTITUDE_CATEGORIES } from '../data/aptitudePreviewData'

function SectionHeader({ icon: Icon, label, title, actionTo, actionLabel }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-[#3B82F6]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            {label}
          </span>
        </div>
        <h2 className="mt-1 text-base font-semibold tracking-tight text-white">
          {title}
        </h2>
      </div>

      {actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#080C15] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  )
}

export function DashboardPage() {
  const { user, profileCompleted } = useAuth()

  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [bundle, setBundle] = useState(null)

  const loadDashboard = useCallback(async () => {
    setIsLoading(true)
    setApiError('')
    try {
      const result = await getDashboardLiveBundle()
      setBundle(result)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setApiError(normalized.message || 'Unable to load dashboard telemetry.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const dash = bundle?.dashboard || {}
  const ov = bundle?.overview || {}
  const imp = bundle?.improvements || {}
  const featuredProjects = bundle?.featuredProjects || []

  const welcome = dash.welcome || {}
  const displayName = welcome.student_name || user?.full_name || user?.username || 'Student'
  const readinessScore = Number(dash.placement_readiness_score ?? 0)
  const readinessLevel = dash.readiness?.readiness_level || 'Getting Started'

  const dsaSummary = dash.dsa_summary || {}
  const dsaAnalytics = ov.dsa || {}
  const dsaByDiff = dsaAnalytics.by_difficulty || {}
  const dsaSolvedByDiff = dsaAnalytics.solved_by_difficulty || {}
  const dsaDifficultyCards = [
    {
      level: 'Easy',
      solved: Number(dsaSolvedByDiff.Easy ?? dsaSummary.easy_solved ?? 0),
      total: Number(dsaByDiff.Easy ?? 0),
      color: '#14B8A6',
    },
    {
      level: 'Medium',
      solved: Number(dsaSolvedByDiff.Medium ?? dsaSummary.medium_solved ?? 0),
      total: Number(dsaByDiff.Medium ?? 0),
      color: '#3B82F6',
    },
    {
      level: 'Hard',
      solved: Number(dsaSolvedByDiff.Hard ?? dsaSummary.hard_solved ?? 0),
      total: Number(dsaByDiff.Hard ?? 0),
      color: '#8B5CF6',
    },
  ]

  const dsaWeeklyVelocity = (
    Array.isArray(dsaAnalytics.weekly_activity)
      ? dsaAnalytics.weekly_activity
      : []
  ).map((wk, idx, arr) => ({
    week: idx === arr.length - 1 ? 'This Wk' : wk.week,
    solved: Number(wk.solved_count ?? 0),
  }))
  const solvedThisWeek =
    dsaWeeklyVelocity.length > 0
      ? dsaWeeklyVelocity[dsaWeeklyVelocity.length - 1].solved
      : 0

  const intSummary = dash.interviews_summary || {}
  const intAnalytics = ov.mock_interviews || {}
  const intAvg = intAnalytics.average_scores || {}
  const interviewBreakdown = [
    { area: 'Technical', score: Number(intAvg.technical_score ?? 0) },
    { area: 'Problem Solving', score: Number(intAvg.problem_solving_score ?? 0) },
    { area: 'Communication', score: Number(intAvg.communication_score ?? 0) },
    { area: 'HR / Fit', score: Number(intAvg.hr_score ?? 0) },
  ]

  const skillsAnalytics = ov.skills || {}
  const skillsByCategory = Array.isArray(skillsAnalytics.by_category)
    ? skillsAnalytics.by_category
    : []
  const totalSkillsCount = Number(
    dash.skills_count ?? skillsAnalytics.total_skills ?? 0,
  )

  const projSummary = dash.projects_summary || {}
  const aptSummary = dash.aptitude_summary || {}
  const aptAnalytics = ov.aptitude || {}
  const aptPerfMap = aptAnalytics.category_performance || {}
  const aptCategories = APTITUDE_CATEGORIES.map((cat) => ({
    category: cat,
    accuracy: Number(aptPerfMap[cat]?.accuracy_percentage ?? 0),
    testsCount: Number(aptPerfMap[cat]?.tests_count ?? 0),
  }))

  const goalsSummary = dash.goals_summary || {}
  const goalsAnalytics = ov.goals || {}
  const upcomingGoals = Array.isArray(goalsAnalytics.upcoming_deadlines)
    ? goalsAnalytics.upcoming_deadlines
    : []
  const recentGoalLogs = Array.isArray(goalsAnalytics.recent_progress_updates)
    ? goalsAnalytics.recent_progress_updates
    : []
  const recommendations = Array.isArray(imp.recommendations)
    ? imp.recommendations
    : []

  return (
    <WorkspaceLayout
      title="Student Dashboard"
      subtitle="Live placement readiness across DSA, projects, skills, mock interviews, aptitude, and goals"
    >
      <div className="space-y-6">
        {/* 1. Personalized Welcome & Connection Status */}
        <section
          aria-labelledby="dashboard-welcome-heading"
          className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B101C] p-6 sm:p-7"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#2563EB]/[0.09] to-transparent"
          />

          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-3 py-1">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      apiError ? 'bg-rose-400' : 'bg-[#14B8A6]'
                    }`}
                  />
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#14B8A6]">
                    {apiError
                      ? 'Sync Issue · Retry Required'
                      : 'Live Sync · Flask + MySQL'}
                  </span>
                </div>
                {welcome.department && welcome.graduation_year && (
                  <span className="font-mono text-[11px] text-slate-400">
                    {welcome.department} · Class of {welcome.graduation_year} · Profile{' '}
                    {welcome.profile_completion_percentage ?? 0}%
                  </span>
                )}
              </div>

              <h2
                id="dashboard-welcome-heading"
                className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl"
              >
                Welcome back, {displayName}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                Real-time telemetry calculated from your MySQL database across
                all placement preparation modules.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={loadDashboard}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B82F6]" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                )}
                <span>{isLoading ? 'Syncing...' : 'Refresh Telemetry'}</span>
              </button>

              {profileCompleted !== true && (
                <Link
                  to="/profile-setup"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6]"
                >
                  <span>Complete Profile Setup</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          {apiError && (
            <div
              role="alert"
              className="relative mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{apiError}</span>
            </div>
          )}
        </section>

        {/* 2. Overall Placement Preparation Progress (KPI Strip) */}
        <section aria-label="Overall preparation progress">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Overall Placement Readiness
            </span>
            <Link
              to="/analytics"
              className="font-mono text-[11px] text-[#60A5FA] hover:text-[#93C5FD]"
            >
              View full analytics →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Readiness Score */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Readiness Score
                </span>
                <span className="font-mono text-[11px] text-[#14B8A6]">
                  {readinessLevel}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {readinessScore}
                </span>
                <span className="text-xs text-slate-500">/ 100</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                  style={{ width: `${Math.min(100, readinessScore)}%` }}
                />
              </div>
            </div>

            {/* DSA Solved */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  DSA Problems
                </span>
                <span className="font-mono text-[11px] text-[#60A5FA] tabular-nums">
                  +{solvedThisWeek} this wk
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {dsaSummary.total_solved ?? 0}
                </span>
                <span className="text-xs text-slate-500">
                  / {dsaSummary.total_problems ?? 0} solved
                </span>
              </div>
              <p className="mt-3 font-mono text-[11px] text-slate-400 tabular-nums">
                {dsaAnalytics.solving_percentage ?? 0}% solve rate
              </p>
            </div>

            {/* Goals & Projects Progress */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Goals Completed
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {goalsSummary.active_goals ?? 0} active
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {goalsSummary.completed_goals ?? 0}
                </span>
                <span className="text-xs text-slate-500">
                  / {goalsSummary.total_goals ?? 0} goals
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-[#3B82F6]"
                  style={{
                    width: `${Math.min(
                      100,
                      Number(goalsSummary.average_completion_percentage ?? 0),
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Interview & Aptitude Composite */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Mock &amp; Aptitude
                </span>
                <span className="font-mono text-[11px] text-[#14B8A6] tabular-nums">
                  {intSummary.total_interviews ?? 0} mocks
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {intSummary.average_overall_score ?? 0}
                  <span className="text-sm font-normal text-slate-500">/10</span>
                </span>
                <span className="text-xs text-slate-400">
                  Aptitude {aptSummary.overall_accuracy_percentage ?? 0}%
                </span>
              </div>
              <p className="mt-3 font-mono text-[11px] text-slate-400 tabular-nums">
                {aptSummary.total_tests ?? 0} aptitude tests logged
              </p>
            </div>
          </div>
        </section>

        {/* 3. DSA Statistics & Mock Interview Score Breakdown */}
        <div className="grid gap-6 xl:grid-cols-12">
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-7">
            <SectionHeader
              icon={Code2}
              label="DSA Tracker"
              title="Problem-Solving Velocity & Difficulty Split"
              actionTo="/dsa"
              actionLabel="Open Tracker"
            />

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {dsaDifficultyCards.map((item) => {
                const pct =
                  item.total > 0 ? Math.round((item.solved / item.total) * 100) : 0
                return (
                  <div
                    key={item.level}
                    className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">
                        {item.level}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {item.solved}/{item.total}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dsaWeeklyVelocity}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dashDsaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.32} />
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
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A0F1A',
                      borderColor: 'rgba(255,255,255,0.12)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="solved"
                    name="Problems Solved"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    fill="url(#dashDsaFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-5">
            <SectionHeader
              icon={MessageSquareCode}
              label="Mock Interviews"
              title="Interview Score Breakdown"
              actionTo="/interviews"
              actionLabel="Log Mock"
            />

            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#080C15] px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Average Mock Score
                </p>
                <p className="mt-0.5 text-xl font-semibold text-white tabular-nums">
                  {intSummary.average_overall_score ?? 0} / 10
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Rounds Logged
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
                  {intSummary.total_interviews ?? 0}
                </p>
              </div>
            </div>

            <div className="mt-5 h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={interviewBreakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    domain={[0, 10]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="area"
                    width={102}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#CBD5E1', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A0F1A',
                      borderColor: 'rgba(255,255,255,0.12)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                    formatter={(v) => [`${v} / 10`, 'Avg Score']}
                  />
                  <Bar
                    dataKey="score"
                    name="Score"
                    fill="#3B82F6"
                    radius={[0, 5, 5, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* 4. Skills, Projects & Aptitude */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-12">
          {/* Skills Breakdown */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-4">
            <SectionHeader
              icon={Award}
              label="Skills Matrix"
              title={`Technical Skills (${totalSkillsCount})`}
              actionTo="/skills"
              actionLabel="Manage"
            />

            {skillsByCategory.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-white/[0.1] bg-[#080C15] p-6 text-center text-xs text-slate-400">
                No technical skills added yet.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {skillsByCategory.slice(0, 4).map((cat) => {
                  const pct =
                    totalSkillsCount > 0
                      ? Math.round((cat.count / totalSkillsCount) * 100)
                      : 0
                  return (
                    <div
                      key={cat.category}
                      className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-200">
                          {cat.category}
                        </span>
                        <span className="font-mono text-[11px] text-[#14B8A6] tabular-nums">
                          {cat.count} skills ({pct}%)
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-[#2563EB]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Projects Summary */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-4">
            <SectionHeader
              icon={FolderGit2}
              label="Portfolio"
              title="Projects Summary"
              actionTo="/projects"
              actionLabel="View All"
            />

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
                <div className="text-xl font-semibold text-white tabular-nums">
                  {projSummary.total ?? 0}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase text-slate-500">
                  Total
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
                <div className="text-xl font-semibold text-[#14B8A6] tabular-nums">
                  {projSummary.completed ?? 0}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase text-slate-500">
                  Completed
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
                <div className="text-xl font-semibold text-[#60A5FA] tabular-nums">
                  {projSummary.in_progress ?? 0}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase text-slate-500">
                  Active
                </div>
              </div>
            </div>

            {featuredProjects.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#080C15] p-6 text-center text-xs text-slate-400">
                No projects logged yet.
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {featuredProjects.map((project) => (
                  <div
                    key={project.project_id}
                    className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium text-white">
                        {project.title}
                      </span>
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 font-mono text-[10px] ${
                          project.project_status === 'Completed'
                            ? 'bg-[#14B8A6]/15 text-[#14B8A6]'
                            : 'bg-[#2563EB]/15 text-[#60A5FA]'
                        }`}
                      >
                        {project.project_status}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                      {Array.isArray(project.technologies_used)
                        ? project.technologies_used.join(' · ')
                        : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Aptitude Practice Summary */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 md:col-span-2 xl:col-span-4">
            <SectionHeader
              icon={BrainCircuit}
              label="Aptitude"
              title="Aptitude Practice Summary"
              actionTo="/aptitude"
              actionLabel="Practice"
            />

            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#080C15] px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Overall Accuracy
                </p>
                <p className="mt-0.5 text-xl font-semibold text-white tabular-nums">
                  {aptSummary.overall_accuracy_percentage ?? 0}%
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Tests Taken
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#60A5FA] tabular-nums">
                  {aptSummary.total_tests ?? 0}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {aptCategories.map((cat) => (
                <div
                  key={cat.category}
                  className="rounded-lg border border-white/[0.07] bg-[#080C15] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">{cat.category}</span>
                    <span className="font-mono text-[11px] text-[#14B8A6] tabular-nums">
                      {cat.testsCount > 0 ? `${cat.accuracy}%` : '—'}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-[#14B8A6]"
                      style={{ width: `${cat.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 5. Upcoming Goals & Improvement Suggestions / Recent Updates */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-6">
            <SectionHeader
              icon={Target}
              label="Goal Management"
              title="Upcoming Goals & Deadlines"
              actionTo="/goals"
              actionLabel="All Goals"
            />

            {upcomingGoals.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-white/[0.1] bg-[#080C15] p-6 text-center text-xs text-slate-400">
                No active upcoming goals right now.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {upcomingGoals.map((goal) => (
                  <div
                    key={goal.goal_id}
                    className="rounded-xl border border-white/[0.07] bg-[#080C15] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-white">
                        {goal.title}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                        <CalendarClock className="h-3 w-3 text-[#3B82F6]" />
                        {goal.deadline}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                      <span>{goal.goal_type} Goal</span>
                      <span>
                        {goal.current_progress} / {goal.target_value} (
                        {goal.completion_percentage}%)
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                        style={{ width: `${goal.completion_percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-6">
            <SectionHeader
              icon={Activity}
              label="Recommendations & Activity"
              title="Focus Areas & Recent Progress"
              actionTo="/analytics"
              actionLabel="Analytics"
            />

            {recommendations.length === 0 && recentGoalLogs.length === 0 ? (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-4 text-xs text-teal-100">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
                <span>
                  Log practice items across DSA, Projects, Interviews, or Goals
                  to surface personalized insights.
                </span>
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {recommendations.slice(0, 3).map((rec, idx) => (
                  <li
                    key={`${rec.module}-${idx}`}
                    className="flex items-start justify-between gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span className="font-mono text-[10px] uppercase text-amber-300">
                          {rec.module} · {rec.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-white">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {rec.message}
                      </p>
                    </div>
                  </li>
                ))}

                {recentGoalLogs.slice(0, 2).map((entry) => (
                  <li
                    key={entry.progress_id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
                  >
                    <div className="min-w-0">
                      <span className="inline-block rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                        Goal Update
                      </span>
                      <p className="mt-1.5 truncate text-xs font-medium text-slate-200">
                        {entry.goal_title || `Goal #${entry.goal_id}`}{' '}
                        ({entry.progress_increment > 0 ? `+${entry.progress_increment}` : entry.progress_increment})
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  )
}
