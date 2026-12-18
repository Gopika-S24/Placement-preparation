import { useEffect } from 'react'
import { Pencil, RefreshCw, Trash2, X } from 'lucide-react'

function formatTimestamp(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

export function InterviewDetailModal({
  interview,
  onClose,
  onEdit,
  onUpdateStatus,
  onDelete,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!interview) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="int-detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                {interview.type}
              </span>
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                {interview.category}
              </span>
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#14B8A6]">
                {interview.status}
              </span>
              {interview.isSample && (
                <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                  Sample Preview
                </span>
              )}
            </div>
            <h2
              id="int-detail-modal-title"
              className="mt-2.5 text-lg font-semibold text-white"
            >
              {interview.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {interview.companyName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close interview details"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Score
            </dt>
            <dd className="mt-1 text-base font-semibold text-[#14B8A6] tabular-nums">
              {interview.score !== null && interview.score !== undefined
                ? `${interview.score} / 100`
                : 'Not scored'}
            </dd>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Interview Date
            </dt>
            <dd className="mt-1 font-mono text-slate-200 tabular-nums">
              {interview.interviewDate}
            </dd>
          </div>
          <div className="col-span-2 rounded-lg border border-white/[0.07] bg-[#080C15] p-3 sm:col-span-1">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Duration
            </dt>
            <dd className="mt-1 font-mono text-slate-200 tabular-nums">
              {interview.durationMinutes} mins
            </dd>
          </div>
        </dl>

        <div className="mt-4 space-y-3 text-xs">
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Feedback
            </p>
            <p className="mt-1.5 leading-relaxed text-slate-200">
              {interview.feedback || 'No feedback recorded yet.'}
            </p>
          </div>

          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Areas for Improvement
            </p>
            <p className="mt-1.5 leading-relaxed text-slate-200">
              {interview.areasForImprovement ||
                'No improvement areas recorded yet.'}
            </p>
          </div>

          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Additional Notes
            </p>
            <p className="mt-1.5 leading-relaxed text-slate-300">
              {interview.notes || 'No additional notes.'}
            </p>
            <p className="mt-2 font-mono text-[10px] text-slate-500">
              Created {formatTimestamp(interview.createdAt)} · Updated{' '}
              {formatTimestamp(interview.updatedAt)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.07] pt-4">
          <button
            type="button"
            onClick={() => onDelete(interview)}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateStatus(interview)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Update Status</span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(interview)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Interview</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
