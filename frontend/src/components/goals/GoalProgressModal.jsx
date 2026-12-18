import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, TrendingUp, X } from 'lucide-react'
import {
  calculateCompletionPercentage,
  calculateGoalStatus,
} from '../../services/goalService'

export function GoalProgressModal({
  goal,
  isSubmitting = false,
  apiError = '',
  onSaveProgress,
  onClose,
}) {
  const [incrementInput, setIncrementInput] = useState('1')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!goal) return null

  const numericIncrement = Number.parseInt(incrementInput, 10)
  const isValidIncrement =
    incrementInput.trim() !== '' &&
    /^-?\d+$/.test(incrementInput.trim()) &&
    numericIncrement !== 0 &&
    goal.currentProgress + numericIncrement >= 0

  const previewProgress = isValidIncrement
    ? goal.currentProgress + numericIncrement
    : goal.currentProgress

  const remaining = Math.max(0, goal.targetValue - previewProgress)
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
    if (!/^-?\d+$/.test(incrementInput.trim()) || numericIncrement === 0) {
      setError('Enter a non-zero integer increment (e.g. 1, 2, or -1).')
      return
    }
    if (goal.currentProgress + numericIncrement < 0) {
      setError('Total progress cannot drop below 0.')
      return
    }
    onSaveProgress(goal.id, numericIncrement, notes)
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
              Log Progress History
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

        {apiError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{apiError}</span>
          </div>
        )}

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
                Progress Increment <span className="text-rose-400">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 5].map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => {
                      setIncrementInput(String(step))
                      setError('')
                    }}
                    className="rounded border border-white/[0.1] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                  >
                    +{step}
                  </button>
                ))}
                {goal.targetValue > goal.currentProgress && (
                  <button
                    type="button"
                    onClick={() => {
                      setIncrementInput(
                        String(goal.targetValue - goal.currentProgress),
                      )
                      setError('')
                    }}
                    className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2 py-0.5 font-mono text-[10px] text-[#14B8A6] hover:bg-[#14B8A6]/20 cursor-pointer"
                  >
                    Complete
                  </button>
                )}
              </div>
            </div>

            <input
              id="goal-progress-input"
              type="number"
              step="1"
              value={incrementInput}
              onChange={(e) => {
                setIncrementInput(e.target.value)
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

          <div>
            <label
              htmlFor="goal-progress-notes"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Notes <span className="text-slate-500">(Optional)</span>
            </label>
            <input
              id="goal-progress-notes"
              type="text"
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Solved 3 graph BFS/DFS problems"
              className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300">
                <TrendingUp className="h-3.5 w-3.5 text-[#14B8A6]" />
                <span>New Total: {previewProgress} / {goal.targetValue}</span>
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
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isSubmitting ? 'Logging...' : 'Save Progress'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
