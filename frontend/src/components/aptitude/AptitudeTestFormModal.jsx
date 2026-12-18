import { useEffect, useState } from 'react'
import { AlertCircle, Calculator, CheckCircle2, X } from 'lucide-react'
import { APTITUDE_CATEGORIES } from '../../data/aptitudePreviewData'
import {
  calculateTestAccuracy,
  validateAptitudeTestInput,
} from '../../services/aptitudeLocalService'

function buildInitialState(test, defaultDate) {
  if (!test) {
    return {
      title: '',
      category: 'Quantitative Aptitude',
      totalQuestions: '25',
      correctQuestions: '0',
      incorrectQuestions: '0',
      unattemptedQuestions: '25',
      totalMarks: '25',
      obtainedMarks: '0',
      timeTaken: '30',
      testDate: defaultDate,
      notes: '',
    }
  }
  return {
    title: test.title || '',
    category: test.category || 'Quantitative Aptitude',
    totalQuestions: String(test.totalQuestions ?? ''),
    correctQuestions: String(test.correctQuestions ?? ''),
    incorrectQuestions: String(test.incorrectQuestions ?? ''),
    unattemptedQuestions: String(test.unattemptedQuestions ?? ''),
    totalMarks: String(test.totalMarks ?? ''),
    obtainedMarks: String(test.obtainedMarks ?? ''),
    timeTaken: String(test.timeTaken ?? ''),
    testDate: test.testDate || defaultDate,
    notes: test.notes || '',
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function AptitudeTestFormModal({ mode, test, onSave, onClose }) {
  const [todayYmd] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`
  })

  const [form, setForm] = useState(() => buildInitialState(test, todayYmd))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isEdit = mode === 'edit' && Boolean(test)

  const liveAccuracy = calculateTestAccuracy(
    form.correctQuestions,
    form.incorrectQuestions,
  )
  const attemptedCount =
    (Number.parseInt(form.correctQuestions, 10) || 0) +
    (Number.parseInt(form.incorrectQuestions, 10) || 0)
  const questionSum =
    attemptedCount + (Number.parseInt(form.unattemptedQuestions, 10) || 0)

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      if (
        field === 'totalQuestions' ||
        field === 'correctQuestions' ||
        field === 'incorrectQuestions' ||
        field === 'unattemptedQuestions'
      ) {
        delete next.questionSum
      }
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateAptitudeTestInput(form)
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
      aria-labelledby="aptitude-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
              {isEdit ? 'Edit Local Test Record' : 'New Aptitude Test'}
            </p>
            <h2
              id="aptitude-form-modal-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {isEdit ? 'Edit Aptitude Test' : 'Add Aptitude Test'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close aptitude form"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <label
                htmlFor="apt-title"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Test Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="apt-title"
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Quantitative Speed Test #4"
                aria-invalid={Boolean(errors.title)}
                className={inputClass(Boolean(errors.title))}
              />
              {errors.title && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="apt-category"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                id="apt-category"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                aria-invalid={Boolean(errors.category)}
                className={inputClass(Boolean(errors.category))}
              >
                {APTITUDE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.category}
                </p>
              )}
            </div>
          </div>

          {/* Question Counts Grid */}
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Question Breakdown
              </span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                Sum: {questionSum} / {form.totalQuestions || 0}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label
                  htmlFor="apt-total-q"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Total Questions <span className="text-rose-400">*</span>
                </label>
                <input
                  id="apt-total-q"
                  type="number"
                  min="1"
                  step="1"
                  value={form.totalQuestions}
                  onChange={(e) => updateField('totalQuestions', e.target.value)}
                  aria-invalid={Boolean(errors.totalQuestions)}
                  className={inputClass(Boolean(errors.totalQuestions))}
                />
                {errors.totalQuestions && (
                  <p role="alert" className="mt-1 text-[11px] text-rose-400">
                    {errors.totalQuestions}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="apt-correct-q"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Correct <span className="text-rose-400">*</span>
                </label>
                <input
                  id="apt-correct-q"
                  type="number"
                  min="0"
                  step="1"
                  value={form.correctQuestions}
                  onChange={(e) =>
                    updateField('correctQuestions', e.target.value)
                  }
                  aria-invalid={Boolean(errors.correctQuestions)}
                  className={inputClass(Boolean(errors.correctQuestions))}
                />
                {errors.correctQuestions && (
                  <p role="alert" className="mt-1 text-[11px] text-rose-400">
                    {errors.correctQuestions}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="apt-incorrect-q"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Incorrect <span className="text-rose-400">*</span>
                </label>
                <input
                  id="apt-incorrect-q"
                  type="number"
                  min="0"
                  step="1"
                  value={form.incorrectQuestions}
                  onChange={(e) =>
                    updateField('incorrectQuestions', e.target.value)
                  }
                  aria-invalid={Boolean(errors.incorrectQuestions)}
                  className={inputClass(Boolean(errors.incorrectQuestions))}
                />
                {errors.incorrectQuestions && (
                  <p role="alert" className="mt-1 text-[11px] text-rose-400">
                    {errors.incorrectQuestions}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="apt-unattempted-q"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  Unattempted <span className="text-rose-400">*</span>
                </label>
                <input
                  id="apt-unattempted-q"
                  type="number"
                  min="0"
                  step="1"
                  value={form.unattemptedQuestions}
                  onChange={(e) =>
                    updateField('unattemptedQuestions', e.target.value)
                  }
                  aria-invalid={Boolean(errors.unattemptedQuestions)}
                  className={inputClass(Boolean(errors.unattemptedQuestions))}
                />
                {errors.unattemptedQuestions && (
                  <p role="alert" className="mt-1 text-[11px] text-rose-400">
                    {errors.unattemptedQuestions}
                  </p>
                )}
              </div>
            </div>

            {errors.questionSum && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                <span>{errors.questionSum}</span>
              </div>
            )}

            {/* Read-only Auto-Calculated Individual Test Accuracy */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#2563EB]/25 bg-[#0B1222] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Calculator className="h-4 w-4 text-[#60A5FA]" />
                <span>
                  Individual Test Accuracy{' '}
                  <span className="font-mono text-[10px] text-slate-500">
                    (auto-calculated, read-only)
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                <span className="text-slate-400">
                  {attemptedCount > 0
                    ? `${form.correctQuestions || 0} / ${attemptedCount} attempted`
                    : '0 attempted'}
                </span>
                <span
                  data-testid="aptitude-live-accuracy"
                  className="rounded border border-[#14B8A6]/30 bg-[#14B8A6]/15 px-2 py-0.5 font-semibold text-[#14B8A6]"
                >
                  {liveAccuracy}%
                </span>
              </div>
            </div>
          </div>

          {/* Marks, Time & Date */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="apt-total-marks"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Total Marks <span className="text-rose-400">*</span>
              </label>
              <input
                id="apt-total-marks"
                type="number"
                step="0.25"
                min="0.25"
                value={form.totalMarks}
                onChange={(e) => updateField('totalMarks', e.target.value)}
                aria-invalid={Boolean(errors.totalMarks)}
                className={inputClass(Boolean(errors.totalMarks))}
              />
              {errors.totalMarks && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.totalMarks}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="apt-obtained-marks"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Obtained Marks <span className="text-rose-400">*</span>
              </label>
              <input
                id="apt-obtained-marks"
                type="number"
                step="0.25"
                min="0"
                value={form.obtainedMarks}
                onChange={(e) => updateField('obtainedMarks', e.target.value)}
                aria-invalid={Boolean(errors.obtainedMarks)}
                className={inputClass(Boolean(errors.obtainedMarks))}
              />
              {errors.obtainedMarks && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.obtainedMarks}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="apt-time-taken"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Time Taken (mins) <span className="text-rose-400">*</span>
              </label>
              <input
                id="apt-time-taken"
                type="number"
                step="1"
                min="1"
                value={form.timeTaken}
                onChange={(e) => updateField('timeTaken', e.target.value)}
                aria-invalid={Boolean(errors.timeTaken)}
                className={inputClass(Boolean(errors.timeTaken))}
              />
              {errors.timeTaken && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.timeTaken}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="apt-test-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Test Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="apt-test-date"
                type="date"
                max={todayYmd}
                value={form.testDate}
                onChange={(e) => updateField('testDate', e.target.value)}
                aria-invalid={Boolean(errors.testDate)}
                className={inputClass(Boolean(errors.testDate))}
              />
              {errors.testDate && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.testDate}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="apt-notes"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Notes <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="apt-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Weak question patterns, pacing notes, or formulas to revise..."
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
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#3B82F6] cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isEdit ? 'Save Changes' : 'Save Aptitude Test'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
