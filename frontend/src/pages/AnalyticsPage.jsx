import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BarChart3,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { useAuth } from '../context/useAuth'
import { normalizeApiError } from '../services/api'
import { getLiveAnalyticsBundle } from '../services/analyticsService'
import { AnalyticsOverviewSection } from '../components/analytics/AnalyticsOverviewSection'
import { StudyPlanGeneratorSection } from '../components/analytics/StudyPlanGeneratorSection'
import { DsaAnalyticsPanel } from '../components/analytics/DsaAnalyticsPanel'
import { ProjectsAnalyticsPanel } from '../components/analytics/ProjectsAnalyticsPanel'
import { SkillsAnalyticsPanel } from '../components/analytics/SkillsAnalyticsPanel'
import { AptitudeAnalyticsPanel } from '../components/analytics/AptitudeAnalyticsPanel'
import { GoalsAnalyticsPanel } from '../components/analytics/GoalsAnalyticsPanel'
import { InterviewAnalyticsSection } from '../components/interviews/InterviewAnalyticsSection'

const MODULE_TABS = [
  { id: 'all', label: 'All Modules' },
  { id: 'dsa', label: 'DSA' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'interviews', label: 'Mock Interviews' },
  { id: 'aptitude', label: 'Aptitude' },
  { id: 'goals', label: 'Goals' },
]

export function AnalyticsPage() {
  const { user } = useAuth()
  const [trendPeriod, setTrendPeriod] = useState('weekly')
  const [activeModule, setActiveModule] = useState('all')
  const [snapshot, setSnapshot] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const bundle = await getLiveAnalyticsBundle(trendPeriod)
      setSnapshot(bundle)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(
        normalized.message || 'Unable to load dashboard analytics.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [trendPeriod])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  const showSection = (id) => activeModule === 'all' || activeModule === id

  return (
    <WorkspaceLayout
      title="Dashboard & Analytics"
      subtitle="Monitor your placement preparation journey through progress insights, performance trends, and achievement statistics."
    >
      <div className="space-y-8">
        {loadError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={fetchAnalytics}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 font-medium text-rose-100 hover:bg-rose-500/25 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {isLoading && !snapshot ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0B101C] p-12 text-xs text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
            <span>Loading your placement dashboard and analytics...</span>
          </div>
        ) : snapshot ? (
          <>
            <AnalyticsOverviewSection
              snapshot={snapshot}
              studentFallbackName={user?.full_name || user?.username || 'Student'}
              trendPeriod={trendPeriod}
              isLoading={isLoading}
              onTrendPeriodChange={setTrendPeriod}
              onRefresh={fetchAnalytics}
            />

            {/* Section 3: Placement Preparation Analysis */}
            {snapshot.readiness?.categories?.length > 0 && (
              <section
                aria-labelledby="analytics-readiness-heading"
                className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
                      Weighted Readiness Breakdown
                    </p>
                    <h2
                      id="analytics-readiness-heading"
                      className="mt-1 text-lg font-semibold text-white sm:text-xl"
                    >
                      Placement Preparation Analysis
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Overall score: {snapshot.readiness.placement_readiness_score} / 100 ·{' '}
                      {snapshot.readiness.readiness_level}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {snapshot.readiness.categories.map((cat) => (
                    <div
                      key={cat.category}
                      className="rounded-xl border border-white/[0.07] bg-[#080C15] p-4 text-xs transition-colors hover:border-white/[0.14]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white">
                          {cat.label}
                        </span>
                        <span className="font-mono text-[#14B8A6] tabular-nums">
                          {cat.score} / {cat.max_score}
                        </span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                          style={{
                            width: `${Math.min(100, Number(cat.normalized_percentage || 0))}%`,
                          }}
                        />
                      </div>
                      <p className="mt-2.5 font-mono text-[10px] text-slate-400">
                        {cat.details} (Weight {cat.weight}%)
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {snapshot.provenance.totalRecordsCount === 0 ? (
              <>
                <section className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0B101C] p-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-[#080C15] text-[#60A5FA]">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-white">
                    No preparation data recorded yet
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                    Start logging DSA problems, projects, skills, mock interviews,
                    aptitude tests, or goals to populate cross-module analytics.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    <Link
                      to="/dsa"
                      className="rounded-md border border-white/[0.12] bg-[#080C15] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white"
                    >
                      Open DSA Tracker
                    </Link>
                    <Link
                      to="/goals"
                      className="rounded-md border border-white/[0.12] bg-[#080C15] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white"
                    >
                      Open Goals
                    </Link>
                  </div>
                </section>

                <StudyPlanGeneratorSection />
              </>
            ) : (
              <>
                <StudyPlanGeneratorSection />

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0B101C] px-4 py-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Module Breakdown View
                  </span>
                  <div
                    role="tablist"
                    aria-label="Filter analytics by module"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {MODULE_TABS.map((tab) => {
                      const isActive = activeModule === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveModule(tab.id)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#2563EB] text-white'
                              : 'border border-white/[0.08] bg-[#080C15] text-slate-300 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {showSection('dsa') && (
                  <DsaAnalyticsPanel
                    dsa={snapshot.dsa}
                    provenance={snapshot.provenance.byModule.dsa}
                  />
                )}

                {showSection('projects') && (
                  <ProjectsAnalyticsPanel
                    projects={snapshot.projects}
                    provenance={snapshot.provenance.byModule.projects}
                  />
                )}

                {showSection('skills') && (
                  <SkillsAnalyticsPanel
                    skills={snapshot.skills}
                    provenance={snapshot.provenance.byModule.skills}
                  />
                )}

                {showSection('interviews') && (
                  <InterviewAnalyticsSection
                    analytics={snapshot.interviews}
                    onSelectInterview={() => {}}
                    showRecentInterviews={false}
                  />
                )}

                {showSection('aptitude') && (
                  <AptitudeAnalyticsPanel
                    aptitude={snapshot.aptitude}
                    provenance={snapshot.provenance.byModule.aptitude}
                  />
                )}

                {showSection('goals') && (
                  <GoalsAnalyticsPanel
                    goals={snapshot.goals}
                    provenance={snapshot.provenance.byModule.goals}
                  />
                )}
              </>
            )}
          </>
        ) : null}
      </div>
    </WorkspaceLayout>
  )
}
