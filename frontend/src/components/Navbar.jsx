import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const SECTION_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Preview', href: '#app-preview' },
]

export function BrandMark({ className = 'h-7 w-7 shrink-0 sm:h-8 sm:w-8' }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5"
        className="fill-[#0F172A] stroke-white/20"
        strokeWidth="1.25"
      />
      <path
        d="M7 15.5L10.5 11.5L13.5 13.5L17.5 8.5"
        stroke="#3B82F6"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17.5" cy="8.5" r="1.5" fill="#14B8A6" />
    </svg>
  )
}

export function BrandLogo({ className = 'text-xl font-bold tracking-tight text-white sm:text-2xl' }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark />
      <span className={className}>Cadence</span>
    </span>
  )
}

export function Navbar({ onOpenAccess }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070A10]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
        <a
          href="#home"
          className="flex items-center"
        >
          <BrandLogo />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {SECTION_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium text-slate-300 transition-colors duration-200 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 sm:gap-3 md:flex">
          <button
            type="button"
            onClick={() => onOpenAccess('login')}
            className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors duration-200 hover:border-white/25 hover:text-white sm:text-[13px] cursor-pointer"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onOpenAccess('signup')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#6366F1] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_24px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:brightness-110 sm:text-[13px] cursor-pointer"
          >
            <span>Get Started</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-90" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] p-2 text-slate-300 transition-colors hover:border-white/25 hover:text-white md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#080C15] px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-2">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-white/[0.07] pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenAccess('login')
              }}
              className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenAccess('signup')
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#6366F1] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-90" />
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
