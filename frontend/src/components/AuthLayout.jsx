import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { BrandMark } from './Navbar'

export function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#070A10] text-[#F4F6FA] bg-architectural-grid">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#2563EB]/[0.08] via-transparent to-transparent"
      />

      <header className="relative z-10 border-b border-white/[0.07] bg-[#070A10]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <Link
            to="/"
            className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
          >
            <BrandMark />
            <span>Cadence</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#0B101B] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-6 shadow-[0_30px_90px_-24px_rgba(0,0,0,0.9)] sm:p-8">
            <div className="mb-6">
              {eyebrow && (
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#080C15] px-2.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
                    {eyebrow}
                  </span>
                </div>
              )}
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-white sm:text-[1.65rem]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {subtitle}
                </p>
              )}
            </div>

            {children}

            {footer && (
              <div className="mt-6 border-t border-white/[0.07] pt-5 text-center text-sm text-slate-400">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  disabled = false,
}) {
  const [visible, setVisible] = useState(false)
  const errorId = `${id}-error`

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-slate-300"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-md border bg-[#070A10] py-2.5 pr-10 pl-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? 'border-rose-500/70 focus:border-rose-400'
              : 'border-white/[0.12] focus:border-[#3B82F6]'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          disabled={disabled}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition-colors hover:text-slate-200 disabled:opacity-50 cursor-pointer"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  )
}
