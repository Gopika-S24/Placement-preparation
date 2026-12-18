import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { GOAL_STATUSES, GOAL_TYPES } from '../data/goalPreviewData'
import { normalizeApiError } from '../services/api'
import {
  createGoal,
  deleteGoal,
  getGoalAnalytics,
  getGoalById,
  listGoals,
  logGoalProgress,
  mapGoalAnalyticsFromApi,
  updateGoal,
} from '../services/goalService'
import { GoalOverviewSection } from '../components/goals/GoalOverviewSection'
import { GoalDeadlinesSection } from '../components/goals/GoalDeadlinesSection'
import { GoalAnalyticsSection } from '../components/goals/GoalAnalyticsSection'
import { GoalFormModal } from '../components/goals/GoalFormModal'
import { GoalProgressModal } from '../components/goals/GoalProgressModal'
import { GoalDetailModal } from '../components/goals/GoalDetailModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'

const PAGE_SIZE_OPTIONS = [6, 10, 15]
const EMPTY_ANALYTICS = mapGoalAnalyticsFromApi({})

function statusBadgeClass(status) {
  if (status === 'Completed') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (status === 'In Progress') {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  if (status === 'Missed') {
    return 'border-rose-500/35 bg-rose-500/15 text-rose-300'
  }
  return 'border-white/[0.12] bg-white/[0.04] text-slate-300'
}

export function GoalsPage() {
  const [goals, setGoals] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 6,
    total_items: 0,
    total_pages: 1,
    has_next: false,
    has_prev: false,
  })
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [modalApiError, setModalApiError] = useState('')

  // Search, Filters, Sort & Pagination
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [deadlineFrom, setDeadlineFrom] = useState('')
  const [deadlineTo, setDeadlineTo] = useState('')
  const [sortBy, setSortBy] = useState('deadline_asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  // Modals & Feedback
  const [formModalState, setFormModalState] = useState(null)
  const [progressModalGoal, setProgressModalGoal] = useState(null)
  const [viewingGoal, setViewingGoal] = useState(null)
  const [deletingGoal, setDeletingGoal] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  const fetchGoalsData = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    const [sortField, sortOrder] =
      sortBy === 'deadline_desc'
        ? ['deadline', 'desc']
        : sortBy === 'created_desc'
          ? ['created_at', 'desc']
          : sortBy === 'created_asc'
            ? ['created_at', 'asc']
            : ['deadline', 'asc']

    try {
      const [listRes, analyticsRes] = await Promise.all([
        listGoals({
          page,
          per_page: pageSize,
          search: searchQuery,
          goal_type: typeFilter,
          status: statusFilter,
          start_date: deadlineFrom,
          end_date: deadlineTo,
          sort_by: sortField,
          sort_order: sortOrder,
        }),
        getGoalAnalytics(),
      ])
      setGoals(listRes.items)
      setPagination(listRes.pagination)
      setAnalytics(analyticsRes)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Unable to load goals from server.')
    } finally {
      setIsLoading(false)
    }
  }, [
    page,
    pageSize,
    searchQuery,
    typeFilter,
    statusFilter,
    deadlineFrom,
    deadlineTo,
    sortBy,
  ])

  useEffect(() => {
    fetchGoalsData()
  }, [fetchGoalsData])

  const overdueGoalsList = useMemo(
    () => goals.filter((g) => g.isOverdue),
    [goals],
  )

  const totalItems = pagination.total_items ?? goals.length
  const totalPages = Math.max(1, pagination.total_pages || 1)
  const safePage = Math.min(page, totalPages)

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      typeFilter !== 'ALL' ||
      statusFilter !== 'ALL' ||
      deadlineFrom ||
      deadlineTo,
  )

  const clearAllFilters = () => {
    setSearchQuery('')
    setTypeFilter('ALL')
    setStatusFilter('ALL')
    setDeadlineFrom('')
    setDeadlineTo('')
    setPage(1)
  }

  const handleViewGoal = async (goal) => {
    setViewingGoal(goal)
    try {
      const detailed = await getGoalById(goal.id)
      setViewingGoal(detailed)
    } catch {
      // Keep summary card open if detail refresh fails
    }
  }

  const handleSaveGoal = async (formValues) => {
    setIsSaving(true)
    setModalApiError('')
    try {
      if (formModalState?.mode === 'edit' && formModalState.goal) {
        const res = await updateGoal(formModalState.goal.id, formValues)
        setFeedbackBanner(res.message || `Updated goal "${formValues.title.trim()}".`)
      } else {
        const res = await createGoal(formValues)
        setPage(1)
        setFeedbackBanner(res.message || `Created goal "${formValues.title.trim()}".`)
      }
      setFormModalState(null)
      await fetchGoalsData()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setModalApiError(normalized.message || 'Failed to save goal.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveProgress = async (id, increment, notes) => {
    setIsSaving(true)
    setModalApiError('')
    try {
      const res = await logGoalProgress(id, increment, notes)
      const updated = res.goal
      setProgressModalGoal(null)
      if (viewingGoal?.id === id) {
        const refreshed = await getGoalById(id).catch(() => updated)
        setViewingGoal(refreshed)
      }
      setFeedbackBanner(
        res.message ||
          `Updated progress for "${updated.title}" to ${updated.currentProgress}/${updated.targetValue} (${updated.completionPercentage}%).`,
      )
      await fetchGoalsData()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setModalApiError(normalized.message || 'Failed to update goal progress.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingGoal) return
    const targetTitle = deletingGoal.title
    const targetId = deletingGoal.id
    try {
      const res = await deleteGoal(targetId)
      if (viewingGoal?.id === targetId) {
        setViewingGoal(null)
      }
      setDeletingGoal(null)
      setFeedbackBanner(res.message || `Deleted goal "${targetTitle}".`)
      if (goals.length === 1 && page > 1) {
        setPage((p) => p - 1)
      } else {
        await fetchGoalsData()
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Failed to delete goal.')
      setDeletingGoal(null)
    }
  }

  return (
    <WorkspaceLayout
      title="Goals"
      subtitle="Create placement goals, update progress incrementally, and monitor deadlines"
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
              onClick={fetchGoalsData}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 font-medium text-rose-100 hover:bg-rose-500/25 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {feedbackBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-4 py-3 text-xs text-teal-100"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner('')}
              className="font-mono text-[11px] text-teal-200 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Summary Dashboard Cards */}
        <GoalOverviewSection
          overview={analytics.overview}
          isLoading={isLoading}
          onAddGoal={() => {
            setModalApiError('')
            setFormModalState({ mode: 'add' })
          }}
          onRefresh={fetchGoalsData}
        />

        {/* Goal List, Search, Filters, Sorting & Pagination */}
        <section
          aria-labelledby="goals-list-heading"
          className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Target Queue
              </p>
              <h2
                id="goals-list-heading"
                className="mt-1 text-lg font-semibold text-white"
              >
                Manage Preparation Goals
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {goals.length} of {totalItems}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <label htmlFor="goals-search" className="sr-only">
                Search by goal title
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="goals-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="Search by goal title..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="goals-filter-type" className="sr-only">
                Filter by goal type
              </label>
              <select
                id="goals-filter-type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Cadences</option>
                {GOAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="goals-filter-status" className="sr-only">
                Filter by status
              </label>
              <select
                id="goals-filter-status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                {GOAL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 lg:col-span-2">
              <input
                type="date"
                aria-label="Deadline from"
                value={deadlineFrom}
                onChange={(e) => {
                  setDeadlineFrom(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              />
              <input
                type="date"
                aria-label="Deadline to"
                value={deadlineTo}
                onChange={(e) => {
                  setDeadlineTo(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="goals-sort-by" className="sr-only">
                Sort Goals
              </label>
              <select
                id="goals-sort-by"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="deadline_asc">Deadline (Soonest)</option>
                <option value="deadline_desc">Deadline (Latest)</option>
                <option value="created_desc">Recently Created</option>
                <option value="created_asc">Oldest Created</option>
              </select>
            </div>
          </div>

          {isLoading && goals.length === 0 ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C15] p-10 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
              <span>Loading goals from MySQL...</span>
            </div>
          ) : !hasActiveFilters && totalItems === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No placement goals created yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Create your first Daily, Weekly, or Monthly goal to track
                completion in MySQL.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setModalApiError('')
                    setFormModalState({ mode: 'add' })
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Goal</span>
                </button>
              </div>
            </div>
          ) : goals.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No goals match your active filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try clearing or adjusting your search, cadence, status, or
                deadline filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B101C] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white cursor-pointer"
              >
                <FilterX className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="mt-6 hidden overflow-x-auto rounded-xl border border-white/[0.07] lg:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.07] bg-[#080C15] font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      <th className="px-4 py-3">Goal</th>
                      <th className="px-4 py-3">Cadence</th>
                      <th className="px-4 py-3">Progress</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Deadline</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {goals.map((goal) => (
                      <tr
                        key={goal.id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="max-w-[280px] px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => handleViewGoal(goal)}
                            className="truncate text-left font-medium text-white hover:text-[#60A5FA] cursor-pointer"
                          >
                            {goal.title}
                          </button>
                          {goal.description && (
                            <p className="mt-1 truncate text-[11px] text-slate-500">
                              {goal.description}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-[#60A5FA]">
                          {goal.type}
                        </td>
                        <td className="min-w-[170px] px-4 py-3.5">
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                            <span className="text-slate-200">
                              {goal.currentProgress} / {goal.targetValue}
                            </span>
                            <span className="text-[#14B8A6]">
                              {goal.completionPercentage}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                              style={{ width: `${goal.completionPercentage}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] ${statusBadgeClass(
                                goal.status,
                              )}`}
                            >
                              {goal.status}
                            </span>
                            {goal.isOverdue && (
                              <span className="inline-flex items-center gap-1 rounded border border-rose-500/35 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                                <AlertTriangle className="h-2.5 w-2.5" />
                                Overdue
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300 tabular-nums">
                          {goal.deadline}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setModalApiError('')
                                setProgressModalGoal(goal)
                              }}
                              aria-label={`Log progress for ${goal.title}`}
                              title="Log Progress"
                              className="rounded-md border border-[#14B8A6]/35 bg-[#14B8A6]/15 p-1.5 text-[#14B8A6] hover:bg-[#14B8A6]/25 cursor-pointer"
                            >
                              <TrendingUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleViewGoal(goal)}
                              aria-label={`View ${goal.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setModalApiError('')
                                setFormModalState({ mode: 'edit', goal })
                              }}
                              aria-label={`Edit ${goal.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingGoal(goal)}
                              aria-label={`Delete ${goal.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:hidden">
                {goals.map((goal) => (
                  <article
                    key={goal.id}
                    className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleViewGoal(goal)}
                        className="text-left text-sm font-semibold text-white hover:text-[#60A5FA] cursor-pointer"
                      >
                        {goal.title}
                      </button>
                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] ${statusBadgeClass(
                          goal.status,
                        )}`}
                      >
                        {goal.status}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                      <span className="text-[#60A5FA]">{goal.type}</span>
                      <span>· Due {goal.deadline}</span>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                        <span className="text-slate-300">
                          {goal.currentProgress} / {goal.targetValue}
                        </span>
                        <span className="text-[#14B8A6]">
                          {goal.completionPercentage}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                          style={{ width: `${goal.completionPercentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-white/[0.06] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setModalApiError('')
                          setProgressModalGoal(goal)
                        }}
                        aria-label={`Log progress for ${goal.title}`}
                        className="rounded-md border border-[#14B8A6]/35 bg-[#14B8A6]/15 p-1.5 text-[#14B8A6] cursor-pointer"
                      >
                        <TrendingUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewGoal(goal)}
                        aria-label={`View ${goal.title}`}
                        className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setModalApiError('')
                          setFormModalState({ mode: 'edit', goal })
                        }}
                        aria-label={`Edit ${goal.title}`}
                        className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingGoal(goal)}
                        aria-label={`Delete ${goal.title}`}
                        className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination Controls */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-4 text-xs">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="goals-page-size"
                    className="font-mono text-[11px] text-slate-400"
                  >
                    Rows per page:
                  </label>
                  <select
                    id="goals-page-size"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value))
                      setPage(1)
                    }}
                    className="rounded border border-white/[0.12] bg-[#070A10] px-2 py-1 font-mono text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                    aria-label="Previous page"
                    className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#080C15] px-2.5 py-1.5 text-xs text-slate-300 hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage >= totalPages}
                    aria-label="Next page"
                    className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#080C15] px-2.5 py-1.5 text-xs text-slate-300 hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <GoalDeadlinesSection
          upcomingGoals={analytics.upcomingDeadlines}
          overdueGoals={overdueGoalsList}
          onSelectGoal={handleViewGoal}
          onUpdateProgress={(goal) => {
            setModalApiError('')
            setProgressModalGoal(goal)
          }}
        />

        <GoalAnalyticsSection analytics={analytics} />
      </div>

      {formModalState && (
        <GoalFormModal
          key={formModalState.goal?.id || formModalState.mode}
          mode={formModalState.mode}
          goal={formModalState.goal}
          isSubmitting={isSaving}
          apiError={modalApiError}
          onSave={handleSaveGoal}
          onClose={() => {
            setModalApiError('')
            setFormModalState(null)
          }}
        />
      )}

      {progressModalGoal && (
        <GoalProgressModal
          key={`progress-${progressModalGoal.id}-${progressModalGoal.currentProgress}`}
          goal={progressModalGoal}
          isSubmitting={isSaving}
          apiError={modalApiError}
          onSaveProgress={handleSaveProgress}
          onClose={() => {
            setModalApiError('')
            setProgressModalGoal(null)
          }}
        />
      )}

      {viewingGoal && (
        <GoalDetailModal
          goal={viewingGoal}
          onClose={() => setViewingGoal(null)}
          onEdit={(g) => {
            setViewingGoal(null)
            setModalApiError('')
            setFormModalState({ mode: 'edit', goal: g })
          }}
          onUpdateProgress={(g) => {
            setModalApiError('')
            setProgressModalGoal(g)
          }}
          onDelete={(g) => setDeletingGoal(g)}
        />
      )}

      {deletingGoal && (
        <DeleteConfirmModal
          title="Delete goal?"
          itemLabel={deletingGoal.title}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingGoal(null)}
        />
      )}
    </WorkspaceLayout>
  )
}
