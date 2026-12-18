import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { AuthLayout, PasswordField } from '../components/AuthLayout'
import { useAuth } from '../context/useAuth'
import { normalizeApiError } from '../services/api'

export function RegistrationPage() {
  const navigate = useNavigate()
  const { register, isAuthenticated, isInitializing, profileCompleted } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      navigate(profileCompleted === false ? '/profile-setup' : '/dashboard', {
        replace: true,
      })
    }
  }, [isInitializing, isAuthenticated, profileCompleted, navigate])

  const validateForm = () => {
    const errors = {}
    const trimmedUsername = username.trim()

    if (!trimmedUsername) {
      errors.username = 'Username is required.'
    }

    if (!password) {
      errors.password = 'Password is required.'
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.'
    } else if (password && password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.'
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
    setSuccessMessage('')

    if (!validateForm()) return

    const trimmedUsername = username.trim()
    setIsSubmitting(true)

    try {
      // Contract strictly requires only username and password at registration
      const result = await register({
        username: trimmedUsername,
        password,
      })

      setSuccessMessage(
        result?.message || 'Account created successfully. Redirecting to login...',
      )

      navigate('/login', {
        replace: true,
        state: {
          registrationSuccess: true,
          registeredUsername: trimmedUsername,
          message:
            result?.message ||
            'Account created successfully. Sign in to continue.',
        },
      })
    } catch (err) {
      const normalized = normalizeApiError(err, 'register')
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
      eyebrow="Student Registration"
      title="Create your Cadence account"
      subtitle="Start with a username and password. Academic and technical profile details are collected right after your first login."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-[#60A5FA] transition-colors hover:text-[#93C5FD]"
          >
            Sign in
          </Link>
        </>
      }
    >
      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{submitError}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-3.5 text-xs leading-relaxed text-teal-100"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="register-username"
            className="block text-xs font-medium text-slate-300"
          >
            Username
          </label>
          <input
            id="register-username"
            name="username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              clearFieldError('username')
            }}
            placeholder="e.g. aarav_sde27"
            autoComplete="username"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.username)}
            aria-describedby={
              fieldErrors.username ? 'register-username-error' : undefined
            }
            className={`w-full rounded-md border bg-[#070A10] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.username
                ? 'border-rose-500/70 focus:border-rose-400'
                : 'border-white/[0.12] focus:border-[#3B82F6]'
            }`}
          />
          {fieldErrors.username && (
            <p
              id="register-username-error"
              role="alert"
              className="text-xs text-rose-400"
            >
              {fieldErrors.username}
            </p>
          )}
        </div>

        <PasswordField
          id="register-password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearFieldError('password')
            if (confirmPassword && e.target.value === confirmPassword) {
              clearFieldError('confirmPassword')
            }
          }}
          error={fieldErrors.password}
          placeholder="Enter a strong password"
          autoComplete="new-password"
          disabled={isSubmitting}
        />

        <PasswordField
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            clearFieldError('confirmPassword')
          }}
          error={fieldErrors.confirmPassword}
          placeholder="Re-enter your password"
          autoComplete="new-password"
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
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
