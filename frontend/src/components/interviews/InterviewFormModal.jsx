import { useEffect, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import {
  INTERVIEW_CATEGORIES,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPES,
} from '../../data/interviewPreviewData'
import {
  getTodayYmd,
  validateInterviewInput,
} from '../../services/interviewLocalService'

function buildInitialState(interview, todayYmd) {
  if (!interview) {
    return {
      title: '',
      companyName: '',
      type: 'Technical',
      category: 'DSA',
      interviewDate: todayYmd,
      durationMinutes: '45',
      status: 'Scheduled',
      score: '',
      feedback: '',
      areasForImprovement: '',
      notes: '',
    }
  }
  return {
    title: interview.title || '',
    companyName: interview.companyName || '',
    type: interview.type || 'Technical',
    category: interview.category || 'DSA',
    interviewDate: interview.interviewDate || todayYmd,
    durationMinutes: String(interview.durationMinutes ?? 45),
    status: interview.status || 'Scheduled',
    score:
      interview.score !== null && interview.score !== undefined
        ? String(interview.score)
        : '',
    feedback: interview.feedback || '',
    areasForImprovement: interview.areasForImprovement || '',
    notes: interview.notes || '',
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function InterviewFormModal({ mode, interview, onSave, onClose }) {
  const [todayYmd] = useState(() => getTodayYmd())
  const [form, setForm] = useState(() => buildInitialState(interview, todayYmd))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isEdit = mode === 'edit' && Boolean(interview)

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      if (field === 'status') delete next.score
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateInterviewInput(form)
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
      aria-labelledby="interview-form-modal-title"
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
              {isEdit ? 'Edit Local Interview' : 'New Mock Interview'}
            </p>
            <h2
              id="interview-form-modal-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {isEdit ? 'Edit Mock Interview' : 'Add Mock Interview'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close interview form"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="int-title"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Interview Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="int-title"
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. System Design Mock Round"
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
                htmlFor="int-company"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Company Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="int-company"
                type="text"
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                placeholder="e.g. Atlassian, Stripe, Peer Mock"
                aria-invalid={Boolean(errors.companyName)}
                className={inputClass(Boolean(errors.companyName))}
              />
              {errors.companyName && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.companyName}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="int-type"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Interview Type <span className="text-rose-400">*</span>
              </label>
              <select
                id="int-type"
                value={form.type}
                onChange={(e) => updateField('type', e.target.value)}
                className={inputClass(Boolean(errors.type))}
              >
                {INTERVIEW_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="int-category"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                id="int-category"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className={inputClass(Boolean(errors.category))}
              >
                {INTERVIEW_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="int-status"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Status <span className="text-rose-400">*</span>
              </label>
              <select
                id="int-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className={inputClass(Boolean(errors.status))}
              >
                {INTERVIEW_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="int-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Interview Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="int-date"
                type="date"
                value={form.interviewDate}
                onChange={(e) => updateField('interviewDate', e.target.value)}
                aria-invalid={Boolean(errors.interviewDate)}
                className={inputClass(Boolean(errors.interviewDate))}
              />
              {errors.interviewDate && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.interviewDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="int-duration"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Duration (minutes) <span className="text-rose-400">*</span>
              </label>
              <input
                id="int-duration"
                type="number"
                min="1"
                step="1"
                value={form.durationMinutes}
                onChange={(e) => updateField('durationMinutes', e.target.value)}
                aria-invalid={Boolean(errors.durationMinutes)}
                className={inputClass(Boolean(errors.durationMinutes))}
              />
              {errors.durationMinutes && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.durationMinutes}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="int-score"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Score (0–100){' '}
                {form.status === 'Completed' ? (
                  <span className="text-rose-400">*</span>
                ) : (
                  <span className="text-slate-500">(Optional)</span>
                )}
              </label>
              <input
                id="int-score"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.score}
                onChange={(e) => updateField('score', e.target.value)}
                placeholder={form.status === 'Completed' ? '0–100' : 'After round'}
                aria-invalid={Boolean(errors.score)}
                className={inputClass(Boolean(errors.score))}
              />
              {errors.score && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.score}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="int-feedback"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Feedback <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="int-feedback"
              rows={2}
              value={form.feedback}
              onChange={(e) => updateField('feedback', e.target.value)}
              placeholder="Interviewer strengths noted, communication, or solution clarity..."
              className={inputClass(false)}
            />
          </div>

          <div>
            <label
              htmlFor="int-improvements"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Areas for Improvement{' '}
              <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="int-improvements"
              rows={2}
              value={form.areasForImprovement}
              onChange={(e) =>
                updateField('areasForImprovement', e.target.value)
              }
              placeholder="Follow-up topics, pacing gaps, or edge cases to sharpen..."
              className={inputClass(false)}
            />
          </div>

          <div>
            <label
              htmlFor="int-notes"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Additional Notes{' '}
              <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="int-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Questions asked, links, or preparation checklist..."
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
              <span>{isEdit ? 'Save Changes' : 'Save Interview'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
