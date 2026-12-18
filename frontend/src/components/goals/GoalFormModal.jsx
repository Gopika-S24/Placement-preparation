import { useEffect, useState } from 'react'
import { AlertCircle, Calculator, CheckCircle2, X } from 'lucide-react'
import { GOAL_TYPES } from '../../data/goalPreviewData'
import {
  calculateCompletionPercentage,
  calculateGoalStatus,
  getTodayYmd,
  validateGoalFormInput,
} from '../../services/goalService'

function buildInitialState(goal, todayYmd) {
  if (!goal) {
    return {
      title: '',
      description: '',
      type: 'Weekly',
      targetValue: '10',
      currentProgress: '0',
      startDate: todayYmd,
      deadline: todayYmd,
    }
  }
  return {
    title: goal.title || '',
    description: goal.description || '',
    type: goal.type || 'Weekly',
    targetValue: String(goal.targetValue ?? ''),
    currentProgress: String(goal.currentProgress ?? 0),
    startDate: goal.startDate || todayYmd,
    deadline: goal.deadline || todayYmd,
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function GoalFormModal({
  mode,
  goal,
  isSubmitting = false,
  apiError = '',
  onSave,
  onClose,
}) {
  const [todayYmd] = useState(() => getTodayYmd())
  const [form, setForm] = useState(() => buildInitialState(goal, todayYmd))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isEdit = mode === 'edit' && Boolean(goal)

  const liveCompletion = calculateCompletionPercentage(
    form.currentProgress,
    form.targetValue,
  )
  const derivedStatus = calculateGoalStatus(
    form.currentProgress,
    form.targetValue,
    form.deadline,
    todayYmd,
  )

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      if (field === 'startDate') delete next.deadline
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateGoalFormInput(form, isEdit)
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
      aria-labelledby="goal-form-modal-title"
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
              {isEdit ? 'Edit Goal Record' : 'Create Preparation Goal'}
            </p>
            <h2
              id="goal-form-modal-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {isEdit ? 'Edit Goal Details' : 'Create New Goal'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close goal form"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {apiError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="goal-title"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Goal Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="goal-title"
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Solve 25 Dynamic Programming Problems"
              aria-invalid={Boolean(errors.title)}
              className={inputClass(Boolean(errors.title))}
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="goal-description"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Description <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="goal-description"
              rows={2}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Focus areas, resources, or completion criteria..."
              className={inputClass(false)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="goal-type"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Goal Cadence <span className="text-rose-400">*</span>
              </label>
              <select
                id="goal-type"
                value={form.type}
                onChange={(e) => updateField('type', e.target.value)}
                aria-invalid={Boolean(errors.type)}
                className={inputClass(Boolean(errors.type))}
              >
                {GOAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="goal-target-value"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Target Value <span className="text-rose-400">*</span>
              </label>
              <input
                id="goal-target-value"
                type="number"
                step="1"
                min="1"
                value={form.targetValue}
                onChange={(e) => updateField('targetValue', e.target.value)}
                aria-invalid={Boolean(errors.targetValue)}
                className={inputClass(Boolean(errors.targetValue))}
              />
              {errors.targetValue && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.targetValue}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="goal-current-progress"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Initial Progress
              </label>
              <input
                id="goal-current-progress"
                type="number"
                step="1"
                min="0"
                disabled={isEdit}
                value={form.currentProgress}
                onChange={(e) => updateField('currentProgress', e.target.value)}
                aria-invalid={Boolean(errors.currentProgress)}
                className={inputClass(Boolean(errors.currentProgress))}
              />
              {isEdit && (
                <p className="mt-1 font-mono text-[10px] text-slate-500">
                  Use Log Progress to update count
                </p>
              )}
              {errors.currentProgress && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.currentProgress}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="goal-start-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Start Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="goal-start-date"
                type="date"
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                aria-invalid={Boolean(errors.startDate)}
                className={inputClass(Boolean(errors.startDate))}
              />
              {errors.startDate && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.startDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="goal-deadline"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Deadline <span className="text-rose-400">*</span>
              </label>
              <input
                id="goal-deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => updateField('deadline', e.target.value)}
                aria-invalid={Boolean(errors.deadline)}
                className={inputClass(Boolean(errors.deadline))}
              />
              {errors.deadline && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.deadline}
                </p>
              )}
            </div>
          </div>

          {/* Live Calculated Preview */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2563EB]/25 bg-[#080C15] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Calculator className="h-4 w-4 text-[#60A5FA]" />
              <span>Completion &amp; Status Preview:</span>
            </div>
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/15 px-2 py-0.5 text-[#14B8A6]">
                {liveCompletion}%
              </span>
              <span className="rounded border border-white/[0.1] bg-[#0B101C] px-2 py-0.5 text-slate-200">
                {derivedStatus}
              </span>
            </div>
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
                    : 'Create Goal'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
