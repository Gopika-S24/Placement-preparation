import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  FilterX,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import {
  DSA_DIFFICULTIES,
  DSA_PLATFORMS,
  DSA_STATUSES,
  DSA_TOPICS,
} from '../data/dsaSeedData'
import { normalizeApiError } from '../services/api'
import {
  createDsaProblem,
  createDsaWeeklyTarget,
  deleteDsaProblem,
  deleteDsaWeeklyTarget,
  getDsaAnalytics,
  getDsaConnectionStatus,
  getWeekBounds,
  listDsaProblems,
  listDsaWeeklyTargets,
  mapDsaAnalyticsFromApi,
  shiftWeekBounds,
  updateDsaProblem,
  updateDsaWeeklyTarget,
} from '../services/dsaService'
import { DsaOverviewSection } from '../components/dsa/DsaOverviewSection'
import { DsaAnalyticsSection } from '../components/dsa/DsaAnalyticsSection'
import { DsaProblemFormModal } from '../components/dsa/DsaProblemFormModal'
import { DsaProblemDetailModal } from '../components/dsa/DsaProblemDetailModal'
import { DsaDeleteConfirmModal } from '../components/dsa/DsaDeleteConfirmModal'
import { DsaWeeklyTargetModal } from '../components/dsa/DsaWeeklyTargetModal'

const PAGE_SIZE_OPTIONS = [6, 10, 15]

function difficultyBadgeClass(difficulty) {
  if (difficulty === 'Easy') {
    return 'border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6]'
  }
  if (difficulty === 'Medium') {
    return 'border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#60A5FA]'
  }
  return 'border-violet-400/30 bg-violet-500/10 text-violet-300'
}

function statusBadgeClass(status) {
  if (status === 'Solved') {
    return 'border-[#14B8A6]/30 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (status === 'Attempted' || status === 'Revisit') {
    return 'border-amber-400/30 bg-amber-400/10 text-amber-300'
  }
  return 'border-white/[0.1] bg-white/[0.04] text-slate-300'
}

const EMPTY_ANALYTICS = mapDsaAnalyticsFromApi({})

export function DsaTrackerPage() {
  const [problems, setProblems] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 6,
    total_items: 0,
    total_pages: 1,
    has_next: false,
    has_prev: false,
  })
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS)
  const [connectionStatus, setConnectionStatus] = useState({
    state: 'checking',
    databaseConnected: false,
  })
  const [currentWeek] = useState(() => getWeekBounds(new Date()))
  const [selectedWeek, setSelectedWeek] = useState(() => getWeekBounds(new Date()))
  const [weeklyTargets, setWeeklyTargets] = useState([])
  const [availableWeeks, setAvailableWeeks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [modalApiError, setModalApiError] = useState('')
  const [targetModalState, setTargetModalState] = useState(null)
  const [isSavingTarget, setIsSavingTarget] = useState(false)
  const [targetModalApiError, setTargetModalApiError] = useState('')
  const [deletingTarget, setDeletingTarget] = useState(null)

  // Filter, search, sort & pagination state
  const [searchQuery, setSearchQuery] = useState('')
  const [platformFilter, setPlatformFilter] = useState('ALL')
  const [difficultyFilter, setDifficultyFilter] = useState('ALL')
  const [topicFilter, setTopicFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('created_desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  // Modal & feedback state
  const [formModalState, setFormModalState] = useState(null) // { mode: 'add' | 'edit', problem? }
  const [viewingProblem, setViewingProblem] = useState(null)
  const [deletingProblem, setDeletingProblem] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  const fetchDsaData = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    const [sortFieldKey, sortOrder] =
      sortBy === 'created_asc'
        ? ['created_at', 'asc']
        : sortBy === 'solving_desc'
          ? ['solving_date', 'desc']
          : sortBy === 'solving_asc'
            ? ['solving_date', 'asc']
            : ['created_at', 'desc']

    try {
      const [listResult, analyticsResult, targetsResult, statusResult] =
        await Promise.all([
          listDsaProblems({
            page,
            per_page: pageSize,
            search: searchQuery,
            platform: platformFilter,
            difficulty: difficultyFilter,
            topic: topicFilter,
            solving_status: statusFilter,
            start_date: dateFrom,
            end_date: dateTo,
            sort_by: sortFieldKey,
            sort_order: sortOrder,
          }),
          getDsaAnalytics(),
          listDsaWeeklyTargets({
            weekStartDate: selectedWeek.weekStartDate,
            weekEndDate: selectedWeek.weekEndDate,
          }),
          getDsaConnectionStatus().catch(() => ({
            apiConnected: false,
            databaseConnected: false,
          })),
        ])

      setProblems(listResult.items)
      setPagination(listResult.pagination)
      setAnalytics(analyticsResult)
      setWeeklyTargets(targetsResult.items)
      setAvailableWeeks(targetsResult.availableWeeks)
      setConnectionStatus({
        state: statusResult.databaseConnected ? 'connected' : 'error',
        databaseConnected: statusResult.databaseConnected,
      })
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Unable to load DSA problems from server.')
      setConnectionStatus({ state: 'error', databaseConnected: false })
    } finally {
      setIsLoading(false)
    }
  }, [
    page,
    pageSize,
    searchQuery,
    platformFilter,
    difficultyFilter,
    topicFilter,
    statusFilter,
    dateFrom,
    dateTo,
    sortBy,
    selectedWeek,
  ])

  useEffect(() => {
    fetchDsaData()
  }, [fetchDsaData])

  const paginatedProblems = problems
  const totalItems = pagination.total_items ?? problems.length
  const totalPages = Math.max(1, pagination.total_pages || 1)
  const safePage = Math.min(page, totalPages)

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      platformFilter !== 'ALL' ||
      difficultyFilter !== 'ALL' ||
      topicFilter !== 'ALL' ||
      statusFilter !== 'ALL' ||
      dateFrom ||
      dateTo,
  )

  const resetFilters = () => {
    setSearchQuery('')
    setPlatformFilter('ALL')
    setDifficultyFilter('ALL')
    setTopicFilter('ALL')
    setStatusFilter('ALL')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const handleSaveProblem = async (formValues) => {
    setIsSaving(true)
    setModalApiError('')
    try {
      if (formModalState?.mode === 'edit' && formModalState.problem) {
        const res = await updateDsaProblem(formModalState.problem.id, formValues)
        setFeedbackBanner(
          res.message || `Updated "${formValues.title.trim()}" in MySQL.`,
        )
      } else {
        const res = await createDsaProblem(formValues)
        setPage(1)
        setFeedbackBanner(
          res.message || `Added "${formValues.title.trim()}" to MySQL.`,
        )
      }
      setFormModalState(null)
      await fetchDsaData()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setModalApiError(normalized.message || 'Failed to save DSA problem.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async (id) => {
    const target = problems.find((p) => p.id === id)
    try {
      const res = await deleteDsaProblem(id)
      setDeletingProblem(null)
      if (viewingProblem?.id === id) {
        setViewingProblem(null)
      }
      setFeedbackBanner(
        res.message || (target ? `Deleted "${target.title}".` : 'Deleted DSA problem.'),
      )
      if (problems.length === 1 && page > 1) {
        setPage((p) => p - 1)
      } else {
        await fetchDsaData()
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Failed to delete DSA problem.')
      setDeletingProblem(null)
    }
  }

  const handleSaveWeeklyTarget = async (formValues) => {
    setIsSavingTarget(true)
    setTargetModalApiError('')
    try {
      if (targetModalState?.mode === 'edit' && targetModalState.target) {
        const res = await updateDsaWeeklyTarget(
          targetModalState.target.target_id,
          formValues,
        )
        setFeedbackBanner(
          res.message || `Updated weekly target for ${formValues.topic}.`,
        )
      } else {
        const res = await createDsaWeeklyTarget(formValues)
        setFeedbackBanner(
          res.message || `Added weekly target for ${formValues.topic}.`,
        )
      }
      const nextWeek = {
        weekStartDate: formValues.weekStartDate,
        weekEndDate: formValues.weekEndDate,
      }
      const isSameWeek =
        nextWeek.weekStartDate === selectedWeek.weekStartDate &&
        nextWeek.weekEndDate === selectedWeek.weekEndDate
      setTargetModalState(null)
      if (!isSameWeek) {
        setSelectedWeek(nextWeek)
      } else {
        await fetchDsaData()
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setTargetModalApiError(
        normalized.message || 'Failed to save weekly target.',
      )
    } finally {
      setIsSavingTarget(false)
    }
  }

  const handleConfirmDeleteTarget = async () => {
    if (!deletingTarget) return
    try {
      const res = await deleteDsaWeeklyTarget(deletingTarget.target_id)
      setFeedbackBanner(
        res.message || `Deleted weekly target for ${deletingTarget.topic}.`,
      )
      setDeletingTarget(null)
      await fetchDsaData()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Failed to delete weekly target.')
      setDeletingTarget(null)
    }
  }

  return (
    <WorkspaceLayout
      title="DSA Problem Tracker"
      subtitle="Track your coding practice, manage problems across platforms, monitor weekly targets and analyze your problem-solving progress."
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
              onClick={fetchDsaData}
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

        {/* Overview KPI Section */}
        <DsaOverviewSection
          overview={analytics.overview}
          connectionStatus={connectionStatus}
          isLoading={isLoading}
          onAddProblem={() => {
            setModalApiError('')
            setFormModalState({ mode: 'add' })
          }}
          onRefresh={fetchDsaData}
        />

        {/* Problem Management Section */}
        <section
          aria-labelledby="dsa-list-heading"
          className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Problem Queue
              </p>
              <h2
                id="dsa-list-heading"
                className="mt-1 text-lg font-semibold text-white"
              >
                Manage DSA Problems
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {problems.length} of {totalItems}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Search, Filters & Sort Controls */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search by title */}
            <div className="relative sm:col-span-2">
              <label htmlFor="dsa-search" className="sr-only">
                Search by problem title
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="dsa-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="Search by problem title..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {/* Platform filter */}
            <div>
              <label htmlFor="dsa-filter-platform" className="sr-only">
                Filter by platform
              </label>
              <select
                id="dsa-filter-platform"
                value={platformFilter}
                onChange={(e) => {
                  setPlatformFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Platforms</option>
                {DSA_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty filter */}
            <div>
              <label htmlFor="dsa-filter-difficulty" className="sr-only">
                Filter by difficulty
              </label>
              <select
                id="dsa-filter-difficulty"
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Difficulties</option>
                {DSA_DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic filter */}
            <div>
              <label htmlFor="dsa-filter-topic" className="sr-only">
                Filter by topic
              </label>
              <select
                id="dsa-filter-topic"
                value={topicFilter}
                onChange={(e) => {
                  setTopicFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Topics</option>
                {DSA_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Status filter */}
            <div>
              <label htmlFor="dsa-filter-status" className="sr-only">
                Filter by solving status
              </label>
              <select
                id="dsa-filter-status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                {DSA_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Date range */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="dsa-filter-date-from"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
                  Solved From
                </label>
                <input
                  id="dsa-filter-date-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value)
                    setPage(1)
                  }}
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2.5 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="dsa-filter-date-to"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
                  Solved To
                </label>
                <input
                  id="dsa-filter-date-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value)
                    setPage(1)
                  }}
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2.5 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            {/* Sort by */}
            <div>
              <label
                htmlFor="dsa-sort-by"
                className="mb-1 block font-mono text-[10px] text-slate-500"
              >
                Sort Order
              </label>
              <select
                id="dsa-sort-by"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="created_desc">Creation Date (Newest)</option>
                <option value="created_asc">Creation Date (Oldest)</option>
                <option value="solving_desc">Solving Date (Newest)</option>
                <option value="solving_asc">Solving Date (Oldest)</option>
              </select>
            </div>
          </div>

          {/* Empty States vs Table / Cards */}
          {isLoading && problems.length === 0 ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C15] p-10 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
              <span>Loading DSA problems from MySQL...</span>
            </div>
          ) : !hasActiveFilters && totalItems === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No DSA problems logged yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add your first problem to start tracking LeetCode,
                GeeksforGeeks, and HackerRank progress in MySQL.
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
                  <span>Add Problem</span>
                </button>
              </div>
            </div>
          ) : paginatedProblems.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No problems match your active filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try clearing or broadening your search query, status, topic, or
                date range filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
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
                      <th className="px-4 py-3">Problem</th>
                      <th className="px-4 py-3">Platform</th>
                      <th className="px-4 py-3">Difficulty</th>
                      <th className="px-4 py-3">Topic</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Solved Date</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {paginatedProblems.map((problem) => (
                      <tr
                        key={problem.id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="max-w-[280px] px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingProblem(problem)}
                              className="truncate font-medium text-white hover:text-[#60A5FA] cursor-pointer text-left"
                            >
                              {problem.title}
                            </button>
                            {problem.url && (
                              <a
                                href={problem.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${problem.title}`}
                                className="shrink-0 text-slate-500 hover:text-[#60A5FA]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                          {problem.notes && (
                            <p className="mt-1 truncate text-[11px] text-slate-500">
                              {problem.notes}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300">
                          {problem.platform}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] ${difficultyBadgeClass(
                              problem.difficulty,
                            )}`}
                          >
                            {problem.difficulty}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {problem.topic}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] ${statusBadgeClass(
                              problem.status,
                            )}`}
                          >
                            {problem.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400 tabular-nums">
                          {problem.solvingDate || '—'}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingProblem(problem)}
                              aria-label={`View ${problem.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFormModalState({ mode: 'edit', problem })
                              }
                              aria-label={`Edit ${problem.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProblem(problem)}
                              aria-label={`Delete ${problem.title}`}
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
                {paginatedProblems.map((problem) => (
                  <article
                    key={problem.id}
                    className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingProblem(problem)}
                        className="text-left text-sm font-semibold text-white hover:text-[#60A5FA] cursor-pointer"
                      >
                        {problem.title}
                      </button>
                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] ${difficultyBadgeClass(
                          problem.difficulty,
                        )}`}
                      >
                        {problem.difficulty}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-slate-300">
                        {problem.platform}
                      </span>
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-[#60A5FA]">
                        {problem.topic}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 ${statusBadgeClass(
                          problem.status,
                        )}`}
                      >
                        {problem.status}
                      </span>
                    </div>

                    {problem.notes && (
                      <p className="mt-2.5 line-clamp-2 text-xs text-slate-400">
                        {problem.notes}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {problem.solvingDate
                          ? `Solved ${problem.solvingDate}`
                          : 'Not solved yet'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingProblem(problem)}
                          aria-label={`View ${problem.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormModalState({ mode: 'edit', problem })
                          }
                          aria-label={`Edit ${problem.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProblem(problem)}
                          aria-label={`Delete ${problem.title}`}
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
                    htmlFor="dsa-page-size"
                    className="font-mono text-[11px] text-slate-400"
                  >
                    Rows per page:
                  </label>
                  <select
                    id="dsa-page-size"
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

        {/* Live-Computed Analytics Section */}
        <DsaAnalyticsSection
          analytics={analytics}
          weeklyTargets={weeklyTargets}
          availableWeeks={availableWeeks}
          selectedWeek={selectedWeek}
          currentWeek={currentWeek}
          onSelectProblem={(p) => setViewingProblem(p)}
          onPrevWeek={() =>
            setSelectedWeek((prev) => shiftWeekBounds(prev.weekStartDate, -1))
          }
          onNextWeek={() =>
            setSelectedWeek((prev) => shiftWeekBounds(prev.weekStartDate, 1))
          }
          onSelectWeek={(wk) => setSelectedWeek(wk)}
          onAddWeeklyTarget={() => {
            setTargetModalApiError('')
            setTargetModalState({ mode: 'add' })
          }}
          onEditWeeklyTarget={(t) => {
            setTargetModalApiError('')
            setTargetModalState({ mode: 'edit', target: t })
          }}
          onDeleteWeeklyTarget={(t) => setDeletingTarget(t)}
        />
      </div>

      {/* Add / Edit Weekly Target Modal */}
      {targetModalState && (
        <DsaWeeklyTargetModal
          key={targetModalState.target?.target_id || targetModalState.mode}
          mode={targetModalState.mode}
          target={targetModalState.target}
          defaultWeek={selectedWeek}
          isSubmitting={isSavingTarget}
          apiError={targetModalApiError}
          onSave={handleSaveWeeklyTarget}
          onClose={() => {
            setTargetModalApiError('')
            setTargetModalState(null)
          }}
        />
      )}

      {/* Weekly Target Delete Confirmation Modal */}
      {deletingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-target-modal-title"
          onClick={() => setDeletingTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#0B101C] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-rose-400">
              Delete Target
            </p>
            <h3
              id="delete-target-modal-title"
              className="mt-1 text-base font-semibold text-white"
            >
              Remove weekly target for {deletingTarget.topic}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              This removes the target of {deletingTarget.target_count} problems
              for {deletingTarget.week_start_date} to{' '}
              {deletingTarget.week_end_date}. Solved DSA problems remain
              unaffected.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingTarget(null)}
                className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteTarget}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                Delete Target
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {formModalState && (
        <DsaProblemFormModal
          key={formModalState.problem?.id || formModalState.mode}
          mode={formModalState.mode}
          problem={formModalState.problem}
          isSubmitting={isSaving}
          apiError={modalApiError}
          onSave={handleSaveProblem}
          onClose={() => {
            setModalApiError('')
            setFormModalState(null)
          }}
        />
      )}

      {/* View Details Modal */}
      {viewingProblem && (
        <DsaProblemDetailModal
          problem={viewingProblem}
          onClose={() => setViewingProblem(null)}
          onEdit={(p) => {
            setViewingProblem(null)
            setModalApiError('')
            setFormModalState({ mode: 'edit', problem: p })
          }}
          onDelete={(p) => {
            setDeletingProblem(p)
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingProblem && (
        <DsaDeleteConfirmModal
          problem={deletingProblem}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingProblem(null)}
        />
      )}
    </WorkspaceLayout>
  )
}
