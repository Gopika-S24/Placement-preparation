import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import {
  SKILL_CATEGORIES,
  SKILL_PROFICIENCY_LEVELS,
} from '../../data/skillsSeedData'
import { validateSkillFormInput } from '../../services/skillService'

function buildInitialState(skill) {
  if (!skill) {
    return {
      name: '',
      category: 'Programming Languages',
      proficiency: 'Intermediate',
    }
  }
  return {
    name: skill.name || '',
    category: skill.category || 'Programming Languages',
    proficiency: skill.proficiency || 'Intermediate',
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function SkillFormModal({
  mode,
  skill,
  isSubmitting = false,
  apiError = '',
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => buildInitialState(skill))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isEdit = mode === 'edit' && Boolean(skill)

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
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
    const validationErrors = validateSkillFormInput(form)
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
      aria-labelledby="skill-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#0B101C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
              {isEdit ? 'Edit Skill Record' : 'New Technical Skill'}
            </p>
            <h2
              id="skill-form-modal-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {isEdit ? 'Edit Technical Skill' : 'Add Technical Skill'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close skill form"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {errors.duplicate && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errors.duplicate}</span>
          </div>
        )}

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
              htmlFor="skill-name"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Skill Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="skill-name"
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g. TypeScript, PostgreSQL, Kubernetes"
              aria-invalid={Boolean(errors.name)}
              className={inputClass(Boolean(errors.name))}
            />
            {errors.name && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="skill-category"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Skill Category <span className="text-rose-400">*</span>
            </label>
            <select
              id="skill-category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={inputClass(Boolean(errors.category))}
            >
              {SKILL_CATEGORIES.map((category) => (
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

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-300">
              Self-Assessed Proficiency Level{' '}
              <span className="text-rose-400">*</span>
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SKILL_PROFICIENCY_LEVELS.map((level) => {
                const selected = form.proficiency === level
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => updateField('proficiency', level)}
                    aria-pressed={selected}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white'
                        : 'border-white/[0.1] bg-[#080C15] text-slate-400 hover:border-white/25 hover:text-slate-200'
                    }`}
                  >
                    {level}
                  </button>
                )
              })}
            </div>
            {errors.proficiency && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.proficiency}
              </p>
            )}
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
                    : 'Add Skill'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
