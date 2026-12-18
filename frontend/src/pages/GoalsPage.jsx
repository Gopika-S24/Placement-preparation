import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import {
  GOAL_CATEGORIES,
  GOAL_STATUSES,
  GOAL_TYPES,
} from '../data/goalPreviewData'
import {
  calculateCompletionPercentage,
  calculateGoalStatus,
  createGoal,
  deleteGoal,
  getGoalAnalytics,
  getGoals,
  getTodayYmd,
  resetSampleGoals,
  updateGoal,
  updateGoalProgress,
} from '../services/goalLocalService'
import { GoalOverviewSection } from '../components/goals/GoalOverviewSection'
import { GoalDeadlinesSection } from '../components/goals/GoalDeadlinesSection'
import { GoalAnalyticsSection } from '../components/goals/GoalAnalyticsSection'
import { GoalFormModal } from '../components/goals/GoalFormModal'
import { GoalProgressModal } from '../components/goals/GoalProgressModal'
import { GoalDetailModal } from '../components/goals/GoalDetailModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'

const PAGE_SIZE_OPTIONS = [6, 10, 15]

function statusBadgeClass(status) {
  if (status === 'Completed') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (status === 'In Progress') {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  if (status === 'Overdue') {
    return 'border-rose-500/35 bg-rose-500/15 text-rose-300'
  }
  return 'border-white/[0.12] bg-white/[0.04] text-slate-300'
}

export function GoalsPage() {
  const [goals, setGoals] = useState(() => getGoals())
  const [todayYmd] = useState(() => getTodayYmd())

  // Search, Filters, Sort & Pagination
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [overdueOnly, setOverdueOnly] = useState(false)
  const [deadlineFrom, setDeadlineFrom] = useState('')
  const [deadlineTo, setDeadlineTo] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  // Modals & Feedback
  const [formModalState, setFormModalState] = useState(null)
  const [progressModalGoal, setProgressModalGoal] = useState(null)
  const [viewingGoal, setViewingGoal] = useState(null)
  const [deletingGoal, setDeletingGoal] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  // Re-derive status & completion consistently against current date
  const normalizedGoals = useMemo(
    () =>
      goals.map((g) => ({
        ...g,
        completionPercentage: calculateCompletionPercentage(
          g.currentProgress,
          g.targetValue,
        ),
        status: calculateGoalStatus(
          g.currentProgress,
          g.targetValue,
          g.deadline,
          todayYmd,
        ),
      })),
    [goals, todayYmd],
  )

  const analytics = useMemo(
    () => getGoalAnalytics(normalizedGoals),
    [normalizedGoals],
  )

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = normalizedGoals.filter((item) => {
      if (query) {
        const titleHit = item.title.toLowerCase().includes(query)
        const descHit = (item.description || '').toLowerCase().includes(query)
        if (!titleHit && !descHit) return false
      }
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false
      }
      if (typeFilter !== 'ALL' && item.type !== typeFilter) {
        return false
      }
      if (statusFilter !== 'ALL' && item.status !== statusFilter) {
        return false
      }
      if (overdueOnly && (item.status === 'Completed' || item.status !== 'Overdue')) {
        return false
      }
      if (deadlineFrom && (!item.deadline || item.deadline < deadlineFrom)) {
        return false
      }
      if (deadlineTo && (!item.deadline || item.deadline > deadlineTo)) {
        return false
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return (a.createdAt || '').localeCompare(b.createdAt || '')
      }
      if (sortBy === 'deadline_asc') {
        return (
          (a.deadline || '').localeCompare(b.deadline || '') ||
          (b.createdAt || '').localeCompare(a.createdAt || '')
        )
      }
      if (sortBy === 'deadline_desc') {
        return (
          (b.deadline || '').localeCompare(a.deadline || '') ||
          (b.createdAt || '').localeCompare(a.createdAt || '')
        )
      }
      if (sortBy === 'completion_desc') {
        return (
          b.completionPercentage - a.completionPercentage ||
          (a.deadline || '').localeCompare(b.deadline || '')
        )
      }
      if (sortBy === 'completion_asc') {
        return (
          a.completionPercentage - b.completionPercentage ||
          (a.deadline || '').localeCompare(b.deadline || '')
        )
      }
      // newest
      return (b.createdAt || '').localeCompare(a.createdAt || '')
    })
  }, [
    normalizedGoals,
    searchQuery,
    categoryFilter,
    typeFilter,
    statusFilter,
    overdueOnly,
    deadlineFrom,
    deadlineTo,
    sortBy,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginatedGoals = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredAndSorted.slice(start, start + pageSize)
  }, [filteredAndSorted, safePage, pageSize])

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      categoryFilter !== 'ALL' ||
      typeFilter !== 'ALL' ||
      statusFilter !== 'ALL' ||
      overdueOnly ||
      deadlineFrom ||
      deadlineTo,
  )

  const clearAllFilters = () => {
    setSearchQuery('')
    setCategoryFilter('ALL')
    setTypeFilter('ALL')
    setStatusFilter('ALL')
    setOverdueOnly(false)
    setDeadlineFrom('')
    setDeadlineTo('')
    setPage(1)
  }

  const handleSaveGoal = (formValues) => {
    if (formModalState?.mode === 'edit' && formModalState.goal) {
      const { goals: next } = updateGoal(
        goals,
        formModalState.goal.id,
        formValues,
      )
      setGoals(next)
      setFeedbackBanner(`Updated goal "${formValues.title.trim()}" in local storage.`)
    } else {
      const { goals: next } = createGoal(goals, formValues)
      setGoals(next)
      setPage(1)
      setFeedbackBanner(`Created goal "${formValues.title.trim()}" in local storage.`)
    }
    setFormModalState(null)
  }

  const handleSaveProgress = (id, newProgress) => {
    const { record, goals: next } = updateGoalProgress(goals, id, newProgress)
    setGoals(next)
    setProgressModalGoal(null)
    if (viewingGoal?.id === id && record) {
      setViewingGoal(record)
    }
    if (record) {
      setFeedbackBanner(
        `Updated progress for "${record.title}" to ${record.currentProgress}/${record.targetValue} (${record.completionPercentage}% · ${record.status}).`,
      )
    }
  }

  const handleConfirmDelete = () => {
    if (!deletingGoal) return
    const targetTitle = deletingGoal.title
    const next = deleteGoal(goals, deletingGoal.id)
    setGoals(next)
    if (viewingGoal?.id === deletingGoal.id) {
      setViewingGoal(null)
    }
    setDeletingGoal(null)
    setFeedbackBanner(`Deleted goal "${targetTitle}" from local storage.`)
  }

  const handleResetSample = () => {
    const restored = resetSampleGoals()
    setGoals(restored)
    clearAllFilters()
    setFeedbackBanner('Restored sample preview goals in local storage.')
  }

  return (
    <WorkspaceLayout
      title="Goals"
      subtitle="Create placement goals, update progress incrementally, and monitor deadlines"
    >
      <div className="space-y-8">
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
          onAddGoal={() => setFormModalState({ mode: 'add' })}
          onResetSample={handleResetSample}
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

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {filteredAndSorted.length} of {normalizedGoals.length}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  <span>Clear All Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Search, Filters & Sort Controls */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {/* Search by title or description */}
            <div className="relative sm:col-span-2 lg:col-span-4">
              <label htmlFor="goals-search" className="sr-only">
                Search goals by title or description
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
                placeholder="Search by goal title or description..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {/* Category filter */}
            <div className="lg:col-span-3">
              <label htmlFor="goals-filter-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="goals-filter-category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                {GOAL_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Type filter */}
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
                <option value="ALL">All Types</option>
                {GOAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Status filter */}
            <div className="lg:col-span-3">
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

            {/* Overdue only toggle */}
            <div className="flex items-end lg:col-span-3">
              <button
                type="button"
                onClick={() => {
                  setOverdueOnly((prev) => !prev)
                  setPage(1)
                }}
                aria-pressed={overdueOnly}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  overdueOnly
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                    : 'border-white/[0.12] bg-[#070A10] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Overdue Goals Only</span>
              </button>
            </div>

            {/* Deadline Date Range */}
            <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-5">
              <div>
                <label
                  htmlFor="goals-deadline-from"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
                  Deadline From
                </label>
                <input
                  id="goals-deadline-from"
                  type="date"
                  value={deadlineFrom}
                  onChange={(e) => {
                    setDeadlineFrom(e.target.value)
                    setPage(1)
                  }}
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2.5 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="goals-deadline-to"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
                  Deadline To
                </label>
                <input
                  id="goals-deadline-to"
                  type="date"
                  value={deadlineTo}
                  onChange={(e) => {
                    setDeadlineTo(e.target.value)
                    setPage(1)
                  }}
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2.5 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            {/* Sort By */}
            <div className="lg:col-span-4">
              <label
                htmlFor="goals-sort-by"
                className="mb-1 block font-mono text-[10px] text-slate-500"
              >
                Sort By
              </label>
              <select
                id="goals-sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="deadline_asc">Earliest Deadline</option>
                <option value="deadline_desc">Latest Deadline</option>
                <option value="completion_desc">Highest Completion %</option>
                <option value="completion_asc">Lowest Completion %</option>
              </select>
            </div>
          </div>

          {/* Empty States vs Table / Cards */}
          {normalizedGoals.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No placement goals created yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add your first preparation target or restore sample preview
                goals to explore tracking and analytics.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFormModalState({ mode: 'add' })}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Goal</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetSample}
                  className="rounded-md border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Restore Sample Data
                </button>
              </div>
            </div>
          ) : paginatedGoals.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No goals match your active search or filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try clearing or adjusting your category, type, status, overdue
                toggle, or deadline date range.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B101C] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white cursor-pointer"
              >
                <FilterX className="h-3.5 w-3.5" />
                <span>Clear All Filters</span>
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
                      <th className="px-4 py-3">Category / Type</th>
                      <th className="px-4 py-3">Progress</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Dates</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {paginatedGoals.map((goal) => (
                      <tr
                        key={goal.id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="max-w-[260px] px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingGoal(goal)}
                              className="truncate text-left font-medium text-white hover:text-[#60A5FA] cursor-pointer"
                            >
                              {goal.title}
                            </button>
                            {goal.isSample && (
                              <span className="shrink-0 rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                                Sample
                              </span>
                            )}
                          </div>
                          {goal.description && (
                            <p className="mt-1 truncate text-[11px] text-slate-500">
                              {goal.description}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="text-slate-200">{goal.category}</div>
                          <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                            {goal.type}
                          </div>
                        </td>

                        <td className="min-w-[170px] px-4 py-3.5">
                          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                            <span className="text-slate-200">
                              {goal.currentProgress} / {goal.targetValue}
                            </span>
                            <span className="text-[#14B8A6]">
                              {goal.completionPercentage}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                            <div
                              className={`h-full rounded-full ${
                                goal.status === 'Overdue'
                                  ? 'bg-rose-500'
                                  : 'bg-gradient-to-r from-[#2563EB] to-[#14B8A6]'
                              }`}
                              style={{ width: `${goal.completionPercentage}%` }}
                            />
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] ${statusBadgeClass(
                              goal.status,
                            )}`}
                          >
                            {goal.status}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400 tabular-nums">
                          <div>Start: {goal.startDate}</div>
                          <div className="mt-0.5 text-slate-300">
                            Due: {goal.deadline}
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setProgressModalGoal(goal)}
                              aria-label={`Update progress for ${goal.title}`}
                              title="Update Progress"
                              className="inline-flex items-center gap-1 rounded-md border border-[#3B82F6]/35 bg-[#2563EB]/15 px-2 py-1.5 font-mono text-[10px] text-[#93C5FD] hover:bg-[#2563EB]/25 cursor-pointer"
                            >
                              <TrendingUp className="h-3 w-3" />
                              <span>Progress</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewingGoal(goal)}
                              aria-label={`View ${goal.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFormModalState({ mode: 'edit', goal })
                              }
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
                {paginatedGoals.map((goal) => (
                  <article
                    key={goal.id}
                    className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingGoal(goal)}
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

                    <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-[#60A5FA]">
                        {goal.category}
                      </span>
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-slate-300">
                        {goal.type}
                      </span>
                      {goal.isSample && (
                        <span className="rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 text-amber-300">
                          Sample
                        </span>
                      )}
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
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className={`h-full rounded-full ${
                            goal.status === 'Overdue'
                              ? 'bg-rose-500'
                              : 'bg-gradient-to-r from-[#2563EB] to-[#14B8A6]'
                          }`}
                          style={{ width: `${goal.completionPercentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {goal.startDate} → {goal.deadline}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setProgressModalGoal(goal)}
                          aria-label={`Update progress for ${goal.title}`}
                          className="rounded-md border border-[#3B82F6]/35 bg-[#2563EB]/15 px-2 py-1 font-mono text-[10px] text-[#93C5FD] cursor-pointer"
                        >
                          Progress
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewingGoal(goal)}
                          aria-label={`View ${goal.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormModalState({ mode: 'edit', goal })
                          }
                          aria-label={`Edit ${goal.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:text-white cursor-pointer"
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

        {/* Upcoming Deadlines & Overdue Goals */}
        <GoalDeadlinesSection
          upcomingGoals={analytics.upcomingGoals}
          overdueGoals={analytics.overdueGoals}
          onSelectGoal={(g) => setViewingGoal(g)}
          onUpdateProgress={(g) => setProgressModalGoal(g)}
        />

        {/* Goal Analytics */}
        <GoalAnalyticsSection analytics={analytics} />
      </div>

      {/* Add / Edit Modal */}
      {formModalState && (
        <GoalFormModal
          key={formModalState.goal?.id || formModalState.mode}
          mode={formModalState.mode}
          goal={formModalState.goal}
          onSave={handleSaveGoal}
          onClose={() => setFormModalState(null)}
        />
      )}

      {/* Progress Update Modal */}
      {progressModalGoal && (
        <GoalProgressModal
          key={`prog-${progressModalGoal.id}-${progressModalGoal.updatedAt}`}
          goal={progressModalGoal}
          onSaveProgress={handleSaveProgress}
          onClose={() => setProgressModalGoal(null)}
        />
      )}

      {/* View Details Modal */}
      {viewingGoal && (
        <GoalDetailModal
          goal={viewingGoal}
          onClose={() => setViewingGoal(null)}
          onEdit={(g) => {
            setViewingGoal(null)
            setFormModalState({ mode: 'edit', goal: g })
          }}
          onUpdateProgress={(g) => {
            setProgressModalGoal(g)
          }}
          onDelete={(g) => setDeletingGoal(g)}
        />
      )}

      {/* Delete Confirmation Modal */}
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
