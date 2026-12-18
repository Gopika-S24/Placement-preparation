import { useEffect, useState } from 'react'
import { CheckCircle2, TrendingUp, X } from 'lucide-react'
import {
  calculateCompletionPercentage,
  calculateGoalStatus,
  validateProgressUpdate,
} from '../../services/goalLocalService'

export function GoalProgressModal({ goal, onSaveProgress, onClose }) {
  const [progressInput, setProgressInput] = useState(() =>
    goal ? String(goal.currentProgress) : '0',
  )
  const [error, setError] = useState('')

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!goal) return null

  const numericProgress = Number(progressInput)
  const isValidPreview =
    progressInput.trim() !== '' &&
    Number.isFinite(numericProgress) &&
    numericProgress >= 0 &&
    numericProgress <= goal.targetValue

  const previewProgress = isValidPreview ? numericProgress : goal.currentProgress
  const remaining = Math.max(
    0,
    Math.round((goal.targetValue - previewProgress) * 100) / 100,
  )
  const previewPct = calculateCompletionPercentage(
    previewProgress,
    goal.targetValue,
  )
  const previewStatus = calculateGoalStatus(
    previewProgress,
    goal.targetValue,
    goal.deadline,
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateProgressUpdate(
      progressInput,
      goal.targetValue,
    )
    if (validationErrors.currentProgress) {
      setError(validationErrors.currentProgress)
      return
    }
    onSaveProgress(goal.id, Number(progressInput))
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-progress-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Progress Update
            </p>
            <h2
              id="goal-progress-modal-title"
              className="mt-1 truncate text-lg font-semibold text-white"
            >
              {goal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close progress update dialog"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
            <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">
                Recorded
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-200 tabular-nums">
                {goal.currentProgress}
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">
                Target
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                {goal.targetValue}
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">
                Remaining
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#60A5FA] tabular-nums">
                {remaining}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="goal-progress-input"
                className="text-xs font-medium text-slate-300"
              >
                New Current Progress <span className="text-rose-400">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const base = Number.isFinite(numericProgress)
                      ? numericProgress
                      : goal.currentProgress
                    const nextVal = Math.min(goal.targetValue, Math.max(0, base + 1))
                    setProgressInput(String(nextVal))
                    setError('')
                  }}
                  className="rounded border border-white/[0.1] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProgressInput(String(goal.targetValue))
                    setError('')
                  }}
                  className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2 py-0.5 font-mono text-[10px] text-[#14B8A6] hover:bg-[#14B8A6]/20 cursor-pointer"
                >
                  Mark Complete
                </button>
              </div>
            </div>

            <input
              id="goal-progress-input"
              type="number"
              step="any"
              min="0"
              max={goal.targetValue}
              value={progressInput}
              onChange={(e) => {
                setProgressInput(e.target.value)
                setError('')
              }}
              aria-invalid={Boolean(error)}
              className={`w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white focus:outline-none ${
                error
                  ? 'border-rose-500/70 focus:border-rose-400'
                  : 'border-white/[0.12] focus:border-[#3B82F6]'
              }`}
            />
            {error && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {error}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300">
                <TrendingUp className="h-3.5 w-3.5 text-[#14B8A6]" />
                <span>Updated Completion</span>
              </span>
              <span className="font-mono font-semibold text-[#14B8A6] tabular-nums">
                {previewPct}% · {previewStatus}
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-300"
                style={{ width: `${previewPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-white/[0.12] bg-[#080C15] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Save Progress</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
