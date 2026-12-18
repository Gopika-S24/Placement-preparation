import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { INTERVIEW_TYPES } from '../../data/interviewPreviewData'
import {
  getTodayYmd,
  validateInterviewFormInput,
} from '../../services/interviewService'

function buildInitialState(interview, todayYmd) {
  if (!interview) {
    return {
      companyName: '',
      type: 'Technical',
      interviewDate: todayYmd,
      technicalScore: '7.5',
      problemSolvingScore: '7.5',
      communicationScore: '8.0',
      hrScore: '8.0',
      feedback: '',
      improvementNotes: '',
    }
  }
  return {
    companyName: interview.companyName || '',
    type: interview.type || 'Technical',
    interviewDate: interview.interviewDate || todayYmd,
    technicalScore:
      interview.technicalScore != null ? String(interview.technicalScore) : '',
    problemSolvingScore:
      interview.problemSolvingScore != null
        ? String(interview.problemSolvingScore)
        : '',
    communicationScore:
      interview.communicationScore != null
        ? String(interview.communicationScore)
        : '',
    hrScore: interview.hrScore != null ? String(interview.hrScore) : '',
    feedback: interview.feedback || '',
    improvementNotes: interview.improvementNotes || '',
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function InterviewFormModal({
  mode,
  interview,
  isSubmitting = false,
  apiError = '',
  onSave,
  onClose,
}) {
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
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateInterviewFormInput(form)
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
              {isEdit ? 'Edit Interview Record' : 'New Mock Interview'}
            </p>
            <h2
              id="interview-form-modal-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {isEdit ? 'Edit Mock Interview' : 'Log Mock Interview'}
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
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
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
                placeholder="e.g. Atlassian, Stripe"
                aria-invalid={Boolean(errors.companyName)}
                className={inputClass(Boolean(errors.companyName))}
              />
              {errors.companyName && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.companyName}
                </p>
              )}
            </div>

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
              {errors.type && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.type}
                </p>
              )}
            </div>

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
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium text-slate-300">
                Evaluation Scores (0–10 scale){' '}
                <span className="text-rose-400">*</span>
              </p>
              <span className="font-mono text-[10px] text-[#14B8A6]">
                Overall score computed by backend
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="int-tech-score"
                  className="mb-1 block font-mono text-[11px] text-slate-400"
                >
                  Technical
                </label>
                <input
                  id="int-tech-score"
                  type="number"
                  min="0"
                  max="10"
                  step="0.5"
                  value={form.technicalScore}
                  onChange={(e) => updateField('technicalScore', e.target.value)}
                  className={inputClass(Boolean(errors.technicalScore))}
                />
                {errors.technicalScore && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.technicalScore}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="int-ps-score"
                  className="mb-1 block font-mono text-[11px] text-slate-400"
                >
                  Problem Solving
                </label>
                <input
                  id="int-ps-score"
                  type="number"
                  min="0"
                  max="10"
                  step="0.5"
                  value={form.problemSolvingScore}
                  onChange={(e) =>
                    updateField('problemSolvingScore', e.target.value)
                  }
                  className={inputClass(Boolean(errors.problemSolvingScore))}
                />
                {errors.problemSolvingScore && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.problemSolvingScore}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="int-comm-score"
                  className="mb-1 block font-mono text-[11px] text-slate-400"
                >
                  Communication
                </label>
                <input
                  id="int-comm-score"
                  type="number"
                  min="0"
                  max="10"
                  step="0.5"
                  value={form.communicationScore}
                  onChange={(e) =>
                    updateField('communicationScore', e.target.value)
                  }
                  className={inputClass(Boolean(errors.communicationScore))}
                />
                {errors.communicationScore && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.communicationScore}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="int-hr-score"
                  className="mb-1 block font-mono text-[11px] text-slate-400"
                >
                  HR / Fit
                </label>
                <input
                  id="int-hr-score"
                  type="number"
                  min="0"
                  max="10"
                  step="0.5"
                  value={form.hrScore}
                  onChange={(e) => updateField('hrScore', e.target.value)}
                  className={inputClass(Boolean(errors.hrScore))}
                />
                {errors.hrScore && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.hrScore}
                  </p>
                )}
              </div>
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
              Improvement Notes{' '}
              <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="int-improvements"
              rows={2}
              value={form.improvementNotes}
              onChange={(e) => updateField('improvementNotes', e.target.value)}
              placeholder="Follow-up topics, pacing gaps, or edge cases to sharpen..."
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
                    : 'Save Interview'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
