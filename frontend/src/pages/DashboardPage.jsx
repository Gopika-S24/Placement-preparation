import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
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
import { DASHBOARD_PREVIEW_DATA } from '../data/dashboardPreviewData'
import {
  fetchDashboardOverview,
  normalizeDashboardError,
} from '../services/dashboardService'

function PreviewBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
      Sample Preview
    </span>
  )
}

function SectionHeader({ icon: Icon, label, title, actionTo, actionLabel, isPreview }) {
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

      <div className="flex items-center gap-2">
        {isPreview && <PreviewBadge />}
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
    </div>
  )
}

export function DashboardPage() {
  const { user, profileCompleted } = useAuth()

  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [isBackendConnected, setIsBackendConnected] = useState(false)
  const [livePayload, setLivePayload] = useState(null)

  const loadDashboard = useCallback(async () => {
    setIsLoading(true)
    setApiError('')
    try {
      const result = await fetchDashboardOverview()
      setIsBackendConnected(Boolean(result?.connected))
      setLivePayload(result)
    } catch (err) {
      const normalized = normalizeDashboardError(err)
      setIsBackendConnected(false)
      setLivePayload(null)
      setApiError(normalized.message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function initialSync() {
      try {
        const result = await fetchDashboardOverview()
        if (!cancelled) {
          setIsBackendConnected(Boolean(result?.connected))
          setLivePayload(result)
          setApiError('')
        }
      } catch (err) {
        if (!cancelled) {
          const normalized = normalizeDashboardError(err)
          setIsBackendConnected(false)
          setLivePayload(null)
          setApiError(normalized.message)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    initialSync()

    return () => {
      cancelled = true
    }
  }, [])

  const displayName = user?.full_name || user?.username || 'Student'
  // Always use explicitly labelled static preview data when backend dashboard
  // contract fields are not yet live or finalized.
  const viewData = DASHBOARD_PREVIEW_DATA
  const showPreviewLabels = !isBackendConnected || !livePayload?.dashboard

  const weeklyHoursPct = Math.min(
    100,
    Math.round(
      (viewData.weeklyLoggedHours / viewData.weeklyTargetHours) * 100,
    ),
  )

  return (
    <WorkspaceLayout
      title="Student Dashboard"
      subtitle="Placement readiness overview across DSA, projects, skills, interviews, and goals"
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
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#080C15] px-3 py-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isBackendConnected ? 'bg-[#14B8A6]' : 'bg-amber-400'
                  }`}
                />
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  {isBackendConnected
                    ? 'Connected · GET /api/dashboard'
                    : 'UI Preview Mode · Awaiting Backend API'}
                </span>
              </div>

              <h2
                id="dashboard-welcome-heading"
                className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl"
              >
                Welcome back, {displayName}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                Track your daily DSA consistency, project milestones, mock
                interview scores, and aptitude accuracy from one placement
                command center.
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
                  <span>Review Profile Setup</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* Transparent Backend Notice */}
          {!isLoading && apiError && (
            <div
              role="status"
              className="relative mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3.5 text-xs leading-relaxed text-amber-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-medium text-amber-200">
                  Live backend data is not connected ({apiError})
                </p>
                <p className="mt-0.5 text-amber-100/80">
                  The widgets below display clearly labelled{' '}
                  <strong>Sample Preview</strong> data for layout verification
                  only and do not represent actual student records.
                </p>
              </div>
            </div>
          )}

          {!isLoading && isBackendConnected && (
            <div
              role="status"
              className="relative mt-5 flex items-start gap-2.5 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-3.5 text-xs leading-relaxed text-teal-100"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>
                Connected to <code>GET /api/dashboard</code>. Preview labels
                remain active on modules whose exact JSON schema keys are pending
                finalization in <code>API_CONTRACT.md</code>.
              </span>
            </div>
          )}
        </section>

        {/* 2. Overall Placement Preparation Progress (KPI Strip) */}
        <section aria-label="Overall preparation progress">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Overall Placement Readiness
            </span>
            {showPreviewLabels && <PreviewBadge />}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Readiness Score */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Readiness Score
                </span>
                <span className="font-mono text-[11px] text-[#14B8A6]">
                  {viewData.readinessDelta}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {viewData.readinessScore}
                </span>
                <span className="text-xs text-slate-500">/ 100</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                  style={{ width: `${viewData.readinessScore}%` }}
                />
              </div>
            </div>

            {/* DSA Solved */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  DSA Problems
                </span>
                <span className="font-mono text-[11px] text-[#60A5FA]">
                  +{viewData.dsaStats.weeklySolved} this wk
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {viewData.dsaStats.totalSolved}
                </span>
                <span className="text-xs text-slate-500">solved</span>
              </div>
              <p className="mt-3 font-mono text-[11px] text-slate-400">
                {viewData.dsaStats.accuracyRate}% recall accuracy (sample)
              </p>
            </div>

            {/* Weekly Study Cadence */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Weekly Target
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {weeklyHoursPct}%
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {viewData.weeklyLoggedHours}h
                </span>
                <span className="text-xs text-slate-500">
                  / {viewData.weeklyTargetHours}h
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-[#3B82F6]"
                  style={{ width: `${weeklyHoursPct}%` }}
                />
              </div>
            </div>

            {/* Interview & Aptitude Composite */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Mock &amp; Aptitude Avg
                </span>
                <span className="font-mono text-[11px] text-[#14B8A6]">
                  {viewData.interviewProgress.totalRounds} mocks
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-semibold text-white">
                  {viewData.interviewProgress.averageScore}%
                </span>
                <span className="text-xs text-slate-400">
                  Aptitude {viewData.aptitudeSummary.overallAccuracy}%
                </span>
              </div>
              <p className="mt-3 font-mono text-[11px] text-slate-400">
                {viewData.aptitudeSummary.testsCompleted} aptitude drills logged
              </p>
            </div>
          </div>
        </section>

        {/* 3. DSA Problem-Solving Statistics & 6. Interview Preparation Progress */}
        <div className="grid gap-6 xl:grid-cols-12">
          {/* DSA Statistics Panel */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-7">
            <SectionHeader
              icon={Code2}
              label="DSA Tracker"
              title="Problem-Solving Velocity & Difficulty Split"
              actionTo="/dsa"
              actionLabel="Open Tracker"
              isPreview={showPreviewLabels}
            />

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {viewData.dsaStats.difficulty.map((item) => {
                const pct = Math.round((item.solved / item.total) * 100)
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
                  data={viewData.dsaStats.weeklyVelocity}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dashDsaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="dashRevFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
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
                  <Area
                    type="monotone"
                    dataKey="revisions"
                    name="Revisions"
                    stroke="#14B8A6"
                    strokeWidth={2}
                    fill="url(#dashRevFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Mock Interview Progress Panel */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-5">
            <SectionHeader
              icon={MessageSquareCode}
              label="Mock Interviews"
              title="Interview Score Breakdown"
              actionTo="/interviews"
              actionLabel="Log Mock"
              isPreview={showPreviewLabels}
            />

            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#080C15] px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Average Mock Score
                </p>
                <p className="mt-0.5 text-xl font-semibold text-white tabular-nums">
                  {viewData.interviewProgress.averageScore} / 100
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Rounds Logged
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
                  {viewData.interviewProgress.totalRounds}
                </p>
              </div>
            </div>

            <div className="mt-5 h-56 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={viewData.interviewProgress.breakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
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

        {/* 4. Technical Skills Overview, 5. Projects Summary & 7. Aptitude Practice Summary */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-12">
          {/* Technical Skills Overview */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-4">
            <SectionHeader
              icon={Award}
              label="Skills Matrix"
              title="Technical Skills Overview"
              actionTo="/skills"
              actionLabel="Manage"
              isPreview={showPreviewLabels}
            />

            <div className="mt-5 space-y-3.5">
              {viewData.skillsOverview.map((skill) => (
                <div
                  key={skill.name}
                  className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-200">
                      {skill.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#14B8A6] tabular-nums">
                      {skill.percent}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${skill.percent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                    Proficiency: {skill.proficiency}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Projects Summary */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 xl:col-span-4">
            <SectionHeader
              icon={FolderGit2}
              label="Portfolio"
              title="Projects Summary"
              actionTo="/projects"
              actionLabel="View All"
              isPreview={showPreviewLabels}
            />

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
                <div className="text-xl font-semibold text-white tabular-nums">
                  {viewData.projectsSummary.total}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase text-slate-500">
                  Total
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
                <div className="text-xl font-semibold text-[#14B8A6] tabular-nums">
                  {viewData.projectsSummary.completed}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase text-slate-500">
                  Completed
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
                <div className="text-xl font-semibold text-[#60A5FA] tabular-nums">
                  {viewData.projectsSummary.inProgress}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase text-slate-500">
                  Active
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {viewData.projectsSummary.featured.map((project) => (
                <div
                  key={project.title}
                  className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-white">
                      {project.title}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] ${
                        project.status === 'Completed'
                          ? 'bg-[#14B8A6]/15 text-[#14B8A6]'
                          : 'bg-[#2563EB]/15 text-[#60A5FA]'
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    {project.stack}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Aptitude Practice Summary */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 md:col-span-2 xl:col-span-4">
            <SectionHeader
              icon={BrainCircuit}
              label="Aptitude"
              title="Aptitude Practice Summary"
              actionTo="/aptitude"
              actionLabel="Practice"
              isPreview={showPreviewLabels}
            />

            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#080C15] px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Overall Accuracy
                </p>
                <p className="mt-0.5 text-xl font-semibold text-white tabular-nums">
                  {viewData.aptitudeSummary.overallAccuracy}%
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Tests Taken
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#60A5FA] tabular-nums">
                  {viewData.aptitudeSummary.testsCompleted}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {viewData.aptitudeSummary.categories.map((cat) => (
                <div
                  key={cat.category}
                  className="rounded-lg border border-white/[0.07] bg-[#080C15] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">{cat.category}</span>
                    <span className="font-mono text-[11px] text-[#14B8A6] tabular-nums">
                      {cat.accuracy}%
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

        {/* 8. Upcoming Goals & Deadlines + 9. Recent Activities */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Upcoming Goals & Deadlines */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-6">
            <SectionHeader
              icon={Target}
              label="Goal Management"
              title="Upcoming Goals & Deadlines"
              actionTo="/goals"
              actionLabel="All Goals"
              isPreview={showPreviewLabels}
            />

            <div className="mt-5 space-y-3">
              {viewData.upcomingGoals.map((goal) => {
                const pct = Math.round((goal.progress / goal.target) * 100)
                return (
                  <div
                    key={goal.title}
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
                      <span>{goal.type} Goal</span>
                      <span>
                        {goal.progress} / {goal.target} ({pct}%)
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Recent Activities */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-6">
            <SectionHeader
              icon={Activity}
              label="Activity Feed"
              title="Recent Activities"
              actionTo="/analytics"
              actionLabel="Analytics"
              isPreview={showPreviewLabels}
            />

            <ul className="mt-5 space-y-3">
              {viewData.recentActivities.map((act) => (
                <li
                  key={act.title}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
                >
                  <div className="min-w-0">
                    <span className="inline-block rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                      {act.module}
                    </span>
                    <p className="mt-1.5 text-xs font-medium text-slate-200">
                      {act.title}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500">
                    {act.timestamp}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  )
}
