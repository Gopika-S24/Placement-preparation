import { BrandMark } from './Navbar'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer({ onOpenAccess }) {
  return (
    <footer className="bg-[#06080E] py-12 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
            >
              <BrandMark />
              <span>Cadence</span>
            </a>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500">
              A placement preparation and progress telemetry platform built for
              focused engineering candidates.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 text-xs md:col-span-7">
            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Platform
              </div>
              <ul className="space-y-2 text-slate-500">
                <li>
                  <a
                    href="#platform-preview"
                    className="transition-colors hover:text-slate-200"
                  >
                    Workspace
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="transition-colors hover:text-slate-200"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#analytics"
                    className="transition-colors hover:text-slate-200"
                  >
                    Analytics
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Workflow
              </div>
              <ul className="space-y-2 text-slate-500">
                <li>
                  <a
                    href="#about"
                    className="transition-colors hover:text-slate-200"
                  >
                    Why Cadence
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="transition-colors hover:text-slate-200"
                  >
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Access
              </div>
              <ul className="space-y-2 text-slate-500">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAccess('login')}
                    className="transition-colors hover:text-slate-200 cursor-pointer"
                  >
                    Login
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAccess('signup')}
                    className="transition-colors hover:text-slate-200 cursor-pointer"
                  >
                    Get Started
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {CURRENT_YEAR} Cadence. All rights reserved.</p>
          <span className="font-mono text-[11px] text-slate-500">
            Public Homepage Preview
          </span>
        </div>
      </div>
    </footer>
  )
}
