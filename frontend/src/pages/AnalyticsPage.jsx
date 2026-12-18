import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { getPlacementAnalyticsSnapshot } from '../services/analyticsLocalService'
import { AnalyticsOverviewSection } from '../components/analytics/AnalyticsOverviewSection'
import { AnalyticsInsightsSection } from '../components/analytics/AnalyticsInsightsSection'
import { DsaAnalyticsPanel } from '../components/analytics/DsaAnalyticsPanel'
import { ProjectsAnalyticsPanel } from '../components/analytics/ProjectsAnalyticsPanel'
import { SkillsAnalyticsPanel } from '../components/analytics/SkillsAnalyticsPanel'
import { AptitudeAnalyticsPanel } from '../components/analytics/AptitudeAnalyticsPanel'
import { GoalsAnalyticsPanel } from '../components/analytics/GoalsAnalyticsPanel'

const MODULE_TABS = [
  { id: 'all', label: 'All Modules' },
  { id: 'dsa', label: 'DSA' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'aptitude', label: 'Aptitude' },
  { id: 'goals', label: 'Goals' },
]

export function AnalyticsPage() {
  const [dateRange, setDateRange] = useState('all')
  const [activeModule, setActiveModule] = useState('all')
  const [refreshTick, setRefreshTick] = useState(0)

  const handleRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1)
  }, [])

  const snapshot = useMemo(() => {
    void refreshTick
    return getPlacementAnalyticsSnapshot(dateRange)
  }, [dateRange, refreshTick])

  const showSection = (id) => activeModule === 'all' || activeModule === id

  return (
    <WorkspaceLayout
      title="Analytics"
      subtitle="Cross-module telemetry computed from local browser storage"
    >
      <div className="space-y-8">
        <AnalyticsOverviewSection
          snapshot={snapshot}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          onRefresh={handleRefresh}
        />

        {snapshot.provenance.totalRecordsCount === 0 ? (
          <section className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0B101C] p-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-[#080C15] text-[#60A5FA]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-white">
              No preparation data recorded in this view
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              {dateRange === 'all'
                ? 'Start logging DSA problems, projects, skills, aptitude tests, or goals to populate cross-module analytics.'
                : 'No records matched the selected date range. Switch to All time or log recent activity in any module.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {dateRange !== 'all' && (
                <button
                  type="button"
                  onClick={() => setDateRange('all')}
                  className="rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                >
                  Show All Time
                </button>
              )}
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
        ) : (
          <>
            <AnalyticsInsightsSection insights={snapshot.insights} />

            {/* Focused Module View Selector */}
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
      </div>
    </WorkspaceLayout>
  )
}
