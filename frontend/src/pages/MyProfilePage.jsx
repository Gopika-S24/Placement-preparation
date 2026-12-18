import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  FileText,
  GraduationCap,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { useAuth } from '../context/useAuth'
import {
  RESUME_ALLOWED_EXTENSIONS,
  validateResumeFile,
} from '../services/profileService'
import {
  clearLocalProfile,
  loadLocalProfile,
  loadSamplePreviewProfile,
  saveLocalProfile,
} from '../services/profileLocalService'
import {
  computeProfileCompletion,
  DEGREE_OPTIONS,
  formatFileBytes,
  PROFILE_STEPS,
  SUGGESTED_PROFILE_SKILLS,
  TARGET_ROLE_OPTIONS,
  validateAllProfileSections,
} from '../utils/profileValidation'

function inputClass(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

function DisplayValue({ value, placeholder = 'Not provided' }) {
  if (!value) {
    return (
      <span className="font-mono text-xs text-slate-500">{placeholder}</span>
    )
  }
  return <span className="text-sm font-medium text-white">{value}</span>
}

export function MyProfilePage() {
  const { user } = useAuth()

  const [savedProfile, setSavedProfile] = useState(() => loadLocalProfile())
  const [draft, setDraft] = useState(() => loadLocalProfile())
  const [isEditing, setIsEditing] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [feedbackBanner, setFeedbackBanner] = useState('')
  const [formAlert, setFormAlert] = useState('')

  const fileInputRef = useRef(null)

  const activeProfile = isEditing ? draft : savedProfile
  const completion = useMemo(
    () => computeProfileCompletion(activeProfile, isEditing ? resumeFile : null),
    [activeProfile, isEditing, resumeFile],
  )

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const updateField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
    clearError(field)
  }

  const addSkill = (rawSkill) => {
    const cleaned = rawSkill.trim()
    if (!cleaned) return
    setDraft((prev) => {
      const exists = prev.skills.some(
        (s) => s.toLowerCase() === cleaned.toLowerCase(),
      )
      if (exists) return prev
      return { ...prev, skills: [...prev.skills, cleaned] }
    })
    clearError('skills')
    setSkillInput('')
  }

  const removeSkill = (skillToRemove) => {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }))
  }

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSkill(skillInput.replace(/,$/, ''))
    }
  }

  const handleResumeSelect = (file) => {
    if (!file) return
    const validation = validateResumeFile(file)
    if (!validation.valid) {
      setResumeFile(null)
      setErrors((prev) => ({ ...prev, resume: validation.error }))
      return
    }
    clearError('resume')
    setResumeFile(file)
  }

  const startEditing = () => {
    setDraft(savedProfile)
    setResumeFile(null)
    setErrors({})
    setFormAlert('')
    setFeedbackBanner('')
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setDraft(savedProfile)
    setResumeFile(null)
    setErrors({})
    setFormAlert('')
    setSkillInput('')
    setIsEditing(false)
  }

  const handleSave = (e) => {
    e.preventDefault()
    setFormAlert('')

    const { errors: validationErrors } = validateAllProfileSections(
      draft,
      resumeFile,
    )
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setFormAlert(
        'Please fix the highlighted fields before saving your profile.',
      )
      return
    }

    const updated = saveLocalProfile(draft, resumeFile)
    setSavedProfile(updated)
    setDraft(updated)
    setResumeFile(null)
    setErrors({})
    setIsEditing(false)
    setFeedbackBanner(
      'Profile changes saved locally in browser storage (cadence_profile_v1).',
    )
  }

  const handleLoadSample = () => {
    const sample = loadSamplePreviewProfile()
    setSavedProfile(sample)
    setDraft(sample)
    setResumeFile(null)
    setErrors({})
    setIsEditing(false)
    setFeedbackBanner(
      'Loaded sample preview profile into local browser storage.',
    )
  }

  const handleResetProfile = () => {
    const cleared = clearLocalProfile()
    setSavedProfile(cleared)
    setDraft(cleared)
    setResumeFile(null)
    setErrors({})
    setIsEditing(false)
    setFeedbackBanner('Cleared local profile storage.')
  }

  const leetcodeHref = activeProfile.leetcodeUsername
    ? `https://leetcode.com/u/${activeProfile.leetcodeUsername}/`
    : ''

  return (
    <WorkspaceLayout
      title="My Profile"
      subtitle="View and manage your personal, academic, technical, and resume details"
    >
      <div className="space-y-6">
        {feedbackBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-4 py-3 text-xs text-teal-100"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner('')}
              className="font-mono text-[11px] text-teal-200 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Header & Profile Completion Indicator */}
        <section
          aria-labelledby="my-profile-heading"
          className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {savedProfile.isSample ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                    <Database className="h-3 w-3" />
                    Sample Preview Profile · Local Browser Storage
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#080C15] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                    <Database className="h-3 w-3 text-[#60A5FA]" />
                    Local Browser Storage · Not synced to Flask/MySQL
                  </span>
                )}
                {user?.username && (
                  <span className="font-mono text-[11px] text-slate-400">
                    Account: @{user.username}
                  </span>
                )}
              </div>

              <h2
                id="my-profile-heading"
                className="mt-3 text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
              >
                {activeProfile.fullName || user?.username || 'Student Profile'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                Consistent with Profile Setup validation and completion rules.
                Edit your details below or jump to{' '}
                <Link
                  to="/profile-setup"
                  className="text-[#60A5FA] hover:text-[#93C5FD]"
                >
                  Onboarding Setup
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isEditing && (
                <>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    <span>Load Sample Preview</span>
                  </button>
                  {completion.completedCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetProfile}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear Local</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={startEditing}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#3B82F6] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Profile</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 5-Section Completion Bar */}
          <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#080C15] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Profile Completion ({completion.completedCount} of{' '}
                {completion.totalCount} sections complete)
              </span>
              <span className="font-mono font-semibold text-[#14B8A6] tabular-nums">
                {completion.percentage}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={completion.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Student profile completion percentage"
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-300"
                style={{ width: `${completion.percentage}%` }}
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {PROFILE_STEPS.map((step) => {
                const done = completion.bySection[step.id]
                return (
                  <div
                    key={step.id}
                    className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 font-mono text-[10px] ${
                      done
                        ? 'border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6]'
                        : 'border-white/[0.07] bg-[#0B101C] text-slate-400'
                    }`}
                  >
                    <span>{step.label}</span>
                    <span>{done ? 'Complete' : 'Pending'}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Incomplete Profile Guidance */}
        {!isEditing && completion.percentage < 100 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 text-xs text-amber-100">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                Your local profile is currently{' '}
                <strong>{completion.percentage}%</strong> complete. Click{' '}
                <strong>Edit Profile</strong> to fill missing sections or{' '}
                <strong>Load Sample Preview</strong> to inspect a populated
                layout.
              </span>
            </div>
            <button
              type="button"
              onClick={startEditing}
              className="rounded-md border border-amber-400/35 bg-amber-400/15 px-3 py-1.5 font-medium text-amber-200 hover:bg-amber-400/25 cursor-pointer"
            >
              Complete Now
            </button>
          </div>
        )}

        {/* View Mode vs Edit Mode */}
        {isEditing ? (
          <form onSubmit={handleSave} noValidate className="space-y-6">
            {formAlert && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{formAlert}</span>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Personal Information (Edit) */}
              <section className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
                <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                  <User className="h-4 w-4 text-[#3B82F6]" />
                  <h3 className="text-sm font-semibold text-white">
                    Personal Information
                  </h3>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="edit-full-name"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="edit-full-name"
                      type="text"
                      value={draft.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className={inputClass(Boolean(errors.fullName))}
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 text-xs text-rose-400">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="edit-email"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="edit-email"
                      type="email"
                      value={draft.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@university.edu"
                      className={inputClass(Boolean(errors.email))}
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 text-xs text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="edit-phone"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Phone Number{' '}
                        <span className="text-slate-500">(Optional)</span>
                      </label>
                      <input
                        id="edit-phone"
                        type="tel"
                        value={draft.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        className={inputClass(Boolean(errors.phone))}
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1 text-xs text-rose-400">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="edit-location"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        City / Location{' '}
                        <span className="text-slate-500">(Optional)</span>
                      </label>
                      <input
                        id="edit-location"
                        type="text"
                        value={draft.location}
                        onChange={(e) => updateField('location', e.target.value)}
                        placeholder="e.g. Bengaluru, India"
                        className={inputClass(false)}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Academic Information (Edit) */}
              <section className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
                <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                  <GraduationCap className="h-4 w-4 text-[#3B82F6]" />
                  <h3 className="text-sm font-semibold text-white">
                    Academic Information
                  </h3>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="edit-college"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      College / University{' '}
                      <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="edit-college"
                      type="text"
                      value={draft.collegeName}
                      onChange={(e) =>
                        updateField('collegeName', e.target.value)
                      }
                      placeholder="e.g. National Institute of Technology"
                      className={inputClass(Boolean(errors.collegeName))}
                    />
                    {errors.collegeName && (
                      <p role="alert" className="mt-1 text-xs text-rose-400">
                        {errors.collegeName}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="edit-degree"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Degree / Course <span className="text-rose-400">*</span>
                      </label>
                      <select
                        id="edit-degree"
                        value={draft.degree}
                        onChange={(e) => updateField('degree', e.target.value)}
                        className={inputClass(Boolean(errors.degree))}
                      >
                        {DEGREE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="edit-branch"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Department / Branch{' '}
                        <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="edit-branch"
                        type="text"
                        value={draft.branch}
                        onChange={(e) => updateField('branch', e.target.value)}
                        placeholder="e.g. Computer Science"
                        className={inputClass(Boolean(errors.branch))}
                      />
                      {errors.branch && (
                        <p role="alert" className="mt-1 text-xs text-rose-400">
                          {errors.branch}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="edit-grad-year"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Graduation Year <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="edit-grad-year"
                        type="number"
                        min="2020"
                        max="2032"
                        value={draft.graduationYear}
                        onChange={(e) =>
                          updateField('graduationYear', e.target.value)
                        }
                        placeholder="2027"
                        className={inputClass(Boolean(errors.graduationYear))}
                      />
                      {errors.graduationYear && (
                        <p role="alert" className="mt-1 text-xs text-rose-400">
                          {errors.graduationYear}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="edit-cgpa"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        CGPA / Percentage{' '}
                        <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="edit-cgpa"
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={draft.cgpa}
                        onChange={(e) => updateField('cgpa', e.target.value)}
                        placeholder="8.65"
                        className={inputClass(Boolean(errors.cgpa))}
                      />
                      {errors.cgpa && (
                        <p role="alert" className="mt-1 text-xs text-rose-400">
                          {errors.cgpa}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Technical Information (Edit) */}
              <section className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
                <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                  <Code2 className="h-4 w-4 text-[#3B82F6]" />
                  <h3 className="text-sm font-semibold text-white">
                    Technical Information &amp; Coding Profiles
                  </h3>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="edit-target-role"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Target Role <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="edit-target-role"
                      value={draft.targetRole}
                      onChange={(e) =>
                        updateField('targetRole', e.target.value)
                      }
                      className={inputClass(Boolean(errors.targetRole))}
                    >
                      {TARGET_ROLE_OPTIONS.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="edit-skill-input"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Programming Languages &amp; Technical Skills{' '}
                      <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="edit-skill-input"
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={handleSkillKeyDown}
                        placeholder="Add language or skill (e.g. Python, React)"
                        className={inputClass(Boolean(errors.skills))}
                      />
                      <button
                        type="button"
                        onClick={() => addSkill(skillInput)}
                        disabled={!skillInput.trim()}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-2 text-xs font-medium text-slate-200 hover:border-[#3B82F6]/60 disabled:opacity-50 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                    {errors.skills && (
                      <p role="alert" className="mt-1 text-xs text-rose-400">
                        {errors.skills}
                      </p>
                    )}

                    {draft.skills.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {draft.skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#2563EB]/40 bg-[#2563EB]/15 px-2.5 py-1 text-xs font-medium text-[#93C5FD]"
                          >
                            <span>{skill}</span>
                            <button
                              type="button"
                              onClick={() => removeSkill(skill)}
                              aria-label={`Remove ${skill}`}
                              className="rounded p-0.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {SUGGESTED_PROFILE_SKILLS.map((suggested) => {
                        const exists = draft.skills.some(
                          (s) => s.toLowerCase() === suggested.toLowerCase(),
                        )
                        return (
                          <button
                            key={suggested}
                            type="button"
                            disabled={exists}
                            onClick={() => addSkill(suggested)}
                            className={`rounded border px-2 py-0.5 font-mono text-[10px] cursor-pointer ${
                              exists
                                ? 'border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6] opacity-75 cursor-default'
                                : 'border-white/[0.08] bg-[#080C15] text-slate-400 hover:text-white'
                            }`}
                          >
                            {exists ? `✓ ${suggested}` : `+ ${suggested}`}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="edit-leetcode"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        LeetCode Username{' '}
                        <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="edit-leetcode"
                        type="text"
                        value={draft.leetcodeUsername}
                        onChange={(e) =>
                          updateField('leetcodeUsername', e.target.value)
                        }
                        placeholder="e.g. aarav_codes"
                        className={inputClass(Boolean(errors.leetcodeUsername))}
                      />
                      {errors.leetcodeUsername && (
                        <p role="alert" className="mt-1 text-xs text-rose-400">
                          {errors.leetcodeUsername}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="edit-github"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        GitHub Profile URL{' '}
                        <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="edit-github"
                        type="url"
                        value={draft.githubUrl}
                        onChange={(e) =>
                          updateField('githubUrl', e.target.value)
                        }
                        placeholder="https://github.com/username"
                        className={inputClass(Boolean(errors.githubUrl))}
                      />
                      {errors.githubUrl && (
                        <p role="alert" className="mt-1 text-xs text-rose-400">
                          {errors.githubUrl}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Resume (Edit) */}
              <section className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
                <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                  <FileText className="h-4 w-4 text-[#3B82F6]" />
                  <h3 className="text-sm font-semibold text-white">Resume</h3>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-dashed border-white/[0.15] bg-[#080C15] p-6 text-center">
                    <input
                      ref={fileInputRef}
                      id="edit-resume-input"
                      type="file"
                      accept={RESUME_ALLOWED_EXTENSIONS.join(',')}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleResumeSelect(file)
                      }}
                      className="sr-only"
                    />
                    <Upload className="mx-auto h-6 w-6 text-[#3B82F6]" />
                    <p className="mt-2 text-xs font-medium text-white">
                      Select a PDF, DOC, or DOCX resume (max 5 MB)
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0E1422] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-[#3B82F6]/60 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#60A5FA]" />
                      <span>
                        {resumeFile || draft.existingResumeName
                          ? 'Replace Resume'
                          : 'Choose Resume File'}
                      </span>
                    </button>
                  </div>

                  {errors.resume && (
                    <p role="alert" className="text-xs text-rose-400">
                      {errors.resume}
                    </p>
                  )}

                  {(resumeFile || draft.existingResumeName) && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#14B8A6]/35 bg-[#0A171B] p-3.5 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">
                          {resumeFile
                            ? resumeFile.name
                            : draft.existingResumeName}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                          {resumeFile
                            ? `${formatFileBytes(resumeFile.size)} · Pending save`
                            : draft.existingResumeSize > 0
                              ? `${formatFileBytes(draft.existingResumeSize)} · Saved locally`
                              : 'Saved locally'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setResumeFile(null)
                          updateField('existingResumeName', '')
                          updateField('existingResumeSize', 0)
                          updateField('existingResumeUpdatedAt', '')
                          if (fileInputRef.current) {
                            fileInputRef.current.value = ''
                          }
                        }}
                        aria-label="Remove resume"
                        className="rounded p-1 text-slate-400 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-white/[0.09] bg-[#0B101C] px-6 py-4">
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-md border border-white/[0.12] bg-[#080C15] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-5 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#3B82F6] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Personal Information (View) */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                <User className="h-4 w-4 text-[#3B82F6]" />
                <h3 className="text-sm font-semibold text-white">
                  Personal Information
                </h3>
              </div>

              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Full Name
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.fullName} />
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Email
                  </dt>
                  <dd className="mt-1 break-all">
                    <DisplayValue value={savedProfile.email} />
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Phone Number
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.phone} />
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Location
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.location} />
                  </dd>
                </div>
              </dl>
            </section>

            {/* Academic Information (View) */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                <GraduationCap className="h-4 w-4 text-[#3B82F6]" />
                <h3 className="text-sm font-semibold text-white">
                  Academic Information
                </h3>
              </div>

              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    College
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.collegeName} />
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Degree / Course
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.degree} />
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Department / Branch
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.branch} />
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Graduation Year
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.graduationYear} />
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    CGPA / Percentage
                  </dt>
                  <dd className="mt-1">
                    <DisplayValue value={savedProfile.cgpa} />
                  </dd>
                </div>
              </dl>
            </section>

            {/* Technical Information (View) */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                <Award className="h-4 w-4 text-[#3B82F6]" />
                <h3 className="text-sm font-semibold text-white">
                  Technical Information
                </h3>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Target Engineering Role
                  </p>
                  <p className="mt-1">
                    <DisplayValue value={savedProfile.targetRole} />
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Programming Languages &amp; Technical Skills
                  </p>
                  {savedProfile.skills.length === 0 ? (
                    <p className="mt-1 font-mono text-xs text-slate-500">
                      No skills added yet
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {savedProfile.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[#2563EB]/35 bg-[#2563EB]/15 px-2.5 py-1 text-xs font-medium text-[#93C5FD]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3">
                    <p className="font-mono text-[10px] uppercase text-slate-500">
                      LeetCode Profile
                    </p>
                    {leetcodeHref ? (
                      <a
                        href={leetcodeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA] hover:text-[#93C5FD]"
                      >
                        <span>@{savedProfile.leetcodeUsername}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        Not provided
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3">
                    <p className="font-mono text-[10px] uppercase text-slate-500">
                      GitHub Profile
                    </p>
                    {savedProfile.githubUrl ? (
                      <a
                        href={savedProfile.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-medium text-[#14B8A6] hover:text-teal-300"
                      >
                        <span>{savedProfile.githubUrl}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        Not provided
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Resume (View) */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#3B82F6]" />
                  <h3 className="text-sm font-semibold text-white">Resume</h3>
                </div>
                <button
                  type="button"
                  onClick={startEditing}
                  className="font-mono text-[11px] text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
                >
                  Replace / Update
                </button>
              </div>

              {savedProfile.existingResumeName ? (
                <div className="mt-4 rounded-xl border border-[#14B8A6]/30 bg-[#0A171B] p-4">
                  <div className="flex items-start gap-3">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#14B8A6]" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {savedProfile.existingResumeName}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {savedProfile.existingResumeSize > 0
                          ? `${formatFileBytes(savedProfile.existingResumeSize)} · `
                          : ''}
                        Stored metadata in localStorage
                      </p>
                      {savedProfile.existingResumeUpdatedAt && (
                        <p className="mt-1 font-mono text-[10px] text-slate-500">
                          Updated:{' '}
                          {new Date(
                            savedProfile.existingResumeUpdatedAt,
                          ).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-6 text-center text-xs text-slate-400">
                  <p className="font-medium text-white">No resume uploaded yet</p>
                  <p className="mt-1 text-slate-500">
                    Click Replace / Update to attach a PDF, DOC, or DOCX resume.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </WorkspaceLayout>
  )
}
