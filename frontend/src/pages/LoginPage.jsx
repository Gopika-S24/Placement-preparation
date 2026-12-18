import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { AuthLayout, PasswordField } from '../components/AuthLayout'
import { useAuth } from '../context/useAuth'
import { normalizeApiError } from '../services/api'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated, isInitializing, profileCompleted } = useAuth()

  const registrationSuccess = Boolean(location.state?.registrationSuccess)
  const initialUsername = location.state?.registeredUsername || ''
  const registrationBanner =
    location.state?.message || 'Account created. Sign in to continue.'

  const [username, setUsername] = useState(initialUsername)
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      const target =
        profileCompleted === false
          ? '/profile-setup'
          : location.state?.from?.pathname || '/dashboard'
      navigate(target, { replace: true })
    }
  }, [
    isInitializing,
    isAuthenticated,
    profileCompleted,
    navigate,
    location.state,
  ])

  const validateForm = () => {
    const errors = {}
    if (!username.trim()) {
      errors.username = 'Username is required.'
    }
    if (!password) {
      errors.password = 'Password is required.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const result = await login({
        username: username.trim(),
        password,
      })

      if (result.profileCompleted === false) {
        navigate('/profile-setup', { replace: true })
        return
      }

      if (result.profileCompleted === true) {
        const destination = location.state?.from?.pathname || '/dashboard'
        navigate(destination, { replace: true })
        return
      }

      // If the backend has not yet finalized the profile completion flag,
      // route safely to Profile Setup so first-time onboarding is never skipped.
      navigate('/profile-setup', {
        replace: true,
        state: { profileStatusPendingContract: true },
      })
    } catch (err) {
      const normalized = normalizeApiError(err, 'login')
      setSubmitError(normalized.message)
      if (Object.keys(normalized.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...normalized.fieldErrors }))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Student Sign In"
      title="Sign in to your workspace"
      subtitle="Resume your DSA practice queue, project portfolio, and interview readiness telemetry."
      footer={
        <>
          New to Cadence?{' '}
          <Link
            to="/register"
            className="font-medium text-[#60A5FA] transition-colors hover:text-[#93C5FD]"
          >
            Create an account
          </Link>
        </>
      }
    >
      {registrationSuccess && !submitError && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-3.5 text-xs leading-relaxed text-teal-100"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
          <span>{registrationBanner}</span>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-username"
            className="block text-xs font-medium text-slate-300"
          >
            Username
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              clearFieldError('username')
            }}
            placeholder="Enter your username"
            autoComplete="username"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.username)}
            aria-describedby={
              fieldErrors.username ? 'login-username-error' : undefined
            }
            className={`w-full rounded-md border bg-[#070A10] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.username
                ? 'border-rose-500/70 focus:border-rose-400'
                : 'border-white/[0.12] focus:border-[#3B82F6]'
            }`}
          />
          {fieldErrors.username && (
            <p
              id="login-username-error"
              role="alert"
              className="text-xs text-rose-400"
            >
              {fieldErrors.username}
            </p>
          )}
        </div>

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearFieldError('password')
          }}
          error={fieldErrors.password}
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors duration-200 hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
