import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  History,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react'
import { normalizeApiError } from '../../services/api'
import {
  deleteStudyPlan,
  generateStudyPlan,
  getStudyPlanById,
  listStudyPlans,
  toggleStudyPlanActivity,
} from '../../services/studyPlanService'

function priorityBadgeClass(priority) {
  const p = String(priority || '').toLowerCase()
  if (p === 'high') {
    return 'border-rose-500/35 bg-rose-500/15 text-rose-300'
  }
  if (p === 'low') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  return 'border-amber-400/35 bg-amber-400/15 text-amber-300'
}

function moduleStatusBadgeClass(status) {
  const s = String(status || '').toLowerCase()
  if (s.includes('strong')) {
    return 'border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6]'
  }
  if (s.includes('not tracked') || s.includes('untracked')) {
    return 'border-white/[0.12] bg-white/[0.04] text-slate-400'
  }
  return 'border-amber-400/30 bg-amber-400/10 text-amber-300'
}

function formatCreatedAt(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function StudyPlanGeneratorSection() {
  const [durationType, setDurationType] = useState('weekly')
  const [savedPlans, setSavedPlans] = useState([])
  const [activePlan, setActivePlan] = useState(null)
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  const [isLoadingPlan, setIsLoadingPlan] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [updatingActivityId, setUpdatingActivityId] = useState(null)
  const [showHistory, setShowHistory] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  const loadPlansForUser = useCallback(async (preferredDuration = 'weekly') => {
    setIsLoadingHistory(true)
    setErrorMessage('')
    try {
      const items = await listStudyPlans()
      setSavedPlans(items)

      const matching = items.find((p) => p.duration_type === preferredDuration)
      if (matching) {
        const full = await getStudyPlanById(matching.plan_id)
        setActivePlan(full)
      } else {
        setActivePlan(null)
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setErrorMessage(normalized.message || 'Unable to load saved study plans.')
    } finally {
      setIsLoadingHistory(false)
    }
  }, [])

  useEffect(() => {
    loadPlansForUser('weekly')
  }, [loadPlansForUser])

  const handleSelectDuration = async (nextDuration) => {
    if (nextDuration === durationType || isGenerating) return
    setDurationType(nextDuration)
    setErrorMessage('')
    setStatusMessage('')

    const matching = savedPlans.find((p) => p.duration_type === nextDuration)
    if (!matching) {
      setActivePlan(null)
      return
    }

    setIsLoadingPlan(true)
    try {
      const full = await getStudyPlanById(matching.plan_id)
      setActivePlan(full)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setErrorMessage(normalized.message || 'Unable to load selected study plan.')
    } finally {
      setIsLoadingPlan(false)
    }
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    setErrorMessage('')
    setStatusMessage('')
    try {
      const newPlan = await generateStudyPlan(durationType)
      if (newPlan) {
        setActivePlan(newPlan)
        const summaryItem = {
          plan_id: newPlan.plan_id,
          duration_type: newPlan.duration_type,
          title: newPlan.title,
          summary: newPlan.summary,
          model_name: newPlan.model_name,
          total_activities: newPlan.total_activities,
          completed_count: newPlan.completed_count,
          completion_percentage: newPlan.completion_percentage,
          created_at: newPlan.created_at,
          updated_at: newPlan.updated_at,
        }
        setSavedPlans((prev) => [
          summaryItem,
          ...prev.filter((p) => p.plan_id !== newPlan.plan_id),
        ])
        setStatusMessage(
          `Generated a personalized ${durationType} study plan and saved it to your account.`,
        )
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setErrorMessage(
        normalized.message || 'Failed to generate AI study plan. Please try again.',
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const handleOpenSavedPlan = async (summary) => {
    setIsLoadingPlan(true)
    setErrorMessage('')
    setStatusMessage('')
    try {
      const full = await getStudyPlanById(summary.plan_id)
      if (full) {
        setDurationType(full.duration_type)
        setActivePlan(full)
        setShowHistory(false)
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setErrorMessage(normalized.message || 'Unable to open saved study plan.')
    } finally {
      setIsLoadingPlan(false)
    }
  }

  const handleDeleteSavedPlan = async (planId) => {
    setErrorMessage('')
    try {
      await deleteStudyPlan(planId)
      const nextList = savedPlans.filter((p) => p.plan_id !== planId)
      setSavedPlans(nextList)
      if (activePlan?.plan_id === planId) {
        const fallback = nextList.find((p) => p.duration_type === durationType)
        if (fallback) {
          const full = await getStudyPlanById(fallback.plan_id)
          setActivePlan(full)
        } else {
          setActivePlan(null)
        }
      }
      setStatusMessage('Study plan deleted.')
    } catch (err) {
      const normalized = normalizeApiError(err)
      setErrorMessage(normalized.message || 'Failed to delete study plan.')
    }
  }

  const handleToggleActivity = async (activityId) => {
    if (!activePlan || updatingActivityId) return
    const currentSet = new Set(activePlan.completed_activities || [])
    const nextCompleted = !currentSet.has(activityId)
    const previousPlan = activePlan

    // Optimistic UI update
    const nextSet = new Set(currentSet)
    if (nextCompleted) {
      nextSet.add(activityId)
    } else {
      nextSet.delete(activityId)
    }
    const nextCompletedList = Array.from(nextSet)
    const total = activePlan.total_activities || 0
    const nextPct =
      total > 0 ? Math.round((nextCompletedList.length / total) * 1000) / 10 : 0

    setActivePlan({
      ...activePlan,
      completed_activities: nextCompletedList,
      completed_count: nextCompletedList.length,
      completion_percentage: nextPct,
    })
    setUpdatingActivityId(activityId)
    setErrorMessage('')

    try {
      const updated = await toggleStudyPlanActivity(
        activePlan.plan_id,
        activityId,
        nextCompleted,
      )
      if (updated) {
        setActivePlan(updated)
        setSavedPlans((prev) =>
          prev.map((item) =>
            item.plan_id === updated.plan_id
              ? {
                  ...item,
                  completed_count: updated.completed_count,
                  completion_percentage: updated.completion_percentage,
                  updated_at: updated.updated_at,
                }
              : item,
          ),
        )
      }
    } catch (err) {
      setActivePlan(previousPlan)
      const normalized = normalizeApiError(err)
      setErrorMessage(
        normalized.message || 'Unable to save activity progress. Please retry.',
      )
    } finally {
      setUpdatingActivityId(null)
    }
  }

  const completedSet = useMemo(
    () => new Set(activePlan?.completed_activities || []),
    [activePlan],
  )

  const planDays = activePlan?.plan_data?.days || []
  const planPhases = activePlan?.plan_data?.phases || []
  const moduleStatuses = activePlan?.plan_data?.module_status || []
  const recommendations = activePlan?.recommendations || []
  const weakAreas = activePlan?.weak_areas || []

  return (
    <section
      aria-labelledby="study-plan-generator-heading"
      className="space-y-6 rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
    >
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 lg:flex-row lg:items-start">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B82F6]/35 bg-[#2563EB]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#93C5FD]">
            <Sparkles className="h-3 w-3 shrink-0 text-[#14B8A6]" />
            AI-Powered · Personalized Roadmap
          </span>
          <h2
            id="study-plan-generator-heading"
            className="mt-2.5 text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            AI-Powered Study Plan Generator
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
            Get a personalized preparation roadmap based on your progress, goals,
            and areas for improvement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Duration Selector */}
          <div
            role="group"
            aria-label="Study plan duration"
            className="inline-flex rounded-lg border border-white/[0.1] bg-[#080C15] p-1"
          >
            {[
              { id: 'weekly', label: 'Weekly Study Plan' },
              { id: 'monthly', label: 'Monthly Study Plan' },
            ].map((opt) => {
              const selected = durationType === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectDuration(opt.id)}
                  aria-pressed={selected}
                  disabled={isGenerating}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                    selected
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* Saved Plans Toggle */}
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            <History className="h-3.5 w-3.5 text-[#60A5FA]" />
            <span>Saved Plans ({savedPlans.length})</span>
          </button>

          {/* Generate / Regenerate Button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#2563EB] to-[#14B8A6] px-4 py-2 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Generating...</span>
              </>
            ) : activePlan ? (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Regenerate Plan</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Generate Study Plan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Saved Plans History Drawer */}
      {showHistory && (
        <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#60A5FA]">
              Previously Generated Study Plans
            </h3>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="font-mono text-[11px] text-slate-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
          {savedPlans.length === 0 ? (
            <p className="text-xs text-slate-500">
              No saved study plans yet. Generate your first weekly or monthly
              plan above.
            </p>
          ) : (
            <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {savedPlans.map((item) => {
                const isSelected = activePlan?.plan_id === item.plan_id
                return (
                  <li
                    key={item.plan_id}
                    className={`flex items-start justify-between gap-2 rounded-lg border p-3 text-xs transition-colors ${
                      isSelected
                        ? 'border-[#3B82F6]/50 bg-[#2563EB]/10'
                        : 'border-white/[0.07] bg-[#0B101C] hover:border-white/[0.18]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenSavedPlan(item)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#14B8A6]">
                          {item.duration_type}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          {formatCreatedAt(item.created_at)}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
                        {item.completed_count}/{item.total_activities} completed (
                        {item.completion_percentage}%)
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedPlan(item.plan_id)}
                      aria-label={`Delete ${item.title}`}
                      className="shrink-0 rounded border border-white/[0.08] p-1 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {/* Alerts */}
      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 font-medium text-rose-100 hover:bg-rose-500/25 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {statusMessage && !errorMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-4 py-2.5 text-xs text-teal-100"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
            {statusMessage}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="font-mono text-[11px] text-teal-200 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading / Empty / Active Plan States */}
      {isGenerating ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#3B82F6]/25 bg-[#080C15] px-6 py-12 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#14B8A6]" />
          <p className="text-sm font-semibold text-white">
            Analyzing your preparation data &amp; building your {durationType}{' '}
            plan...
          </p>
          <p className="max-w-md text-xs text-slate-400">
            Reviewing DSA progress, Projects, Technical Skills, Mock Interviews,
            Aptitude tests, and Goals using Google Gemini AI.
          </p>
        </div>
      ) : isLoadingHistory || isLoadingPlan ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C15] p-10 text-xs text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
          <span>Loading your saved study plan...</span>
        </div>
      ) : !activePlan ? (
        <div className="rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#3B82F6]/30 bg-[#2563EB]/15 text-[#60A5FA]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-white sm:text-base">
            No {durationType} study plan generated yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-400">
            Click <strong className="text-slate-200">Generate Study Plan</strong>{' '}
            to let Gemini analyze all six of your placement preparation modules
            and build a tailored{' '}
            {durationType === 'weekly'
              ? '7-day daily schedule'
              : '30-day 4-phase roadmap'}
            .
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#2563EB] to-[#14B8A6] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Generate {durationType === 'weekly' ? 'Weekly' : 'Monthly'} Plan</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Plan Summary + Progress */}
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-[#14B8A6]/35 bg-[#14B8A6]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
                    {activePlan.duration_type === 'weekly'
                      ? 'Weekly · 7 Days'
                      : 'Monthly · 4 Phases'}
                  </span>
                  {activePlan.plan_data?.start_date &&
                    activePlan.plan_data?.end_date && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 tabular-nums">
                        <CalendarDays className="h-3 w-3 text-[#60A5FA]" />
                        {activePlan.plan_data.start_date} →{' '}
                        {activePlan.plan_data.end_date}
                      </span>
                    )}
                </div>
                <h3 className="mt-2 text-base font-semibold text-white sm:text-lg">
                  {activePlan.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {activePlan.summary}
                </p>
              </div>

              <div className="w-full shrink-0 rounded-lg border border-white/[0.08] bg-[#0B101C] p-3 sm:w-56">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[10px] uppercase text-slate-400">
                    Plan Progress
                  </span>
                  <span className="font-mono font-semibold text-[#14B8A6] tabular-nums">
                    {activePlan.completion_percentage}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Number(activePlan.completion_percentage || 0))}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[10px] text-slate-400 tabular-nums">
                  {activePlan.completed_count} of {activePlan.total_activities}{' '}
                  activities completed
                </p>
              </div>
            </div>

            {/* 6-Module Status Snapshot */}
            {moduleStatuses.length > 0 && (
              <div className="mt-4 grid gap-2 border-t border-white/[0.07] pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {moduleStatuses.map((ms) => (
                  <div
                    key={ms.module}
                    className="rounded-lg border border-white/[0.06] bg-[#0B101C] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">
                        {ms.module}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase ${moduleStatusBadgeClass(
                          ms.status,
                        )}`}
                      >
                        {ms.status}
                      </span>
                    </div>
                    {ms.note && (
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {ms.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weekly 7-Day Schedule */}
          {activePlan.duration_type === 'weekly' && planDays.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {planDays.map((day) => {
                const dayActivities = day.activities || []
                const dayDone = dayActivities.filter((a) =>
                  completedSet.has(a.id),
                ).length
                return (
                  <article
                    key={day.day_number}
                    className="flex flex-col rounded-xl border border-white/[0.08] bg-[#080C15] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.06] pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                            {day.day_label}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {day.date}
                          </span>
                        </div>
                        <h4 className="mt-1 text-sm font-semibold text-white">
                          {day.focus_module}
                        </h4>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded border border-white/[0.1] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        <Clock className="h-3 w-3 text-[#14B8A6]" />
                        {day.study_duration}
                      </span>
                    </div>

                    {day.topics?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {day.topics.map((topic, i) => (
                          <span
                            key={`${day.day_number}-topic-${i}`}
                            className="rounded border border-[#3B82F6]/25 bg-[#2563EB]/10 px-2 py-0.5 font-mono text-[10px] text-[#93C5FD]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                      {day.daily_target && (
                        <p>
                          <strong className="text-slate-300">Target:</strong>{' '}
                          {day.daily_target}
                        </p>
                      )}
                      {day.expected_outcome && (
                        <p>
                          <strong className="text-slate-300">Outcome:</strong>{' '}
                          {day.expected_outcome}
                        </p>
                      )}
                    </div>

                    {dayActivities.length > 0 && (
                      <div className="mt-4 flex-1 border-t border-white/[0.06] pt-3">
                        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase text-slate-500">
                          <span>Activities</span>
                          <span className="text-[#14B8A6] tabular-nums">
                            {dayDone}/{dayActivities.length} done
                          </span>
                        </div>
                        <ul className="space-y-2">
                          {dayActivities.map((act) => {
                            const isDone = completedSet.has(act.id)
                            const isBusy = updatingActivityId === act.id
                            return (
                              <li key={act.id}>
                                <button
                                  type="button"
                                  onClick={() => handleToggleActivity(act.id)}
                                  disabled={isBusy}
                                  className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                    isDone
                                      ? 'border-[#14B8A6]/30 bg-[#14B8A6]/[0.07]'
                                      : 'border-white/[0.06] bg-[#0B101C] hover:border-white/[0.16]'
                                  }`}
                                >
                                  {isBusy ? (
                                    <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#60A5FA]" />
                                  ) : isDone ? (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
                                  ) : (
                                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={`font-medium ${
                                        isDone
                                          ? 'text-slate-400 line-through'
                                          : 'text-slate-100'
                                      }`}
                                    >
                                      {act.title}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
                                      <span className="text-[#60A5FA]">
                                        {act.module}
                                      </span>
                                      {act.duration && <span>· {act.duration}</span>}
                                      {act.target && <span>· {act.target}</span>}
                                    </div>
                                  </div>
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}

          {/* Monthly 4-Phase Roadmap */}
          {activePlan.duration_type === 'monthly' && planPhases.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-2">
              {planPhases.map((phase) => {
                const phaseActivities = phase.activities || []
                const phaseDone = phaseActivities.filter((a) =>
                  completedSet.has(a.id),
                ).length
                return (
                  <article
                    key={phase.phase_number}
                    className="flex flex-col rounded-xl border border-white/[0.08] bg-[#080C15] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.06] pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded border border-[#3B82F6]/30 bg-[#2563EB]/15 px-2 py-0.5 font-mono text-[10px] uppercase text-[#93C5FD]">
                            Phase {phase.phase_number}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {phase.date_range}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-semibold text-white">
                          {phase.title}
                        </h4>
                      </div>
                      <span className="font-mono text-[10px] text-[#14B8A6] tabular-nums">
                        {phaseDone}/{phaseActivities.length} done
                      </span>
                    </div>

                    {phase.focus_summary && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-400">
                        {phase.focus_summary}
                      </p>
                    )}

                    {phase.modules_covered?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {phase.modules_covered.map((mod, i) => (
                          <span
                            key={`${phase.phase_number}-mod-${i}`}
                            className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {mod}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {phase.weekly_milestone && (
                        <div className="rounded-lg border border-white/[0.06] bg-[#0B101C] p-2.5 text-[11px]">
                          <p className="inline-flex items-center gap-1 font-mono text-[9px] uppercase text-[#14B8A6]">
                            <Target className="h-3 w-3" />
                            Milestone
                          </p>
                          <p className="mt-1 text-slate-300">
                            {phase.weekly_milestone}
                          </p>
                        </div>
                      )}
                      {phase.measurable_target && (
                        <div className="rounded-lg border border-white/[0.06] bg-[#0B101C] p-2.5 text-[11px]">
                          <p className="font-mono text-[9px] uppercase text-[#60A5FA]">
                            Measurable Target
                          </p>
                          <p className="mt-1 text-slate-300">
                            {phase.measurable_target}
                          </p>
                        </div>
                      )}
                    </div>

                    {phaseActivities.length > 0 && (
                      <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-3">
                        {phaseActivities.map((act) => {
                          const isDone = completedSet.has(act.id)
                          const isBusy = updatingActivityId === act.id
                          return (
                            <li key={act.id}>
                              <button
                                type="button"
                                onClick={() => handleToggleActivity(act.id)}
                                disabled={isBusy}
                                className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                  isDone
                                    ? 'border-[#14B8A6]/30 bg-[#14B8A6]/[0.07]'
                                    : 'border-white/[0.06] bg-[#0B101C] hover:border-white/[0.16]'
                                }`}
                              >
                                {isBusy ? (
                                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#60A5FA]" />
                                ) : isDone ? (
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
                                ) : (
                                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`font-medium ${
                                      isDone
                                        ? 'text-slate-400 line-through'
                                        : 'text-slate-100'
                                    }`}
                                  >
                                    {act.title}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
                                    <span className="text-[#60A5FA]">
                                      {act.module}
                                    </span>
                                    {act.day_range && <span>· {act.day_range}</span>}
                                    {act.target && <span>· {act.target}</span>}
                                  </div>
                                </div>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </article>
                )
              })}
            </div>
          )}

          {/* Weak Areas Summary Strip */}
          {weakAreas.length > 0 && (
            <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                Identified Weak Areas
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {weakAreas.map((w, idx) => (
                  <div
                    key={`${w.module}-${idx}`}
                    className="rounded-lg border border-white/[0.07] bg-[#0B101C] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-[#60A5FA]">
                        {w.module}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase ${priorityBadgeClass(
                          w.priority,
                        )}`}
                      >
                        {w.priority}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-white">{w.area}</p>
                    {w.current_status && (
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {w.current_status}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Separate Section: AI Recommendations for Improvement */}
          {recommendations.length > 0 && (
            <div className="border-t border-white/[0.08] pt-5">
              <div className="mb-4 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#14B8A6]" />
                <h3 className="text-base font-semibold text-white">
                  AI Recommendations for Improvement
                </h3>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {recommendations.map((rec, idx) => (
                  <article
                    key={`${rec.module}-${idx}`}
                    className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                        {rec.module}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${priorityBadgeClass(
                          rec.priority,
                        )}`}
                      >
                        {rec.priority} Priority
                      </span>
                    </div>

                    <h4 className="mt-2 text-sm font-semibold text-white">
                      {rec.weak_area}
                    </h4>

                    {rec.why_needed && (
                      <p className="mt-1.5 leading-relaxed text-slate-400">
                        <strong className="text-slate-300">Why needed:</strong>{' '}
                        {rec.why_needed}
                      </p>
                    )}

                    {rec.recommended_topics?.length > 0 && (
                      <div className="mt-3">
                        <p className="font-mono text-[10px] uppercase text-slate-500">
                          Recommended Topics
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {rec.recommended_topics.map((topic, tIdx) => (
                            <span
                              key={`rec-${idx}-topic-${tIdx}`}
                              className="rounded border border-[#14B8A6]/25 bg-[#14B8A6]/10 px-2 py-0.5 font-mono text-[10px] text-[#5EEAD4]"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {rec.suggested_activities?.length > 0 && (
                      <div className="mt-3">
                        <p className="font-mono text-[10px] uppercase text-slate-500">
                          Suggested Activities
                        </p>
                        <ul className="mt-1.5 space-y-1 text-slate-300">
                          {rec.suggested_activities.map((activity, aIdx) => (
                            <li
                              key={`rec-${idx}-act-${aIdx}`}
                              className="flex items-start gap-2"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                              <span>{activity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
