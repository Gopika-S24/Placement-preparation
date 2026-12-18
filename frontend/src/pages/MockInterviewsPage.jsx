import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import {
  INTERVIEW_CATEGORIES,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPES,
} from '../data/interviewPreviewData'
import {
  computeInterviewAnalytics,
  createInterview,
  deleteInterview,
  getTodayYmd,
  loadInterviews,
  resetSampleInterviews,
  updateInterview,
  updateInterviewStatus,
} from '../services/interviewLocalService'
import { InterviewOverviewSection } from '../components/interviews/InterviewOverviewSection'
import { UpcomingInterviewsSection } from '../components/interviews/UpcomingInterviewsSection'
import { InterviewAnalyticsSection } from '../components/interviews/InterviewAnalyticsSection'
import { InterviewFormModal } from '../components/interviews/InterviewFormModal'
import { InterviewStatusModal } from '../components/interviews/InterviewStatusModal'
import { InterviewDetailModal } from '../components/interviews/InterviewDetailModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'

const PAGE_SIZE_OPTIONS = [6, 10, 15]

function statusBadgeClass(status) {
  if (status === 'Completed') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (status === 'Scheduled') {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  return 'border-white/[0.12] bg-white/[0.05] text-slate-400'
}

export function MockInterviewsPage() {
  const [interviews, setInterviews] = useState(() => loadInterviews())
  const [todayYmd] = useState(() => getTodayYmd())

  // Search, Filters, Sort & Pagination
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  // Modals & Banner
  const [formModalState, setFormModalState] = useState(null)
  const [statusModalTarget, setStatusModalTarget] = useState(null)
  const [viewingInterview, setViewingInterview] = useState(null)
  const [deletingInterview, setDeletingInterview] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  const analytics = useMemo(
    () => computeInterviewAnalytics(interviews),
    [interviews],
  )

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = interviews.filter((item) => {
      if (query) {
        const titleHit = item.title.toLowerCase().includes(query)
        const companyHit = item.companyName.toLowerCase().includes(query)
        if (!titleHit && !companyHit) return false
      }
      if (typeFilter !== 'ALL' && item.type !== typeFilter) return false
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false
      }
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false
      if (dateFrom && (!item.interviewDate || item.interviewDate < dateFrom)) {
        return false
      }
      if (dateTo && (!item.interviewDate || item.interviewDate > dateTo)) {
        return false
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return (
          (a.interviewDate || '').localeCompare(b.interviewDate || '') ||
          (a.createdAt || '').localeCompare(b.createdAt || '')
        )
      }
      if (sortBy === 'score_desc') {
        const aVal = typeof a.score === 'number' ? a.score : -1
        const bVal = typeof b.score === 'number' ? b.score : -1
        return (
          bVal - aVal ||
          (b.interviewDate || '').localeCompare(a.interviewDate || '')
        )
      }
      if (sortBy === 'score_asc') {
        const aVal = typeof a.score === 'number' ? a.score : 999
        const bVal = typeof b.score === 'number' ? b.score : 999
        return (
          aVal - bVal ||
          (b.interviewDate || '').localeCompare(a.interviewDate || '')
        )
      }
      if (sortBy === 'upcoming') {
        const aUp = a.status === 'Scheduled' && a.interviewDate >= todayYmd ? 0 : 1
        const bUp = b.status === 'Scheduled' && b.interviewDate >= todayYmd ? 0 : 1
        if (aUp !== bUp) return aUp - bUp
        return (a.interviewDate || '').localeCompare(b.interviewDate || '')
      }
      if (sortBy === 'recently_completed') {
        const aComp = a.status === 'Completed' ? 0 : 1
        const bComp = b.status === 'Completed' ? 0 : 1
        if (aComp !== bComp) return aComp - bComp
        return (b.interviewDate || '').localeCompare(a.interviewDate || '')
      }
      // newest
      return (
        (b.interviewDate || '').localeCompare(a.interviewDate || '') ||
        (b.createdAt || '').localeCompare(a.createdAt || '')
      )
    })
  }, [
    interviews,
    searchQuery,
    typeFilter,
    categoryFilter,
    statusFilter,
    dateFrom,
    dateTo,
    sortBy,
    todayYmd,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginatedInterviews = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredAndSorted.slice(start, start + pageSize)
  }, [filteredAndSorted, safePage, pageSize])

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      typeFilter !== 'ALL' ||
      categoryFilter !== 'ALL' ||
      statusFilter !== 'ALL' ||
      dateFrom ||
      dateTo,
  )

  const clearFilters = () => {
    setSearchQuery('')
    setTypeFilter('ALL')
    setCategoryFilter('ALL')
    setStatusFilter('ALL')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const handleSaveInterview = (formValues) => {
    if (formModalState?.mode === 'edit' && formModalState.interview) {
      const { interviews: next } = updateInterview(
        interviews,
        formModalState.interview.id,
        formValues,
      )
      setInterviews(next)
      setFeedbackBanner(
        `Updated "${formValues.title.trim()}" in local storage.`,
      )
    } else {
      const { interviews: next } = createInterview(interviews, formValues)
      setInterviews(next)
      setPage(1)
      setFeedbackBanner(`Added "${formValues.title.trim()}" to local storage.`)
    }
    setFormModalState(null)
  }

  const handleSaveStatus = (id, statusPayload) => {
    const { record, interviews: next } = updateInterviewStatus(
      interviews,
      id,
      statusPayload,
    )
    setInterviews(next)
    setStatusModalTarget(null)
    if (viewingInterview?.id === id && record) {
      setViewingInterview(record)
    }
    if (record) {
      setFeedbackBanner(
        `Updated status of "${record.title}" to ${record.status}${
          record.score !== null ? ` (${record.score}%)` : ''
        }.`,
      )
    }
  }

  const handleConfirmDelete = () => {
    if (!deletingInterview) return
    const targetTitle = deletingInterview.title
    const next = deleteInterview(interviews, deletingInterview.id)
    setInterviews(next)
    if (viewingInterview?.id === deletingInterview.id) {
      setViewingInterview(null)
    }
    setDeletingInterview(null)
    setFeedbackBanner(`Deleted "${targetTitle}" from local storage.`)
  }

  const handleResetSample = () => {
    const restored = resetSampleInterviews()
    setInterviews(restored)
    clearFilters()
    setFeedbackBanner(
      'Restored sample preview interviews in local storage.',
    )
  }

  return (
    <WorkspaceLayout
      title="Mock Interviews"
      subtitle="Schedule rounds, record scores and feedback, and track interview progress"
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

        <InterviewOverviewSection
          overview={analytics.overview}
          onAddInterview={() => setFormModalState({ mode: 'add' })}
          onResetSample={handleResetSample}
        />

        <UpcomingInterviewsSection
          upcomingScheduled={analytics.upcomingScheduled}
          onSelectInterview={(item) => setViewingInterview(item)}
          onUpdateStatus={(item) => setStatusModalTarget(item)}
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
                Showing {filteredAndSorted.length} of {interviews.length}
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
                Search by interview title or company name
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="interviews-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="Search title or company name..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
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

            <div className="lg:col-span-3">
              <label htmlFor="interviews-filter-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="interviews-filter-category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                {INTERVIEW_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="interviews-filter-status" className="sr-only">
                Filter by status
              </label>
              <select
                id="interviews-filter-status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                {INTERVIEW_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-6">
              <div>
                <label
                  htmlFor="interviews-date-from"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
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
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-2.5 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="interviews-date-to"
                  className="mb-1 block font-mono text-[10px] text-slate-500"
                >
                  Date To
                </label>
                <input
                  id="interviews-date-to"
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

            <div className="sm:col-span-2 lg:col-span-6">
              <label
                htmlFor="interviews-sort-by"
                className="mb-1 block font-mono text-[10px] text-slate-500"
              >
                Sort Order
              </label>
              <select
                id="interviews-sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="score_desc">Highest Score</option>
                <option value="score_asc">Lowest Score</option>
                <option value="upcoming">Upcoming Interviews</option>
                <option value="recently_completed">Recently Completed</option>
              </select>
            </div>
          </div>

          {/* Empty States vs Table / Cards */}
          {interviews.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No mock interviews logged yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Schedule your first interview round or restore sample preview
                records.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFormModalState({ mode: 'add' })}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Interview</span>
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
          ) : paginatedInterviews.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No interviews match your active filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try clearing or adjusting your search, type, category, status,
                or date range.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B101C] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white cursor-pointer"
              >
                <FilterX className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="mt-6 hidden overflow-x-auto rounded-xl border border-white/[0.07] lg:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.07] bg-[#080C15] font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      <th className="px-4 py-3">Interview</th>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Type / Category</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Score</th>
                      <th className="px-4 py-3">Date / Duration</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {paginatedInterviews.map((item) => (
                      <tr
                        key={item.id}
                        className="bg-[#0B101C] transition-colors hover:bg-[#0E1525]"
                      >
                        <td className="max-w-[250px] px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingInterview(item)}
                              className="truncate text-left font-medium text-white hover:text-[#60A5FA] cursor-pointer"
                            >
                              {item.title}
                            </button>
                            {item.isSample && (
                              <span className="shrink-0 rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                                Sample
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-200">
                          {item.companyName}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="text-slate-200">{item.type}</div>
                          <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                            {item.category}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] ${statusBadgeClass(
                              item.status,
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-[#14B8A6] tabular-nums">
                          {item.score !== null && item.score !== undefined
                            ? `${item.score}%`
                            : '—'}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400 tabular-nums">
                          <div>{item.interviewDate}</div>
                          <div className="mt-0.5 text-[10px] text-slate-500">
                            {item.durationMinutes} mins
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setStatusModalTarget(item)}
                              aria-label={`Update status for ${item.title}`}
                              title="Update Status"
                              className="rounded-md border border-[#3B82F6]/35 bg-[#2563EB]/15 p-1.5 text-[#93C5FD] hover:bg-[#2563EB]/25 cursor-pointer"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewingInterview(item)}
                              aria-label={`View ${item.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFormModalState({ mode: 'edit', interview: item })
                              }
                              aria-label={`Edit ${item.title}`}
                              className="rounded-md border border-white/[0.08] bg-[#080C15] p-1.5 text-slate-300 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingInterview(item)}
                              aria-label={`Delete ${item.title}`}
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
                {paginatedInterviews.map((item) => (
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
                        {item.title}
                      </button>
                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] ${statusBadgeClass(
                          item.status,
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="mt-1 text-xs font-medium text-slate-300">
                      {item.companyName}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-[#60A5FA]">
                        {item.type}
                      </span>
                      <span className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 text-slate-300">
                        {item.category}
                      </span>
                      {item.score !== null && item.score !== undefined && (
                        <span className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2 py-0.5 text-[#14B8A6] tabular-nums">
                          Score: {item.score}%
                        </span>
                      )}
                      {item.isSample && (
                        <span className="rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 text-amber-300">
                          Sample
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {item.interviewDate} · {item.durationMinutes}m
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setStatusModalTarget(item)}
                          aria-label={`Update status for ${item.title}`}
                          className="rounded-md border border-[#3B82F6]/35 bg-[#2563EB]/15 p-1.5 text-[#93C5FD] cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewingInterview(item)}
                          aria-label={`View ${item.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormModalState({ mode: 'edit', interview: item })
                          }
                          aria-label={`Edit ${item.title}`}
                          className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingInterview(item)}
                          aria-label={`Delete ${item.title}`}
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
          onSave={handleSaveInterview}
          onClose={() => setFormModalState(null)}
        />
      )}

      {statusModalTarget && (
        <InterviewStatusModal
          key={`status-${statusModalTarget.id}-${statusModalTarget.updatedAt}`}
          interview={statusModalTarget}
          onSaveStatus={handleSaveStatus}
          onClose={() => setStatusModalTarget(null)}
        />
      )}

      {viewingInterview && (
        <InterviewDetailModal
          interview={viewingInterview}
          onClose={() => setViewingInterview(null)}
          onEdit={(item) => {
            setViewingInterview(null)
            setFormModalState({ mode: 'edit', interview: item })
          }}
          onUpdateStatus={(item) => setStatusModalTarget(item)}
          onDelete={(item) => setDeletingInterview(item)}
        />
      )}

      {deletingInterview && (
        <DeleteConfirmModal
          title="Delete interview?"
          itemLabel={deletingInterview.title}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingInterview(null)}
        />
      )}
    </WorkspaceLayout>
  )
}
