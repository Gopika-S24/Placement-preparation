import { useEffect, useState } from 'react'
import { AlertCircle, Calendar, Target, X } from 'lucide-react'
import { DSA_TOPICS } from '../../data/dsaSeedData'
import {
  getWeekBounds,
  toIsoDateString,
  validateWeeklyTargetInput,
} from '../../services/dsaService'

function buildInitialState(target, defaultWeek) {
  if (target) {
    return {
      topic: target.topic || 'Arrays',
      targetCount: String(target.target_count ?? 10),
      weekStartDate: target.week_start_date || defaultWeek.weekStartDate,
      weekEndDate: target.week_end_date || defaultWeek.weekEndDate,
    }
  }
  const fallbackWeek = defaultWeek?.weekStartDate
    ? defaultWeek
    : getWeekBounds(new Date())
  return {
    topic: 'Arrays',
    targetCount: '10',
    weekStartDate: fallbackWeek.weekStartDate,
    weekEndDate: fallbackWeek.weekEndDate,
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function DsaWeeklyTargetModal({
  mode = 'add',
  target = null,
  defaultWeek,
  isSubmitting = false,
  apiError = '',
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => buildInitialState(target, defaultWeek))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isEdit = mode === 'edit' && Boolean(target)
  const topicOptions = DSA_TOPICS.includes(form.topic)
    ? DSA_TOPICS
    : [form.topic, ...DSA_TOPICS]

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'weekStartDate' && value && !isEdit) {
        const startDt = new Date(`${value}T12:00:00`)
        if (!Number.isNaN(startDt.getTime())) {
          const endDt = new Date(startDt)
          endDt.setDate(startDt.getDate() + 6)
          next.weekEndDate = toIsoDateString(endDt)
        }
      }
      return next
    })
    setErrors((prev) => {
      if (!prev[field]) return prev
      const copy = { ...prev }
      delete copy[field]
      if (field === 'weekStartDate' && copy.weekEndDate) {
        delete copy.weekEndDate
      }
      return copy
    })
  }

  const handleUseCurrentWeek = () => {
    const bounds = getWeekBounds(new Date())
    setForm((prev) => ({
      ...prev,
      weekStartDate: bounds.weekStartDate,
      weekEndDate: bounds.weekEndDate,
    }))
    setErrors((prev) => {
      const copy = { ...prev }
      delete copy.weekStartDate
      delete copy.weekEndDate
      return copy
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateWeeklyTargetInput(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSave(form)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-target-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#0B101C] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#60A5FA]">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                {isEdit ? 'Edit Weekly Target' : 'New Weekly Target'}
              </p>
              <h2
                id="weekly-target-modal-title"
                className="text-lg font-semibold text-white"
              >
                {isEdit ? 'Update Topic Target' : 'Add Weekly Topic Target'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-slate-400 hover:border-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {apiError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{apiError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="wt-topic"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Topic <span className="text-rose-400">*</span>
            </label>
            <select
              id="wt-topic"
              value={form.topic}
              onChange={(e) => updateField('topic', e.target.value)}
              className={inputClass(Boolean(errors.topic))}
            >
              {topicOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {errors.topic && (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.topic}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="wt-count"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Target Number of Problems <span className="text-rose-400">*</span>
            </label>
            <input
              id="wt-count"
              type="number"
              min={1}
              max={1000}
              step={1}
              value={form.targetCount}
              onChange={(e) => updateField('targetCount', e.target.value)}
              placeholder="e.g. 10"
              className={inputClass(Boolean(errors.targetCount))}
            />
            {errors.targetCount && (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.targetCount}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" />
              Target Week Window
            </span>
            <button
              type="button"
              onClick={handleUseCurrentWeek}
              className="rounded border border-white/[0.12] bg-[#080C15] px-2.5 py-1 font-mono text-[11px] text-[#60A5FA] hover:border-[#3B82F6]/40 hover:text-white cursor-pointer"
            >
              Set Current Week
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wt-start-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Week Start Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="wt-start-date"
                type="date"
                value={form.weekStartDate}
                onChange={(e) => updateField('weekStartDate', e.target.value)}
                className={inputClass(Boolean(errors.weekStartDate))}
              />
              {errors.weekStartDate && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.weekStartDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="wt-end-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Week End Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="wt-end-date"
                type="date"
                value={form.weekEndDate}
                onChange={(e) => updateField('weekEndDate', e.target.value)}
                className={inputClass(Boolean(errors.weekEndDate))}
              />
              {errors.weekEndDate && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.weekEndDate}
                </p>
              )}
            </div>
          </div>

          <p className="rounded-lg border border-white/[0.07] bg-[#070B13] px-3 py-2 text-[11px] leading-relaxed text-slate-400">
            Progress is calculated automatically from problems marked as{' '}
            <span className="font-medium text-[#14B8A6]">Solved</span> within
            this topic whose solving date falls inside the selected week.
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-white/[0.12] bg-transparent px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting
                ? 'Saving...'
                : isEdit
                  ? 'Save Target'
                  : 'Create Weekly Target'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
