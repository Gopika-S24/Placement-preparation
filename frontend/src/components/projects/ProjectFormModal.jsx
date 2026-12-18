import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Plus, X } from 'lucide-react'
import {
  PROJECT_STATUSES,
  SUGGESTED_PROJECT_TECH,
} from '../../data/projectsSeedData'
import { validateProjectFormInput } from '../../services/projectService'

function buildInitialState(project) {
  if (!project) {
    return {
      title: '',
      description: '',
      technologies: [],
      githubUrl: '',
      deploymentUrl: '',
      status: 'Planned',
      startDate: new Date().toISOString().slice(0, 10),
      completionDate: '',
    }
  }
  return {
    title: project.title || '',
    description: project.description || '',
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
    githubUrl: project.githubUrl || '',
    deploymentUrl: project.deploymentUrl || '',
    status: project.status || 'Planned',
    startDate: project.startDate || '',
    completionDate: project.completionDate || '',
  }
}

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function ProjectFormModal({
  mode,
  project,
  isSubmitting = false,
  apiError = '',
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => buildInitialState(project))
  const [techInput, setTechInput] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isEdit = mode === 'edit' && Boolean(project)

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field] && !prev.duplicate) return prev
      const next = { ...prev }
      delete next[field]
      delete next.duplicate
      return next
    })
  }

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'status' && value === 'Completed' && !prev.completionDate) {
        next.completionDate = new Date().toISOString().slice(0, 10)
      }
      return next
    })
    clearError(field)
  }

  const addTechTag = (rawTech) => {
    const cleaned = rawTech.trim()
    if (!cleaned) return
    setForm((prev) => {
      const exists = prev.technologies.some(
        (t) => t.toLowerCase() === cleaned.toLowerCase(),
      )
      if (exists) return prev
      return { ...prev, technologies: [...prev.technologies, cleaned] }
    })
    clearError('technologies')
    setTechInput('')
  }

  const removeTechTag = (techToRemove) => {
    setForm((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== techToRemove),
    }))
  }

  const handleTechKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTechTag(techInput.replace(/,$/, ''))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validateProjectFormInput(form)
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
      aria-labelledby="project-form-modal-title"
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
              {isEdit ? 'Edit Project Record' : 'New Portfolio Project'}
            </p>
            <h2
              id="project-form-modal-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {isEdit ? 'Edit Project Details' : 'Add Project'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project form"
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
              htmlFor="project-title"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Project Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="project-title"
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Distributed Task Queue"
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
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="project-description"
                className="block text-xs font-medium text-slate-300"
              >
                Project Description <span className="text-rose-400">*</span>
              </label>
              <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                {form.description.trim().length} / 1200
              </span>
            </div>
            <textarea
              id="project-description"
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe the architecture, problem solved, and measurable engineering outcomes..."
              aria-invalid={Boolean(errors.description)}
              className={inputClass(Boolean(errors.description))}
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.description}
              </p>
            )}
          </div>

          {/* Technologies Chip/Tag Input */}
          <div>
            <label
              htmlFor="project-tech-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Technologies Used <span className="text-rose-400">*</span>
            </label>
            <div className="flex gap-2">
              <input
                id="project-tech-input"
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={handleTechKeyDown}
                placeholder="Type technology and press Enter (e.g. React, Flask)"
                aria-invalid={Boolean(errors.technologies)}
                className={inputClass(Boolean(errors.technologies))}
              />
              <button
                type="button"
                onClick={() => addTechTag(techInput)}
                disabled={!techInput.trim()}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-2 text-xs font-medium text-slate-200 hover:border-[#3B82F6]/60 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
            {errors.technologies && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.technologies}
              </p>
            )}

            {form.technologies.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {form.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#2563EB]/40 bg-[#2563EB]/15 px-2.5 py-1 text-xs font-medium text-[#93C5FD]"
                  >
                    <span>{tech}</span>
                    <button
                      type="button"
                      onClick={() => removeTechTag(tech)}
                      aria-label={`Remove ${tech}`}
                      className="rounded p-0.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SUGGESTED_PROJECT_TECH.map((tech) => {
                const exists = form.technologies.some(
                  (t) => t.toLowerCase() === tech.toLowerCase(),
                )
                return (
                  <button
                    key={tech}
                    type="button"
                    disabled={exists}
                    onClick={() => addTechTag(tech)}
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                      exists
                        ? 'border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6] opacity-75 cursor-default'
                        : 'border-white/[0.08] bg-[#080C15] text-slate-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {exists ? `✓ ${tech}` : `+ ${tech}`}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="project-github-url"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                GitHub Repository URL{' '}
                <span className="text-slate-500">(Optional)</span>
              </label>
              <input
                id="project-github-url"
                type="url"
                value={form.githubUrl}
                onChange={(e) => updateField('githubUrl', e.target.value)}
                placeholder="https://github.com/username/repo"
                aria-invalid={Boolean(errors.githubUrl)}
                className={inputClass(Boolean(errors.githubUrl))}
              />
              {errors.githubUrl && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.githubUrl}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="project-deploy-url"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Deployment / Live URL{' '}
                <span className="text-slate-500">(Optional)</span>
              </label>
              <input
                id="project-deploy-url"
                type="url"
                value={form.deploymentUrl}
                onChange={(e) => updateField('deploymentUrl', e.target.value)}
                placeholder="https://your-project-demo.vercel.app"
                aria-invalid={Boolean(errors.deploymentUrl)}
                className={inputClass(Boolean(errors.deploymentUrl))}
              />
              {errors.deploymentUrl && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.deploymentUrl}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="project-status"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Project Status <span className="text-rose-400">*</span>
              </label>
              <select
                id="project-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className={inputClass(Boolean(errors.status))}
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="project-start-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Start Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="project-start-date"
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
                htmlFor="project-completion-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Completion Date{' '}
                {form.status === 'Completed' ? (
                  <span className="text-rose-400">*</span>
                ) : (
                  <span className="text-slate-500">(Optional)</span>
                )}
              </label>
              <input
                id="project-completion-date"
                type="date"
                value={form.completionDate}
                onChange={(e) => updateField('completionDate', e.target.value)}
                aria-invalid={Boolean(errors.completionDate)}
                className={inputClass(Boolean(errors.completionDate))}
              />
              {errors.completionDate && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.completionDate}
                </p>
              )}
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
                    : 'Add Project'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
