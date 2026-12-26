import { BrandLogo } from './Navbar'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="bg-[#06080E] py-10 sm:py-12">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
        <div>
          <a
            href="#"
            className="inline-flex items-center"
          >
            <BrandLogo />
          </a>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
            A unified placement preparation and progress tracking platform for
            engineering students.
          </p>
        </div>

        <p className="font-mono text-xs text-slate-500">
          © {CURRENT_YEAR} Cadence. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
