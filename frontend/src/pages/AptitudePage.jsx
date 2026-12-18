import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { APTITUDE_CATEGORIES } from '../data/aptitudePreviewData'
import {
  computeAptitudeAnalytics,
  createAptitudeTest,
  deleteAptitudeTest,
  loadAptitudeTests,
  resetSampleAptitudeTests,
  updateAptitudeTest,
} from '../services/aptitudeLocalService'
import { AptitudeOverviewSection } from '../components/aptitude/AptitudeOverviewSection'
import { AptitudeAnalyticsSection } from '../components/aptitude/AptitudeAnalyticsSection'
import { AptitudeTestFormModal } from '../components/aptitude/AptitudeTestFormModal'
import { AptitudeTestDetailModal } from '../components/aptitude/AptitudeTestDetailModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'

const PAGE_SIZE_OPTIONS = [6, 10, 15]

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
  const [tests, setTests] = useState(() => loadAptitudeTests())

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

  const analytics = useMemo(() => computeAptitudeAnalytics(tests), [tests])

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = tests.filter((item) => {
      if (query && !item.title.toLowerCase().includes(query)) return false
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false
      }
      if (dateFrom && (!item.testDate || item.testDate < dateFrom)) {
        return false
      }
      if (dateTo && (!item.testDate || item.testDate > dateTo)) {
        return false
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        const cmp = (a.testDate || '').localeCompare(b.testDate || '')
        return cmp !== 0
          ? cmp
          : (a.createdAt || '').localeCompare(b.createdAt || '')
      }
      if (sortBy === 'accuracy_desc') {
        return b.accuracy - a.accuracy || (b.testDate || '').localeCompare(a.testDate || '')
      }
      if (sortBy === 'accuracy_asc') {
        return a.accuracy - b.accuracy || (b.testDate || '').localeCompare(a.testDate || '')
      }
      if (sortBy === 'marks_desc') {
        return (
          b.obtainedMarks - a.obtainedMarks ||
          (b.testDate || '').localeCompare(a.testDate || '')
        )
      }
      // newest
      const cmp = (b.testDate || '').localeCompare(a.testDate || '')
      return cmp !== 0
        ? cmp
        : (b.createdAt || '').localeCompare(a.createdAt || '')
    })
  }, [tests, searchQuery, categoryFilter, dateFrom, dateTo, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginatedTests = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredAndSorted.slice(start, start + pageSize)
  }, [filteredAndSorted, safePage, pageSize])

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

  const handleSaveTest = (formValues) => {
    if (formModalState?.mode === 'edit' && formModalState.test) {
      const { tests: next } = updateAptitudeTest(
        tests,
        formModalState.test.id,
        formValues,
      )
      setTests(next)
      setFeedbackBanner(`Updated "${formValues.title.trim()}" in local storage.`)
    } else {
      const { tests: next } = createAptitudeTest(tests, formValues)
      setTests(next)
      setPage(1)
      setFeedbackBanner(`Added "${formValues.title.trim()}" to local storage.`)
    }
    setFormModalState(null)
  }

  const handleConfirmDelete = () => {
    if (!deletingTest) return
    const targetTitle = deletingTest.title
    const next = deleteAptitudeTest(tests, deletingTest.id)
    setTests(next)
    if (viewingTest?.id === deletingTest.id) {
      setViewingTest(null)
    }
    setDeletingTest(null)
    setFeedbackBanner(`Deleted "${targetTitle}" from local storage.`)
  }

  const handleResetSample = () => {
    const restored = resetSampleAptitudeTests()
    setTests(restored)
    clearFilters()
    setFeedbackBanner('Restored sample preview aptitude tests in local storage.')
  }

  return (
    <WorkspaceLayout
      title="Aptitude"
      subtitle="Track aptitude tests, question accuracy, marks trends, and category readiness"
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

        {/* Overview KPIs */}
        <AptitudeOverviewSection
          overview={analytics.overview}
          onAddTest={() => setFormModalState({ mode: 'add' })}
          onResetSample={handleResetSample}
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
                Showing {filteredAndSorted.length} of {tests.length}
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
                Search tests by title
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
                placeholder="Search tests by title..."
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
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="accuracy_desc">Highest Accuracy</option>
                <option value="accuracy_asc">Lowest Accuracy</option>
                <option value="marks_desc">Highest Marks</option>
              </select>
            </div>
          </div>

          {/* Empty States vs Table / Cards */}
          {tests.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No aptitude tests recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add your first aptitude test or restore the sample preview tests
                to explore analytics.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFormModalState({ mode: 'add' })}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Aptitude Test</span>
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
          ) : paginatedTests.length === 0 ? (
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
                      <th className="px-4 py-3">Test Title</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Questions (C/I/U)</th>
                      <th className="px-4 py-3">Test Accuracy</th>
                      <th className="px-4 py-3">Marks</th>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {paginatedTests.map((test) => (
                      <tr
                        key={test.id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="max-w-[260px] px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingTest(test)}
                              className="truncate font-medium text-white hover:text-[#60A5FA] cursor-pointer text-left"
                            >
                              {test.title}
                            </button>
                            {test.isSample && (
                              <span className="shrink-0 rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                                Sample
                              </span>
                            )}
                          </div>
                          {test.notes && (
                            <p className="mt-1 truncate text-[11px] text-slate-500">
                              {test.notes}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {test.category}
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
                          {test.obtainedMarks} / {test.totalMarks}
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
                              onClick={() =>
                                setFormModalState({ mode: 'edit', test })
                              }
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
                {paginatedTests.map((test) => (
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
                        {test.title}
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
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-[#60A5FA]">
                        {test.category}
                      </span>
                      {test.isSample && (
                        <span className="rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 text-amber-300">
                          Sample
                        </span>
                      )}
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-slate-300 tabular-nums">
                        {test.obtainedMarks}/{test.totalMarks} pts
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
                          onClick={() =>
                            setFormModalState({ mode: 'edit', test })
                          }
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
          onSave={handleSaveTest}
          onClose={() => setFormModalState(null)}
        />
      )}

      {viewingTest && (
        <AptitudeTestDetailModal
          test={viewingTest}
          onClose={() => setViewingTest(null)}
          onEdit={(t) => {
            setViewingTest(null)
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
    </WorkspaceLayout>
  )
}
