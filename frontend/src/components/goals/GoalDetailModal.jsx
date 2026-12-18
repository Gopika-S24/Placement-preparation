import { useEffect } from 'react'
import { Pencil, Trash2, TrendingUp, X } from 'lucide-react'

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

export function GoalDetailModal({
  goal,
  onClose,
  onEdit,
  onUpdateProgress,
  onDelete,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!goal) return null

  const remaining = Math.max(
    0,
    Math.round((goal.targetValue - goal.currentProgress) * 100) / 100,
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                {goal.type}
              </span>
              <span className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#14B8A6]">
                {goal.status}
              </span>
              {goal.isOverdue && (
                <span className="rounded border border-rose-500/35 bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] text-rose-300">
                  Overdue
                </span>
              )}
            </div>
            <h2
              id="goal-detail-modal-title"
              className="mt-2.5 text-lg font-semibold text-white"
            >
              {goal.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close goal details"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs">
          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Description
            </p>
            <p className="mt-1.5 leading-relaxed text-slate-200">
              {goal.description || 'No description provided.'}
            </p>
          </div>

          <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Progress ({goal.currentProgress} / {goal.targetValue})
              </span>
              <span className="font-mono font-semibold text-[#14B8A6] tabular-nums">
                {goal.completionPercentage}%
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                style={{ width: `${goal.completionPercentage}%` }}
              />
            </div>
            <p className="mt-2 font-mono text-[11px] text-slate-400 tabular-nums">
              Remaining progress: {remaining}
            </p>
          </div>

          {Array.isArray(goal.progressHistory) && goal.progressHistory.length > 0 && (
            <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Recent Progress History
              </p>
              <ul className="mt-2 max-h-36 space-y-1.5 overflow-y-auto pr-1">
                {goal.progressHistory.map((entry) => (
                  <li
                    key={entry.progress_id}
                    className="flex items-center justify-between gap-2 rounded border border-white/[0.05] bg-[#0B101C] px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="truncate text-slate-300">
                      {entry.notes || 'Progress update'}
                    </span>
                    <span className="shrink-0 font-mono text-[#14B8A6] tabular-nums">
                      {entry.progress_increment > 0
                        ? `+${entry.progress_increment}`
                        : entry.progress_increment}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Start Date
              </dt>
              <dd className="mt-1 font-mono text-slate-200 tabular-nums">
                {goal.startDate}
              </dd>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Deadline
              </dt>
              <dd className="mt-1 font-mono text-slate-200 tabular-nums">
                {goal.deadline}
              </dd>
            </div>
            <div className="col-span-2 rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Created / Last Updated
              </dt>
              <dd className="mt-1 font-mono text-[11px] text-slate-300">
                Created {formatTimestamp(goal.createdAt)} · Updated{' '}
                {formatTimestamp(goal.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.07] pt-4">
          <button
            type="button"
            onClick={() => onDelete(goal)}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Goal</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(goal)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Goal</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateProgress(goal)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Update Progress</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
