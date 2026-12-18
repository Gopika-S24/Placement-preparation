import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import {
  DSA_DIFFICULTIES,
  DSA_PLATFORMS,
  DSA_STATUSES,
  DSA_TOPICS,
} from '../../data/dsaSeedData'
import { validateDsaFormInput } from '../../services/dsaService'

function buildInitialState(problem) {
  if (!problem) {
    return {
      title: '',
      platform: 'LeetCode',
      difficulty: 'Medium',
      topic: 'Arrays',
      url: '',
      status: 'Solved',
      solvingDate: new Date().toISOString().slice(0, 10),
      notes: '',
    }
  }
  return {
    title: problem.title || '',
    platform: problem.platform || 'LeetCode',
    difficulty: problem.difficulty || 'Medium',
    topic: problem.topic || 'Arrays',
    url: problem.url || '',
    status: problem.status || 'Solved',
    solvingDate: problem.solvingDate || '',
    notes: problem.notes || '',
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function DsaProblemFormModal({
  mode,
  problem,
  isSubmitting = false,
  apiError = '',
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => buildInitialState(problem))
  const [errors, setErrors] = useState({})
  const [maxDate] = useState(() => new Date().toISOString().slice(0, 10))

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isEdit = mode === 'edit' && Boolean(problem)

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      // Auto-populate today's date when switching to Solved if empty
      if (field === 'status' && value === 'Solved' && !prev.solvingDate) {
        next.solvingDate = new Date().toISOString().slice(0, 10)
      }
      return next
    })
    setErrors((prev) => {
      if (!prev[field] && !prev.duplicate) return prev
      const next = { ...prev }
      delete next[field]
      delete next.duplicate
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateDsaFormInput(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSave(form)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dsa-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
              {isEdit ? 'Edit DSA Record' : 'New DSA Problem'}
            </p>
            <h2
              id="dsa-form-modal-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {isEdit ? 'Update DSA Problem' : 'Add DSA Problem'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close problem form"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {(errors.duplicate || apiError) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{apiError || errors.duplicate}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="dsa-title"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Problem Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="dsa-title"
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Maximum Subarray"
              aria-invalid={Boolean(errors.title)}
              className={inputClass(Boolean(errors.title))}
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="dsa-platform"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Platform <span className="text-rose-400">*</span>
              </label>
              <select
                id="dsa-platform"
                value={form.platform}
                onChange={(e) => updateField('platform', e.target.value)}
                className={inputClass(Boolean(errors.platform))}
              >
                {DSA_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dsa-difficulty"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Difficulty <span className="text-rose-400">*</span>
              </label>
              <select
                id="dsa-difficulty"
                value={form.difficulty}
                onChange={(e) => updateField('difficulty', e.target.value)}
                className={inputClass(Boolean(errors.difficulty))}
              >
                {DSA_DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dsa-topic"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Topic <span className="text-rose-400">*</span>
              </label>
              <select
                id="dsa-topic"
                value={form.topic}
                onChange={(e) => updateField('topic', e.target.value)}
                className={inputClass(Boolean(errors.topic))}
              >
                {DSA_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="dsa-url"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Problem URL <span className="text-slate-500">(Optional)</span>
            </label>
            <input
              id="dsa-url"
              type="url"
              value={form.url}
              onChange={(e) => updateField('url', e.target.value)}
              placeholder="https://leetcode.com/problems/maximum-subarray/"
              aria-invalid={Boolean(errors.url)}
              className={inputClass(Boolean(errors.url))}
            />
            {errors.url && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.url}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="dsa-status"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Solving Status <span className="text-rose-400">*</span>
              </label>
              <select
                id="dsa-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className={inputClass(Boolean(errors.status))}
              >
                {DSA_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dsa-solving-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Solving Date{' '}
                {form.status === 'Solved' ? (
                  <span className="text-rose-400">*</span>
                ) : (
                  <span className="text-slate-500">(Optional)</span>
                )}
              </label>
              <input
                id="dsa-solving-date"
                type="date"
                value={form.solvingDate}
                max={maxDate}
                onChange={(e) => updateField('solvingDate', e.target.value)}
                aria-invalid={Boolean(errors.solvingDate)}
                className={inputClass(Boolean(errors.solvingDate))}
              />
              {errors.solvingDate && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.solvingDate}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="dsa-notes"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Notes <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="dsa-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Time/space complexity, approach pattern, or edge cases to recall..."
              className={inputClass(false)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-white/[0.12] bg-[#080C15] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#3B82F6] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : isEdit
                    ? 'Save Changes'
                    : 'Add Problem'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
