import { useEffect } from 'react'
import { Pencil, Trash2, X } from 'lucide-react'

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

export function AptitudeTestDetailModal({ test, onClose, onEdit, onDelete }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!test) return null

  const attempted = test.correctQuestions + test.incorrectQuestions

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apt-detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                {test.category}
              </span>
              {test.isSample && (
                <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                  Sample Preview
                </span>
              )}
            </div>
            <h2
              id="apt-detail-modal-title"
              className="mt-2.5 text-lg font-semibold text-white"
            >
              {test.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close test details"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Test Accuracy (This Session)
            </dt>
            <dd className="mt-1 text-base font-semibold text-[#14B8A6] tabular-nums">
              {test.accuracy}%
            </dd>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Score Obtained
            </dt>
            <dd className="mt-1 text-base font-semibold text-white tabular-nums">
              {test.obtainedMarks} / {test.totalMarks}
            </dd>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Time Taken
            </dt>
            <dd className="mt-1 font-mono text-slate-200 tabular-nums">
              {test.timeTaken} mins
            </dd>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Test Date
            </dt>
            <dd className="mt-1 font-mono text-slate-200 tabular-nums">
              {test.testDate || '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-4 rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5 text-xs">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Questions ({attempted} of {test.totalQuestions} attempted)
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center font-mono">
            <div className="rounded border border-[#14B8A6]/25 bg-[#14B8A6]/10 py-2">
              <div className="text-sm font-semibold text-[#14B8A6] tabular-nums">
                {test.correctQuestions}
              </div>
              <div className="text-[10px] text-slate-400">Correct</div>
            </div>
            <div className="rounded border border-rose-500/25 bg-rose-500/10 py-2">
              <div className="text-sm font-semibold text-rose-400 tabular-nums">
                {test.incorrectQuestions}
              </div>
              <div className="text-[10px] text-slate-400">Incorrect</div>
            </div>
            <div className="rounded border border-white/[0.08] bg-[#0B101C] py-2">
              <div className="text-sm font-semibold text-slate-300 tabular-nums">
                {test.unattemptedQuestions}
              </div>
              <div className="text-[10px] text-slate-400">Unattempted</div>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5 text-xs">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Notes
          </p>
          <p className="mt-1.5 leading-relaxed text-slate-300">
            {test.notes || 'No notes recorded for this test.'}
          </p>
          <p className="mt-2 font-mono text-[10px] text-slate-500">
            Created {formatTimestamp(test.createdAt)} · Updated{' '}
            {formatTimestamp(test.updatedAt)}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <button
            type="button"
            onClick={() => onDelete(test)}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(test)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Test</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
