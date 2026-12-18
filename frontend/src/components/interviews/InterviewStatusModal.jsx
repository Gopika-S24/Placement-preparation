import { useEffect, useState } from 'react'
import { CheckCircle2, RefreshCw, X } from 'lucide-react'
import { INTERVIEW_STATUSES } from '../../data/interviewPreviewData'

export function InterviewStatusModal({ interview, onSaveStatus, onClose }) {
  const [status, setStatus] = useState(() => interview?.status || 'Scheduled')
  const [score, setScore] = useState(() =>
    interview?.score !== null && interview?.score !== undefined
      ? String(interview.score)
      : '',
  )
  const [feedback, setFeedback] = useState(() => interview?.feedback || '')
  const [areasForImprovement, setAreasForImprovement] = useState(
    () => interview?.areasForImprovement || '',
  )
  const [scoreError, setScoreError] = useState('')

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!interview) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = score.trim()
    if (status === 'Completed') {
      if (!trimmed) {
        setScoreError('Score (0–100) is required when marking Completed.')
        return
      }
      const num = Number(trimmed)
      if (!Number.isFinite(num) || num < 0 || num > 100) {
        setScoreError('Score must be between 0 and 100.')
        return
      }
    } else if (trimmed) {
      const num = Number(trimmed)
      if (!Number.isFinite(num) || num < 0 || num > 100) {
        setScoreError('Score must be between 0 and 100.')
        return
      }
    }

    onSaveStatus(interview.id, {
      status,
      score: trimmed ? Number(trimmed) : null,
      feedback,
      areasForImprovement,
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="int-status-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              <RefreshCw className="h-3 w-3" />
              Update Interview Status
            </p>
            <h2
              id="int-status-modal-title"
              className="mt-1 truncate text-base font-semibold text-white"
            >
              {interview.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {interview.companyName} · {interview.interviewDate}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close status modal"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-300">
              Interview Status
            </span>
            <div className="grid grid-cols-3 gap-2">
              {INTERVIEW_STATUSES.map((opt) => {
                const active = status === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setStatus(opt)
                      setScoreError('')
                    }}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white'
                        : 'border-white/[0.1] bg-[#080C15] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {status === 'Completed' && (
            <>
              <div>
                <label
                  htmlFor="int-status-score"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Score (0–100) <span className="text-rose-400">*</span>
                </label>
                <input
                  id="int-status-score"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={score}
                  onChange={(e) => {
                    setScore(e.target.value)
                    setScoreError('')
                  }}
                  placeholder="Enter score between 0 and 100"
                  aria-invalid={Boolean(scoreError)}
                  className={`w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white focus:outline-none ${
                    scoreError
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : 'border-white/[0.12] focus:border-[#3B82F6]'
                  }`}
                />
                {scoreError && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {scoreError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="int-status-feedback"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Feedback <span className="text-slate-500">(Optional)</span>
                </label>
                <textarea
                  id="int-status-feedback"
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="int-status-improve"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Areas for Improvement{' '}
                  <span className="text-slate-500">(Optional)</span>
                </label>
                <textarea
                  id="int-status-improve"
                  rows={2}
                  value={areasForImprovement}
                  onChange={(e) => setAreasForImprovement(e.target.value)}
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </>
          )}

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
              <span>Update Status</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
