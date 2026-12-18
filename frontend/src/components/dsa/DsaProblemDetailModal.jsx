import { useEffect } from 'react'
import { ExternalLink, Pencil, Trash2, X } from 'lucide-react'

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

export function DsaProblemDetailModal({ problem, onClose, onEdit, onDelete }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!problem) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dsa-detail-modal-title"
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
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                {problem.platform}
              </span>
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                {problem.topic}
              </span>
              {problem.isSample && (
                <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                  Sample Preview
                </span>
              )}
            </div>
            <h2
              id="dsa-detail-modal-title"
              className="mt-2.5 text-lg font-semibold text-white"
            >
              {problem.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close problem details"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Difficulty
            </dt>
            <dd className="mt-1 font-medium text-white">{problem.difficulty}</dd>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Solving Status
            </dt>
            <dd className="mt-1 font-medium text-[#14B8A6]">{problem.status}</dd>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Solving Date
            </dt>
            <dd className="mt-1 font-mono text-slate-200">
              {problem.solvingDate || 'Not solved yet'}
            </dd>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Created / Updated
            </dt>
            <dd className="mt-1 font-mono text-[11px] text-slate-300">
              {formatTimestamp(problem.createdAt)} ·{' '}
              {formatTimestamp(problem.updatedAt)}
            </dd>
          </div>
        </dl>

        <div className="mt-4 rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5 text-xs">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Problem URL
          </p>
          <a
            href={problem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-flex items-center gap-1.5 break-all text-[#60A5FA] hover:text-[#93C5FD]"
          >
            <span>{problem.url}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>

        <div className="mt-4 rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5 text-xs">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Notes &amp; Takeaways
          </p>
          <p className="mt-1.5 leading-relaxed text-slate-300">
            {problem.notes || 'No notes recorded for this problem yet.'}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <button
            type="button"
            onClick={() => onDelete(problem)}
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
              onClick={() => onEdit(problem)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Problem</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
