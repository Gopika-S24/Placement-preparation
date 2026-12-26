import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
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
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { APTITUDE_CATEGORIES } from '../data/aptitudePreviewData'
import { normalizeApiError } from '../services/api'
import {
  createAptitudeTest,
  deleteAptitudeTest,
  getAptitudeAnalytics,
  listAptitudeTests,
  mapAptitudeAnalyticsFromApi,
  updateAptitudeTest,
} from '../services/aptitudeService'
import { AptitudeOverviewSection } from '../components/aptitude/AptitudeOverviewSection'
import { AptitudeAnalyticsSection } from '../components/aptitude/AptitudeAnalyticsSection'
import { AptitudeTestFormModal } from '../components/aptitude/AptitudeTestFormModal'
import { AptitudeTestDetailModal } from '../components/aptitude/AptitudeTestDetailModal'
import { WeeklyChallengeSection } from '../components/aptitude/WeeklyChallengeSection'
import { WeeklyChallengeTestModal } from '../components/aptitude/WeeklyChallengeTestModal'
import { WeeklyChallengeResultsModal } from '../components/aptitude/WeeklyChallengeResultsModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'
import {
  getCurrentWeeklyChallenge,
  getWeeklyChallengeHistory,
  getWeeklyChallengeResults,
  startWeeklyChallenge,
  submitWeeklyChallenge,
} from '../services/weeklyChallengeService'

const PAGE_SIZE_OPTIONS = [6, 10, 15]
const EMPTY_ANALYTICS = mapAptitudeAnalyticsFromApi({})

function accuracyBadgeClass(accuracy) {
  if (accuracy >= 80) {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (accuracy >= 65) {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  return 'border-amber-400/35 bg-amber-400/10 text-amber-300'
}

export function AptitudePage() {
  const [tests, setTests] = useState([])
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
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  // Modals & Banner
  const [formModalState, setFormModalState] = useState(null)
  const [viewingTest, setViewingTest] = useState(null)
  const [deletingTest, setDeletingTest] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  // Weekly Aptitude Challenge state
  const [weeklyChallenge, setWeeklyChallenge] = useState(null)
  const [weeklyHistory, setWeeklyHistory] = useState({
    summary: { total_completed: 0, average_score: 0, average_accuracy: 0, best_score: 0 },
    items: [],
    trend: [],
  })
  const [isLoadingWeekly, setIsLoadingWeekly] = useState(true)
  const [isStartingWeekly, setIsStartingWeekly] = useState(false)
  const [activeChallengeSession, setActiveChallengeSession] = useState(null)
  const [isSubmittingWeekly, setIsSubmittingWeekly] = useState(false)
  const [weeklySubmitError, setWeeklySubmitError] = useState('')
  const [weeklyResults, setWeeklyResults] = useState(null)

  const fetchWeeklyChallengeData = useCallback(async () => {
    setIsLoadingWeekly(true)
    try {
      const [currRes, histRes] = await Promise.all([
        getCurrentWeeklyChallenge(),
        getWeeklyChallengeHistory(),
      ])
      setWeeklyChallenge(currRes)
      setWeeklyHistory(histRes)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError((prev) => prev || normalized.message || 'Unable to load weekly challenge.')
    } finally {
      setIsLoadingWeekly(false)
    }
  }, [])

  const fetchAptitudeData = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    const [sortField, sortOrder] =
      sortBy === 'oldest'
        ? ['test_date', 'asc']
        : sortBy === 'marks_desc'
          ? ['score', 'desc']
          : sortBy === 'created_desc'
            ? ['created_at', 'desc']
            : ['test_date', 'desc']

    try {
      const [listRes, analyticsRes] = await Promise.all([
        listAptitudeTests({
          page,
          per_page: pageSize,
          search: searchQuery,
          category: categoryFilter,
          start_date: dateFrom,
          end_date: dateTo,
          sort_by: sortField,
          sort_order: sortOrder,
        }),
        getAptitudeAnalytics(),
      ])
      setTests(listRes.items)
      setPagination(listRes.pagination)
      setAnalytics(analyticsRes)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(
        normalized.message || 'Unable to load aptitude tests from server.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, pageSize, searchQuery, categoryFilter, dateFrom, dateTo, sortBy])

  useEffect(() => {
    fetchAptitudeData()
  }, [fetchAptitudeData])

  useEffect(() => {
    fetchWeeklyChallengeData()
  }, [fetchWeeklyChallengeData])

  const totalItems = pagination.total_items ?? tests.length
  const totalPages = Math.max(1, pagination.total_pages || 1)
  const safePage = Math.min(page, totalPages)

  const hasActiveFilters = Boolean(
    searchQuery.trim() || categoryFilter !== 'ALL' || dateFrom || dateTo,
  )

  const clearFilters = () => {
    setSearchQuery('')
    setCategoryFilter('ALL')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const handleSaveTest = async (formValues) => {
    setIsSaving(true)
    setModalApiError('')
    try {
      if (formModalState?.mode === 'edit' && formModalState.test) {
        const res = await updateAptitudeTest(formModalState.test.id, formValues)
        setFeedbackBanner(
          res.message || `Updated "${formValues.category}" aptitude record.`,
        )
      } else {
        const res = await createAptitudeTest(formValues)
        setPage(1)
        setFeedbackBanner(
          res.message || `Logged "${formValues.category}" aptitude record.`,
        )
      }
      setFormModalState(null)
      await fetchAptitudeData()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setModalApiError(normalized.message || 'Failed to save aptitude test.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingTest) return
    const targetTitle = deletingTest.title
    const targetId = deletingTest.id
    try {
      const res = await deleteAptitudeTest(targetId)
      if (viewingTest?.id === targetId) {
        setViewingTest(null)
      }
      setDeletingTest(null)
      setFeedbackBanner(res.message || `Deleted "${targetTitle}".`)
      if (tests.length === 1 && page > 1) {
        setPage((p) => p - 1)
      } else {
        await fetchAptitudeData()
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Failed to delete aptitude test.')
      setDeletingTest(null)
    }
  }

  const handleStartWeeklyChallenge = async (challengeId) => {
    setIsStartingWeekly(true)
    setLoadError('')
    setWeeklySubmitError('')
    try {
      const session = await startWeeklyChallenge(challengeId)
      setActiveChallengeSession(session)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Unable to start weekly challenge.')
      await fetchWeeklyChallengeData()
    } finally {
      setIsStartingWeekly(false)
    }
  }

  const handleSubmitWeeklyChallenge = async (payload) => {
    if (!activeChallengeSession?.challenge?.challenge_id) return
    setIsSubmittingWeekly(true)
    setWeeklySubmitError('')
    try {
      const results = await submitWeeklyChallenge(
        activeChallengeSession.challenge.challenge_id,
        payload,
      )
      setActiveChallengeSession(null)
      setWeeklyResults(results)
      setFeedbackBanner(
        `Weekly Aptitude Challenge submitted: ${results.attempt.score}/${results.attempt.max_score} (${results.attempt.accuracy_percentage}% accuracy).`,
      )
      await Promise.all([fetchWeeklyChallengeData(), fetchAptitudeData()])
    } catch (err) {
      const normalized = normalizeApiError(err)
      setWeeklySubmitError(
        normalized.message || 'Failed to submit weekly challenge.',
      )
    } finally {
      setIsSubmittingWeekly(false)
    }
  }

  const handleViewWeeklyResults = async (attemptId) => {
    setLoadError('')
    try {
      const results = await getWeeklyChallengeResults(attemptId)
      setWeeklyResults(results)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Unable to load challenge results.')
    }
  }

  return (
    <WorkspaceLayout
      title="Aptitude"
      subtitle="Track your aptitude practice, evaluate your performance and monitor your progress across different assessment categories."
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
              onClick={fetchAptitudeData}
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

        {/* Overview KPIs */}
        <AptitudeOverviewSection
          overview={analytics.overview}
          isLoading={isLoading}
          onAddTest={() => {
            setModalApiError('')
            setFormModalState({ mode: 'add' })
          }}
          onRefresh={() => {
            fetchAptitudeData()
            fetchWeeklyChallengeData()
          }}
        />

        {/* Weekly Aptitude Challenge & History */}
        <WeeklyChallengeSection
          challenge={weeklyChallenge}
          history={weeklyHistory}
          isLoadingChallenge={isLoadingWeekly}
          isStarting={isStartingWeekly}
          onStartOrResume={handleStartWeeklyChallenge}
          onViewResults={handleViewWeeklyResults}
        />

        {/* Test Records Management */}
        <section
          aria-labelledby="aptitude-tests-heading"
          className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Test Log
              </p>
              <h2
                id="aptitude-tests-heading"
                className="mt-1 text-lg font-semibold text-white"
              >
                Aptitude Test History
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {tests.length} of {totalItems}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Search, Filters & Sort Toolbar */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <label htmlFor="aptitude-search" className="sr-only">
                Search by category keyword
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="aptitude-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="Filter category keyword..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="aptitude-filter-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="aptitude-filter-category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                {APTITUDE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 lg:col-span-3">
              <div>
                <label
                  htmlFor="aptitude-date-from"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
                  From Date
                </label>
                <input
                  id="aptitude-date-from"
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
                  htmlFor="aptitude-date-to"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
                  To Date
                </label>
                <input
                  id="aptitude-date-to"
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

            <div className="lg:col-span-2">
              <label
                htmlFor="aptitude-sort-by"
                className="mb-1 block font-mono text-[10px] text-slate-500"
              >
                Sort By
              </label>
              <select
                id="aptitude-sort-by"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="newest">Test Date (Newest)</option>
                <option value="oldest">Test Date (Oldest)</option>
                <option value="marks_desc">Highest Score</option>
                <option value="created_desc">Recently Logged</option>
              </select>
            </div>
          </div>

          {isLoading && tests.length === 0 ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C15] p-10 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
              <span>Loading aptitude tests...</span>
            </div>
          ) : !hasActiveFilters && totalItems === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No aptitude tests logged yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Log your first aptitude practice test to compute accuracy and
                track your progress.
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
                  <span>Add Aptitude Test</span>
                </button>
              </div>
            </div>
          ) : tests.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No aptitude tests match your active filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Clear or adjust your search query, category, or date range
                filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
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
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Questions (C/I/U)</th>
                      <th className="px-4 py-3">Test Accuracy</th>
                      <th className="px-4 py-3">Score</th>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {tests.map((test) => (
                      <tr
                        key={test.id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => setViewingTest(test)}
                            className="font-medium text-white hover:text-[#60A5FA] cursor-pointer text-left"
                          >
                            {test.category}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] tabular-nums">
                          <span className="text-[#14B8A6]">
                            {test.correctQuestions}
                          </span>
                          <span className="text-slate-600"> / </span>
                          <span className="text-rose-400">
                            {test.incorrectQuestions}
                          </span>
                          <span className="text-slate-600"> / </span>
                          <span className="text-slate-400">
                            {test.unattemptedQuestions}
                          </span>
                          <span className="ml-1 text-slate-500">
                            ({test.totalQuestions})
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] tabular-nums ${accuracyBadgeClass(
                              test.accuracy,
                            )}`}
                          >
                            {test.accuracy}%
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-white tabular-nums">
                          {test.score}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400 tabular-nums">
                          {test.timeTaken}m
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400 tabular-nums">
                          {test.testDate}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingTest(test)}
                              aria-label={`View ${test.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setModalApiError('')
                                setFormModalState({ mode: 'edit', test })
                              }}
                              aria-label={`Edit ${test.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingTest(test)}
                              aria-label={`Delete ${test.title}`}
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
                {tests.map((test) => (
                  <article
                    key={test.id}
                    className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingTest(test)}
                        className="text-left text-sm font-semibold text-white hover:text-[#60A5FA] cursor-pointer"
                      >
                        {test.category}
                      </button>
                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] tabular-nums ${accuracyBadgeClass(
                          test.accuracy,
                        )}`}
                      >
                        {test.accuracy}%
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-slate-300 tabular-nums">
                        Score: {test.score}
                      </span>
                    </div>

                    <p className="mt-2.5 font-mono text-[11px] text-slate-400 tabular-nums">
                      C: {test.correctQuestions} · I: {test.incorrectQuestions}{' '}
                      · U: {test.unattemptedQuestions} ({test.timeTaken}m)
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {test.testDate}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingTest(test)}
                          aria-label={`View ${test.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setModalApiError('')
                            setFormModalState({ mode: 'edit', test })
                          }}
                          aria-label={`Edit ${test.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingTest(test)}
                          aria-label={`Delete ${test.title}`}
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
                    htmlFor="aptitude-page-size"
                    className="font-mono text-[11px] text-slate-400"
                  >
                    Rows per page:
                  </label>
                  <select
                    id="aptitude-page-size"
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

        {/* Live Analytics Section */}
        <AptitudeAnalyticsSection
          analytics={analytics}
          onSelectTest={(test) => setViewingTest(test)}
        />
      </div>

      {formModalState && (
        <AptitudeTestFormModal
          key={formModalState.test?.id || formModalState.mode}
          mode={formModalState.mode}
          test={formModalState.test}
          isSubmitting={isSaving}
          apiError={modalApiError}
          onSave={handleSaveTest}
          onClose={() => {
            setModalApiError('')
            setFormModalState(null)
          }}
        />
      )}

      {viewingTest && (
        <AptitudeTestDetailModal
          test={viewingTest}
          onClose={() => setViewingTest(null)}
          onEdit={(t) => {
            setViewingTest(null)
            setModalApiError('')
            setFormModalState({ mode: 'edit', test: t })
          }}
          onDelete={(t) => setDeletingTest(t)}
        />
      )}

      {deletingTest && (
        <DeleteConfirmModal
          title="Delete aptitude test?"
          itemLabel={deletingTest.title}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingTest(null)}
        />
      )}

      {activeChallengeSession && (
        <WeeklyChallengeTestModal
          session={activeChallengeSession}
          isSubmitting={isSubmittingWeekly}
          submitError={weeklySubmitError}
          onSubmit={handleSubmitWeeklyChallenge}
          onClose={() => {
            setActiveChallengeSession(null)
            fetchWeeklyChallengeData()
          }}
        />
      )}

      {weeklyResults && (
        <WeeklyChallengeResultsModal
          results={weeklyResults}
          onClose={() => setWeeklyResults(null)}
        />
      )}
    </WorkspaceLayout>
  )
}
