import { useState } from 'react'
import { Menu, X, ArrowUpRight } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
]

export function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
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

export function Navbar({ onOpenAccess }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLinkClick = () => {
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070A10]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <a
          href="#"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
        >
          <BrandMark />
          <span>Cadence</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium text-slate-400 transition-colors duration-200 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => onOpenAccess('login')}
            className="rounded-md px-3 py-1.5 text-[13px] font-medium text-slate-300 transition-colors duration-200 hover:text-white cursor-pointer"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onOpenAccess('signup')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 py-1.5 text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-200 hover:bg-[#3B82F6] cursor-pointer"
          >
            Get Started
            <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-md border border-white/10 p-2 text-slate-300 transition-colors hover:border-white/20 hover:text-white md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#090D16] px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.04] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-3 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenAccess('login')
              }}
              className="flex-1 rounded-md border border-white/10 px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-white/20 hover:text-white"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenAccess('signup')
              }}
              className="flex-1 rounded-md bg-[#2563EB] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6]"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
