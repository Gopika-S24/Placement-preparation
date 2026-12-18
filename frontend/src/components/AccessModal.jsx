import { useEffect, useState } from 'react'
import { X, CheckCircle2, ArrowRight } from 'lucide-react'
import { BrandMark } from './Navbar'

export function AccessModal({ mode, onClose }) {
  const [email, setEmail] = useState('')
  const [track, setTrack] = useState('SDE-1 / Product Engineering')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const isLogin = mode === 'login'

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-white/[0.1] bg-[#0B101B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <span className="text-sm font-semibold text-white">Cadence</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#14B8A6]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <h3
                id="access-modal-title"
                className="text-base font-semibold text-white"
              >
                {isLogin ? 'Sign-in link prepared' : 'Workspace reserved'}
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              {isLogin
                ? `Workspace authentication for ${email} will connect as soon as the app shell is enabled.`
                : `Your ${track} workspace preset for ${email} is ready for the next build phase.`}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              Return to homepage
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <h3
                id="access-modal-title"
                className="text-lg font-semibold text-white"
              >
                {isLogin
                  ? 'Sign in to your workspace'
                  : 'Create your preparation workspace'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {isLogin
                  ? 'Enter your email to resume your coding queue and placement pipeline.'
                  : 'Start with a calibrated track for DSA, CS fundamentals, and interviews.'}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="workspace-email"
                className="block text-xs font-medium text-slate-300"
              >
                Email address
              </label>
              <input
                id="workspace-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {!isLogin && (
              <div className="space-y-1.5">
                <label
                  htmlFor="workspace-track"
                  className="block text-xs font-medium text-slate-300"
                >
                  Target Role Track
                </label>
                <select
                  id="workspace-track"
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                >
                  <option>SDE-1 / Product Engineering</option>
                  <option>Frontend Systems Engineer</option>
                  <option>Full-Stack Engineer</option>
                  <option>Backend &amp; Distributed Systems</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              <span>{isLogin ? 'Continue' : 'Initialize Workspace'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
