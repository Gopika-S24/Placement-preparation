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
import { INTERVIEW_TYPES } from '../data/interviewPreviewData'
import { normalizeApiError } from '../services/api'
import {
  createInterview,
  deleteInterview,
  getInterviewAnalytics,
  listInterviews,
  mapInterviewAnalyticsFromApi,
  updateInterview,
} from '../services/interviewService'
import { InterviewOverviewSection } from '../components/interviews/InterviewOverviewSection'
import { InterviewAnalyticsSection } from '../components/interviews/InterviewAnalyticsSection'
import { InterviewFormModal } from '../components/interviews/InterviewFormModal'
import { InterviewDetailModal } from '../components/interviews/InterviewDetailModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'

const PAGE_SIZE_OPTIONS = [6, 10, 15]
const EMPTY_ANALYTICS = mapInterviewAnalyticsFromApi({})

export function MockInterviewsPage() {
  const [interviews, setInterviews] = useState([])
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

  // Filters, Sort & Pagination
  const [companyFilter, setCompanyFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date_desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  // Modals & Banner
  const [formModalState, setFormModalState] = useState(null)
  const [viewingInterview, setViewingInterview] = useState(null)
  const [deletingInterview, setDeletingInterview] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  const fetchInterviewsData = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    const [sortField, sortOrder] =
      sortBy === 'date_asc'
        ? ['interview_date', 'asc']
        : sortBy === 'created_desc'
          ? ['created_at', 'desc']
          : sortBy === 'created_asc'
            ? ['created_at', 'asc']
            : ['interview_date', 'desc']

    try {
      const [listRes, analyticsRes] = await Promise.all([
        listInterviews({
          page,
          per_page: pageSize,
          company_name: companyFilter,
          interview_type: typeFilter,
          start_date: dateFrom,
          end_date: dateTo,
          sort_by: sortField,
          sort_order: sortOrder,
        }),
        getInterviewAnalytics(),
      ])
      setInterviews(listRes.items)
      setPagination(listRes.pagination)
      setAnalytics(analyticsRes)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(
        normalized.message || 'Unable to load mock interviews from server.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, pageSize, companyFilter, typeFilter, dateFrom, dateTo, sortBy])

  useEffect(() => {
    fetchInterviewsData()
  }, [fetchInterviewsData])

  const totalItems = pagination.total_items ?? interviews.length
  const totalPages = Math.max(1, pagination.total_pages || 1)
  const safePage = Math.min(page, totalPages)

  const hasActiveFilters = Boolean(
    companyFilter.trim() || typeFilter !== 'ALL' || dateFrom || dateTo,
  )

  const clearFilters = () => {
    setCompanyFilter('')
    setTypeFilter('ALL')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const handleSaveInterview = async (formValues) => {
    setIsSaving(true)
    setModalApiError('')
    try {
      if (formModalState?.mode === 'edit' && formModalState.interview) {
        const res = await updateInterview(
          formModalState.interview.id,
          formValues,
        )
        setFeedbackBanner(
          res.message || `Updated "${formValues.companyName.trim()}" interview.`,
        )
      } else {
        const res = await createInterview(formValues)
        setPage(1)
        setFeedbackBanner(
          res.message || `Logged "${formValues.companyName.trim()}" interview.`,
        )
      }
      setFormModalState(null)
      await fetchInterviewsData()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setModalApiError(normalized.message || 'Failed to save mock interview.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingInterview) return
    const targetCompany = deletingInterview.companyName
    const targetId = deletingInterview.id
    try {
      const res = await deleteInterview(targetId)
      if (viewingInterview?.id === targetId) {
        setViewingInterview(null)
      }
      setDeletingInterview(null)
      setFeedbackBanner(
        res.message || `Deleted "${targetCompany}" interview record.`,
      )
      if (interviews.length === 1 && page > 1) {
        setPage((p) => p - 1)
      } else {
        await fetchInterviewsData()
      }
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Failed to delete interview record.')
      setDeletingInterview(null)
    }
  }

  return (
    <WorkspaceLayout
      title="Mock Interviews"
      subtitle="Practice interview assessments, track your performance and identify areas for improvement."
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
              onClick={fetchInterviewsData}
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

        <InterviewOverviewSection
          overview={analytics.overview}
          isLoading={isLoading}
          onAddInterview={() => {
            setModalApiError('')
            setFormModalState({ mode: 'add' })
          }}
          onRefresh={fetchInterviewsData}
        />

        {/* Interview Management Table & Cards */}
        <section
          aria-labelledby="interviews-list-heading"
          className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Interview Log
              </p>
              <h2
                id="interviews-list-heading"
                className="mt-1 text-lg font-semibold text-white"
              >
                All Mock Interviews
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {interviews.length} of {totalItems}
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

          {/* Search, Filters & Sort Controls */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <label htmlFor="interviews-search" className="sr-only">
                Filter by company name
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="interviews-search"
                type="search"
                value={companyFilter}
                onChange={(e) => {
                  setCompanyFilter(e.target.value)
                  setPage(1)
                }}
                placeholder="Filter by company name..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="interviews-filter-type" className="sr-only">
                Filter by interview type
              </label>
              <select
                id="interviews-filter-type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Types</option>
                {INTERVIEW_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="interviews-date-from" className="sr-only">
                Date From
              </label>
              <input
                id="interviews-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2.5 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="interviews-sort-by" className="sr-only">
                Sort Order
              </label>
              <select
                id="interviews-sort-by"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="date_desc">Interview Date (Newest)</option>
                <option value="date_asc">Interview Date (Oldest)</option>
                <option value="created_desc">Recently Logged</option>
                <option value="created_asc">Oldest Logged</option>
              </select>
            </div>
          </div>

          {isLoading && interviews.length === 0 ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C15] p-10 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
              <span>Loading mock interviews...</span>
            </div>
          ) : !hasActiveFilters && totalItems === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No mock interviews logged yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Log your first interview scorecard to start tracking your
                performance over time.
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
                  <span>Add Interview</span>
                </button>
              </div>
            </div>
          ) : interviews.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No interviews match your active filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try clearing or adjusting your company filter, type, or date
                range.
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
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Tech / PS / Comm / HR</th>
                      <th className="px-4 py-3">Overall</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {interviews.map((item) => (
                      <tr
                        key={item.id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => setViewingInterview(item)}
                            className="text-left font-medium text-white hover:text-[#60A5FA] cursor-pointer"
                          >
                            {item.companyName}
                          </button>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-block rounded border border-white/[0.1] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                            {item.type}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300 tabular-nums">
                          {item.interviewDate}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-300 tabular-nums">
                          {item.technicalScore} / {item.problemSolvingScore} /{' '}
                          {item.communicationScore} / {item.hrScore}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#14B8A6] tabular-nums">
                          {item.overallScore} / 10
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingInterview(item)}
                              aria-label={`View ${item.companyName}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setModalApiError('')
                                setFormModalState({ mode: 'edit', interview: item })
                              }}
                              aria-label={`Edit ${item.companyName}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingInterview(item)}
                              aria-label={`Delete ${item.companyName}`}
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
                {interviews.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingInterview(item)}
                        className="text-left text-sm font-semibold text-white hover:text-[#60A5FA] cursor-pointer"
                      >
                        {item.companyName}
                      </button>
                      <span className="shrink-0 rounded border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2 py-0.5 font-mono text-[10px] text-[#14B8A6] tabular-nums">
                        {item.overallScore} / 10
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-[#60A5FA]">
                        {item.type}
                      </span>
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-slate-300 tabular-nums">
                        {item.interviewDate}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        T:{item.technicalScore} PS:{item.problemSolvingScore} C:
                        {item.communicationScore} HR:{item.hrScore}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingInterview(item)}
                          aria-label={`View ${item.companyName}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setModalApiError('')
                            setFormModalState({ mode: 'edit', interview: item })
                          }}
                          aria-label={`Edit ${item.companyName}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingInterview(item)}
                          aria-label={`Delete ${item.companyName}`}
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
                    htmlFor="interviews-page-size"
                    className="font-mono text-[11px] text-slate-400"
                  >
                    Rows per page:
                  </label>
                  <select
                    id="interviews-page-size"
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

        <InterviewAnalyticsSection
          analytics={analytics}
          onSelectInterview={(item) => setViewingInterview(item)}
        />
      </div>

      {formModalState && (
        <InterviewFormModal
          key={formModalState.interview?.id || formModalState.mode}
          mode={formModalState.mode}
          interview={formModalState.interview}
          isSubmitting={isSaving}
          apiError={modalApiError}
          onSave={handleSaveInterview}
          onClose={() => {
            setModalApiError('')
            setFormModalState(null)
          }}
        />
      )}

      {viewingInterview && (
        <InterviewDetailModal
          interview={viewingInterview}
          onClose={() => setViewingInterview(null)}
          onEdit={(item) => {
            setViewingInterview(null)
            setModalApiError('')
            setFormModalState({ mode: 'edit', interview: item })
          }}
          onDelete={(item) => setDeletingInterview(item)}
        />
      )}

      {deletingInterview && (
        <DeleteConfirmModal
          title="Delete mock interview?"
          itemLabel={`${deletingInterview.companyName} (${deletingInterview.type})`}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingInterview(null)}
        />
      )}
    </WorkspaceLayout>
  )
}
