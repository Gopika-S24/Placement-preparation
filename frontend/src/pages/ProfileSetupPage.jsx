import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  LogOut,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import { BrandLogo } from '../components/Navbar'
import { useAuth } from '../context/useAuth'
import {
  getProfile,
  normalizeProfileError,
  RESUME_ALLOWED_EXTENSIONS,
  submitProfileSetup,
  syncProfileSkills,
  updateProfile,
  uploadResume,
  validateResumeFile,
} from '../services/profileService'
import {
  computeProfileCompletion,
  DEGREE_OPTIONS,
  formatFileBytes as formatBytes,
  INITIAL_PROFILE_FORM as INITIAL_FORM,
  PROFILE_STEP_FIELD_MAP as STEP_FIELD_MAP,
  PROFILE_STEPS as STEPS,
  SUGGESTED_PROFILE_SKILLS as SUGGESTED_SKILLS,
  TARGET_ROLE_OPTIONS,
  validateAllProfileSections,
  validateProfileSection as validateStepFields,
} from '../utils/profileValidation'
import { apiClient, unwrapEnvelope } from '../services/api'

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs text-rose-400">
      {message}
    </p>
  )
}

function inputClassName(hasError) {
  return `w-full rounded-md border bg-[#070A10] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
    hasError
      ? 'border-rose-500/70 focus:border-rose-400'
      : 'border-white/[0.12] focus:border-[#3B82F6]'
  }`
}

export function ProfileSetupPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout, profileCompleted, refreshUser } = useAuth()

  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [form, setForm] = useState(INITIAL_FORM)
  const [skillInput, setSkillInput] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [setupSavedNotice, setSetupSavedNotice] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isPrefilling, setIsPrefilling] = useState(true)
  const [hasExistingProfile, setHasExistingProfile] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const fileInputRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    async function loadExistingProfile() {
      try {
        const [profileRes, skillsRes] = await Promise.all([
          getProfile(),
          apiClient.get('/api/skills').catch(() => null),
        ])
        if (!cancelled && profileRes?.formValues) {
          setHasExistingProfile(true)
          const rawSkills = skillsRes ? unwrapEnvelope(skillsRes.data) : null
          const skillItems = Array.isArray(rawSkills?.items)
            ? rawSkills.items
            : Array.isArray(rawSkills)
              ? rawSkills
              : []
          const skillNames = skillItems
            .map((item) => item?.skill_name)
            .filter(Boolean)

          setForm((prev) => ({
            ...prev,
            ...profileRes.formValues,
            degree: profileRes.formValues.degree || prev.degree,
            targetRole: profileRes.formValues.targetRole || prev.targetRole,
            skills:
              skillNames.length > 0
                ? skillNames
                : profileRes.formValues.skills || prev.skills,
          }))
        }
      } catch {
        // Profile may not exist yet on first login (404); keep clean initial form.
      } finally {
        if (!cancelled) setIsPrefilling(false)
      }
    }

    loadExistingProfile()

    return () => {
      cancelled = true
    }
  }, [])

  const currentStep = STEPS[currentStepIndex]

  const completion = useMemo(
    () => computeProfileCompletion(form, resumeFile),
    [form, resumeFile],
  )
  const stepCompletion = completion.bySection
  const completedSectionCount = completion.completedCount
  const progressPercent = completion.percentage

  const stepHasError = (stepId) => {
    const keys = STEP_FIELD_MAP[stepId] || []
    return keys.some((k) => Boolean(fieldErrors[k]))
  }

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    clearFieldError(field)
  }

  const addSkill = (rawSkill) => {
    const cleaned = rawSkill.trim()
    if (!cleaned) return
    setForm((prev) => {
      const exists = prev.skills.some(
        (s) => s.toLowerCase() === cleaned.toLowerCase(),
      )
      if (exists) return prev
      return { ...prev, skills: [...prev.skills, cleaned] }
    })
    clearFieldError('skills')
    setSkillInput('')
  }

  const removeSkill = (skillToRemove) => {
    setForm((prev) => ({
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
      setFieldErrors((prev) => ({ ...prev, resume: validation.error }))
      return
    }
    clearFieldError('resume')
    setResumeFile(file)
  }

  const handleNextStep = () => {
    setSubmitError('')
    const errors = validateStepFields(currentStep.id, form, resumeFile)
    if (Object.keys(errors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...errors }))
      return
    }
    setCurrentStepIndex((prev) => Math.min(STEPS.length - 1, prev + 1))
  }

  const handlePrevStep = () => {
    setSubmitError('')
    setCurrentStepIndex((prev) => Math.max(0, prev - 1))
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSetupSavedNotice('')
    setSuccessMessage('')

    // Validate all sections before sending to backend
    const {
      errors: combinedErrors,
      firstInvalidStepIndex: firstInvalidStepIdx,
    } = validateAllProfileSections(form, resumeFile)

    if (Object.keys(combinedErrors).length > 0) {
      setFieldErrors(combinedErrors)
      if (firstInvalidStepIdx !== -1) {
        setCurrentStepIndex(firstInvalidStepIdx)
      }
      setSubmitError(
        'Please complete all required fields highlighted in the onboarding steps.',
      )
      return
    }

    setIsSubmitting(true)
    let profileSaved = false

    try {
      let setupResult
      if (hasExistingProfile || profileCompleted === true) {
        setupResult = await updateProfile(form)
      } else {
        try {
          setupResult = await submitProfileSetup(form)
        } catch (setupErr) {
          const status = setupErr?.response?.status
          const errData = setupErr?.response?.data || {}
          const isAlreadySetupConflict =
            status === 409 &&
            !errData?.errors?.email &&
            /already been set up/i.test(errData?.message || '')
          if (isAlreadySetupConflict) {
            setupResult = await updateProfile(form)
          } else {
            throw setupErr
          }
        }
      }
      setHasExistingProfile(true)
      profileSaved = true

      if (form.skills.length > 0) {
        await syncProfileSkills(form.skills)
      }

      if (resumeFile) {
        await uploadResume(resumeFile)
      }

      try {
        await refreshUser()
      } catch {
        // Session refresh failure should not erase successful setup feedback
      }

      setSuccessMessage(
        setupResult?.message ||
          'Your student profile has been saved. You can now proceed to your dashboard.',
      )
    } catch (err) {
      const normalized = normalizeProfileError(err)
      if (profileSaved) {
        setSetupSavedNotice(
          'Profile details were saved, but uploading the resume failed. Retry the resume upload below.',
        )
      }
      setSubmitError(normalized.message)
      if (Object.keys(normalized.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...normalized.fieldErrors }))
        if (normalized.fieldErrors.email || normalized.fieldErrors.fullName || normalized.fieldErrors.phone) {
          setCurrentStepIndex(0)
        }
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-[#070A10] text-[#F4F6FA] bg-architectural-grid">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#2563EB]/[0.08] via-transparent to-transparent"
      />

      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070A10]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center"
          >
            <BrandLogo />
          </Link>

          <div className="flex items-center gap-3">
            {user?.username && (
              <span className="hidden rounded-full border border-white/[0.08] bg-[#0C111C] px-3 py-1 font-mono text-[11px] text-slate-300 sm:inline-flex">
                @{user.username}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut || isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B101B] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1200px] px-5 py-8 sm:px-8 sm:py-12">
        {/* Top Onboarding Header & Progress Bar */}
        <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-6 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#080C15] px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  First-Login Onboarding
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Calibrate your placement profile
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                Complete your personal, academic, technical, and coding profile
                baseline so your workspace and readiness metrics stay accurate.
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-white/[0.08] bg-[#080C15] px-4 py-3 md:min-w-[230px]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono uppercase tracking-wider text-slate-400">
                  Setup Progress
                </span>
                <span className="font-mono font-medium text-[#14B8A6] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Profile setup completion"
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-[11px] text-slate-500 tabular-nums">
                {completedSectionCount} of {STEPS.length} sections ready
              </p>
            </div>
          </div>

          {/* Interactive 5-Step Progress Rail */}
          <nav
            aria-label="Profile setup steps"
            className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
          >
            {STEPS.map((step, index) => {
              const Icon = step.icon
              const isActive = index === currentStepIndex
              const isDone = stepCompletion[step.id]
              const hasError = stepHasError(step.id)

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setCurrentStepIndex(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#3B82F6]/70 bg-[#121C33] text-white'
                      : hasError
                        ? 'border-rose-500/40 bg-rose-500/[0.06] text-rose-200 hover:border-rose-400/60'
                        : isDone
                          ? 'border-[#14B8A6]/35 bg-[#0A171B] text-slate-200 hover:border-[#14B8A6]/55'
                          : 'border-white/[0.07] bg-[#080C15] text-slate-400 hover:border-white/[0.15] hover:text-slate-200'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive
                          ? 'text-[#60A5FA]'
                          : hasError
                            ? 'text-rose-400'
                            : isDone
                              ? 'text-[#14B8A6]'
                              : 'text-slate-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Step {step.number}
                      </div>
                      <div className="truncate text-xs font-medium">
                        {step.label}
                      </div>
                    </div>
                  </div>
                  {hasError ? (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  ) : isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]" />
                  ) : null}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Main Content Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {successMessage ? (
              <div className="rounded-2xl border border-[#14B8A6]/35 bg-[#0B101C] p-6 sm:p-8">
                <div className="flex items-center gap-3 text-[#14B8A6]">
                  <CheckCircle2 className="h-6 w-6 shrink-0" />
                  <h2 className="text-xl font-semibold text-white">
                    Profile setup complete
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {successMessage}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/analytics', { replace: true })}
                    className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] cursor-pointer"
                  >
                    <span>Continue to Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/"
                    className="inline-flex items-center rounded-md border border-white/[0.12] px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                  >
                    Return to Homepage
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-6 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] sm:p-8"
              >
                {submitError && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{submitError}</span>
                  </div>
                )}

                {setupSavedNotice && (
                  <div
                    role="status"
                    className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-3.5 text-xs leading-relaxed text-teal-100"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
                    <span>{setupSavedNotice}</span>
                  </div>
                )}

                {isPrefilling && (
                  <div className="mb-5 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B82F6]" />
                    <span>Checking existing profile record...</span>
                  </div>
                )}

                {/* STEP 1: PERSONAL DETAILS */}
                {currentStep.id === 'personal' && (
                  <section aria-labelledby="step-personal-heading" className="space-y-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#14B8A6]">
                        Section 01 · Personal Details
                      </p>
                      <h2
                        id="step-personal-heading"
                        className="mt-1 text-lg font-semibold text-white"
                      >
                        Student identity &amp; contact details
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Used to personalize your placement workspace and
                        interview logs.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="profile-full-name"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Full Name <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-full-name"
                          name="fullName"
                          type="text"
                          value={form.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="e.g. Aarav Sharma"
                          autoComplete="name"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.fullName)}
                          aria-describedby={
                            fieldErrors.fullName
                              ? 'profile-full-name-error'
                              : undefined
                          }
                          className={inputClassName(Boolean(fieldErrors.fullName))}
                        />
                        <FieldError
                          id="profile-full-name-error"
                          message={fieldErrors.fullName}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-email"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Email Address <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-email"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="you@university.edu"
                          autoComplete="email"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby={
                            fieldErrors.email ? 'profile-email-error' : undefined
                          }
                          className={inputClassName(Boolean(fieldErrors.email))}
                        />
                        <FieldError
                          id="profile-email-error"
                          message={fieldErrors.email}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-phone"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Phone Number <span className="text-slate-500">(Optional)</span>
                        </label>
                        <input
                          id="profile-phone"
                          name="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          placeholder="+91 98765 43210"
                          autoComplete="tel"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={
                            fieldErrors.phone ? 'profile-phone-error' : undefined
                          }
                          className={inputClassName(Boolean(fieldErrors.phone))}
                        />
                        <FieldError
                          id="profile-phone-error"
                          message={fieldErrors.phone}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="profile-location"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          City / Location{' '}
                          <span className="text-slate-500">(Optional)</span>
                        </label>
                        <input
                          id="profile-location"
                          name="location"
                          type="text"
                          value={form.location}
                          onChange={(e) => updateField('location', e.target.value)}
                          placeholder="e.g. Bengaluru, India"
                          disabled={isSubmitting}
                          className={inputClassName(false)}
                        />
                      </div>
                    </div>
                  </section>
                )}

                {/* STEP 2: ACADEMIC DETAILS */}
                {currentStep.id === 'academic' && (
                  <section aria-labelledby="step-academic-heading" className="space-y-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#14B8A6]">
                        Section 02 · Academic Details
                      </p>
                      <h2
                        id="step-academic-heading"
                        className="mt-1 text-lg font-semibold text-white"
                      >
                        Institution &amp; graduation track
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Record your degree, specialization, graduation cohort,
                        and academic standing.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="profile-college"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          College / University Name{' '}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-college"
                          name="collegeName"
                          type="text"
                          value={form.collegeName}
                          onChange={(e) =>
                            updateField('collegeName', e.target.value)
                          }
                          placeholder="e.g. National Institute of Technology"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.collegeName)}
                          aria-describedby={
                            fieldErrors.collegeName
                              ? 'profile-college-error'
                              : undefined
                          }
                          className={inputClassName(
                            Boolean(fieldErrors.collegeName),
                          )}
                        />
                        <FieldError
                          id="profile-college-error"
                          message={fieldErrors.collegeName}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-degree"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Degree <span className="text-rose-400">*</span>
                        </label>
                        <select
                          id="profile-degree"
                          name="degree"
                          value={form.degree}
                          onChange={(e) => updateField('degree', e.target.value)}
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.degree)}
                          aria-describedby={
                            fieldErrors.degree
                              ? 'profile-degree-error'
                              : undefined
                          }
                          className={inputClassName(Boolean(fieldErrors.degree))}
                        >
                          {DEGREE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <FieldError
                          id="profile-degree-error"
                          message={fieldErrors.degree}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-branch"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Branch / Specialization{' '}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-branch"
                          name="branch"
                          type="text"
                          value={form.branch}
                          onChange={(e) => updateField('branch', e.target.value)}
                          placeholder="e.g. Computer Science & Engineering"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.branch)}
                          aria-describedby={
                            fieldErrors.branch
                              ? 'profile-branch-error'
                              : undefined
                          }
                          className={inputClassName(Boolean(fieldErrors.branch))}
                        />
                        <FieldError
                          id="profile-branch-error"
                          message={fieldErrors.branch}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-grad-year"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Graduation Year <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-grad-year"
                          name="graduationYear"
                          type="number"
                          min="2020"
                          max="2032"
                          value={form.graduationYear}
                          onChange={(e) =>
                            updateField('graduationYear', e.target.value)
                          }
                          placeholder="2027"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.graduationYear)}
                          aria-describedby={
                            fieldErrors.graduationYear
                              ? 'profile-grad-year-error'
                              : undefined
                          }
                          className={inputClassName(
                            Boolean(fieldErrors.graduationYear),
                          )}
                        />
                        <FieldError
                          id="profile-grad-year-error"
                          message={fieldErrors.graduationYear}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-cgpa"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Current CGPA / Percentage{' '}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-cgpa"
                          name="cgpa"
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          value={form.cgpa}
                          onChange={(e) => updateField('cgpa', e.target.value)}
                          placeholder="8.65"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.cgpa)}
                          aria-describedby={
                            fieldErrors.cgpa ? 'profile-cgpa-error' : undefined
                          }
                          className={inputClassName(Boolean(fieldErrors.cgpa))}
                        />
                        <FieldError
                          id="profile-cgpa-error"
                          message={fieldErrors.cgpa}
                        />
                      </div>
                    </div>
                  </section>
                )}

                {/* STEP 3: TECHNICAL SKILLS */}
                {currentStep.id === 'skills' && (
                  <section aria-labelledby="step-skills-heading" className="space-y-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#14B8A6]">
                        Section 03 · Technical Skills
                      </p>
                      <h2
                        id="step-skills-heading"
                        className="mt-1 text-lg font-semibold text-white"
                      >
                        Target role &amp; core technology stack
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Select your primary role focus and tag the languages,
                        frameworks, and CS fundamentals you are actively building.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-target-role"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Target Engineering Role{' '}
                        <span className="text-rose-400">*</span>
                      </label>
                      <select
                        id="profile-target-role"
                        name="targetRole"
                        value={form.targetRole}
                        onChange={(e) =>
                          updateField('targetRole', e.target.value)
                        }
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.targetRole)}
                        aria-describedby={
                          fieldErrors.targetRole
                            ? 'profile-target-role-error'
                            : undefined
                        }
                        className={inputClassName(Boolean(fieldErrors.targetRole))}
                      >
                        {TARGET_ROLE_OPTIONS.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                      <FieldError
                        id="profile-target-role-error"
                        message={fieldErrors.targetRole}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-skill-input"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Technical Skills <span className="text-rose-400">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="profile-skill-input"
                          type="text"
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={handleSkillKeyDown}
                          placeholder="Type a skill and press Enter (e.g. React, Python)"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.skills)}
                          aria-describedby={
                            fieldErrors.skills ? 'profile-skills-error' : undefined
                          }
                          className={inputClassName(Boolean(fieldErrors.skills))}
                        />
                        <button
                          type="button"
                          onClick={() => addSkill(skillInput)}
                          disabled={isSubmitting || !skillInput.trim()}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0E1422] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#3B82F6]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                      <FieldError
                        id="profile-skills-error"
                        message={fieldErrors.skills}
                      />

                      {/* Selected Skills */}
                      {form.skills.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {form.skills.map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#2563EB]/40 bg-[#2563EB]/15 px-2.5 py-1 text-xs font-medium text-[#93C5FD]"
                            >
                              <span>{skill}</span>
                              <button
                                type="button"
                                onClick={() => removeSkill(skill)}
                                aria-label={`Remove ${skill}`}
                                disabled={isSubmitting}
                                className="rounded p-0.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Quick-add Suggestions */}
                      <div className="mt-4">
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                          Quick add common skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {SUGGESTED_SKILLS.map((suggested) => {
                            const alreadyAdded = form.skills.some(
                              (s) => s.toLowerCase() === suggested.toLowerCase(),
                            )
                            return (
                              <button
                                key={suggested}
                                type="button"
                                disabled={alreadyAdded || isSubmitting}
                                onClick={() => addSkill(suggested)}
                                className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                                  alreadyAdded
                                    ? 'border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6] opacity-75 cursor-default'
                                    : 'border-white/[0.08] bg-[#080C15] text-slate-300 hover:border-white/25 hover:text-white'
                                }`}
                              >
                                {alreadyAdded ? `✓ ${suggested}` : `+ ${suggested}`}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* STEP 4: PROGRAMMING PROFILES */}
                {currentStep.id === 'profiles' && (
                  <section aria-labelledby="step-profiles-heading" className="space-y-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#14B8A6]">
                        Section 04 · Programming Profiles
                      </p>
                      <h2
                        id="step-profiles-heading"
                        className="mt-1 text-lg font-semibold text-white"
                      >
                        LeetCode &amp; GitHub links
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Connect your coding handles so DSA consistency and
                        project repositories stay linked to your profile.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="profile-leetcode"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          LeetCode Username{' '}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-leetcode"
                          name="leetcodeUsername"
                          type="text"
                          value={form.leetcodeUsername}
                          onChange={(e) =>
                            updateField('leetcodeUsername', e.target.value)
                          }
                          placeholder="e.g. aarav_codes"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.leetcodeUsername)}
                          aria-describedby={
                            fieldErrors.leetcodeUsername
                              ? 'profile-leetcode-error'
                              : undefined
                          }
                          className={inputClassName(
                            Boolean(fieldErrors.leetcodeUsername),
                          )}
                        />
                        <p className="mt-1 font-mono text-[11px] text-slate-500">
                          Handle only — do not include https://leetcode.com/u/
                        </p>
                        <FieldError
                          id="profile-leetcode-error"
                          message={fieldErrors.leetcodeUsername}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="profile-github"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          GitHub Profile URL{' '}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="profile-github"
                          name="githubUrl"
                          type="url"
                          value={form.githubUrl}
                          onChange={(e) =>
                            updateField('githubUrl', e.target.value)
                          }
                          placeholder="https://github.com/username"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(fieldErrors.githubUrl)}
                          aria-describedby={
                            fieldErrors.githubUrl
                              ? 'profile-github-error'
                              : undefined
                          }
                          className={inputClassName(
                            Boolean(fieldErrors.githubUrl),
                          )}
                        />
                        <FieldError
                          id="profile-github-error"
                          message={fieldErrors.githubUrl}
                        />
                      </div>
                    </div>
                  </section>
                )}

                {/* STEP 5: RESUME UPLOAD */}
                {currentStep.id === 'resume' && (
                  <section aria-labelledby="step-resume-heading" className="space-y-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#14B8A6]">
                        Section 05 · Resume Upload
                      </p>
                      <h2
                        id="step-resume-heading"
                        className="mt-1 text-lg font-semibold text-white"
                      >
                        Attach your latest resume
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Upload a PDF, DOC, or DOCX file (up to 5 MB). You can
                        also update or upload your resume later from Profile
                        Settings.
                      </p>
                    </div>

                    <div
                      onDragOver={(e) => {
                        e.preventDefault()
                        setIsDragOver(true)
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault()
                        setIsDragOver(false)
                        const dropped = e.dataTransfer?.files?.[0]
                        if (dropped) handleResumeSelect(dropped)
                      }}
                      className={`rounded-xl border border-dashed p-6 text-center transition-colors ${
                        isDragOver
                          ? 'border-[#3B82F6] bg-[#2563EB]/10'
                          : fieldErrors.resume
                            ? 'border-rose-500/60 bg-rose-500/[0.04]'
                            : 'border-white/[0.15] bg-[#080C15] hover:border-white/25'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        id="profile-resume-input"
                        type="file"
                        accept={RESUME_ALLOWED_EXTENSIONS.join(',')}
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleResumeSelect(file)
                        }}
                        disabled={isSubmitting}
                        className="sr-only"
                      />

                      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0E1422] text-[#3B82F6]">
                        <Upload className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm font-medium text-white">
                        Drop your resume here, or browse from device
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-500">
                        Supported: PDF, DOC, DOCX · Max size 5 MB
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isSubmitting}
                        className="mt-4 inline-flex items-center gap-2 rounded-md border border-white/[0.14] bg-[#0E1422] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#3B82F6]/60 hover:text-white cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#60A5FA]" />
                        <span>
                          {resumeFile ? 'Replace Selected File' : 'Choose Resume File'}
                        </span>
                      </button>
                    </div>

                    <FieldError
                      id="profile-resume-error"
                      message={fieldErrors.resume}
                    />

                    {resumeFile && (
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-[#14B8A6]/35 bg-[#0A171B] p-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <FileText className="h-5 w-5 shrink-0 text-[#14B8A6]" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-white">
                              {resumeFile.name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {formatBytes(resumeFile.size)} · Ready to upload
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setResumeFile(null)
                            clearFieldError('resume')
                            if (fileInputRef.current) {
                              fileInputRef.current.value = ''
                            }
                          }}
                          disabled={isSubmitting}
                          aria-label="Remove selected resume"
                          className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    {!resumeFile && form.existingResumeName && (
                      <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#080C15] p-3 text-xs text-slate-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
                        <span className="truncate">
                          Current uploaded resume: {form.existingResumeName}
                        </span>
                      </div>
                    )}
                  </section>
                )}

                {/* Navigation & Submit Controls */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-6">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={currentStepIndex === 0 || isSubmitting}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    {currentStepIndex < STEPS.length - 1 ? (
                      <button
                        type="button"
                        onClick={handleNextStep}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] disabled:opacity-60 cursor-pointer"
                      >
                        <span>Save &amp; Continue</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Submitting Profile...</span>
                          </>
                        ) : (
                          <>
                            <span>Complete Profile Setup</span>
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* Right-Side Summary & Integration Transparency Panel */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#3B82F6]" />
                <h3 className="text-sm font-semibold text-white">
                  Onboarding Checklist
                </h3>
              </div>
              <ul className="mt-4 space-y-2.5 text-xs">
                {STEPS.map((step, idx) => {
                  const done = stepCompletion[step.id]
                  const hasErr = stepHasError(step.id)
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        onClick={() => setCurrentStepIndex(idx)}
                        className="flex w-full items-center justify-between rounded-md border border-white/[0.06] bg-[#080C15] px-3 py-2 text-left transition-colors hover:border-white/[0.14] cursor-pointer"
                      >
                        <span className="text-slate-300">
                          <span className="mr-2 font-mono text-[11px] text-slate-500">
                            {step.number}
                          </span>
                          {step.label}
                        </span>
                        <span
                          className={`font-mono text-[10px] uppercase ${
                            hasErr
                              ? 'text-rose-400'
                              : done
                                ? 'text-[#14B8A6]'
                                : 'text-slate-500'
                          }`}
                        >
                          {hasErr
                            ? 'Needs fix'
                            : done
                              ? 'Ready'
                              : step.id === 'resume'
                                ? 'Optional'
                                : 'Pending'}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 text-xs leading-relaxed">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#60A5FA]">
                Backend Contract Notice
              </p>
              <p className="mt-2 text-slate-400">
                Submits via JWT to{' '}
                <code className="text-slate-200">POST /api/profile/setup</code>{' '}
                and{' '}
                <code className="text-slate-200">POST /api/profile/resume</code>.
                Payload field mappings are isolated in{' '}
                <code className="text-slate-200">src/services/profileService.js</code>{' '}
                pending final confirmation in{' '}
                <code className="text-slate-200">API_CONTRACT.md</code>.
              </p>
              {(location.state?.profileStatusPendingContract ||
                profileCompleted === null) && (
                <p className="mt-2.5 border-t border-white/[0.06] pt-2.5 text-slate-400">
                  First-login flag status from{' '}
                  <code className="text-slate-200">/api/auth/me</code> is also
                  pending final contract confirmation.
                </p>
              )}
              <div className="mt-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Return to Public Homepage</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
