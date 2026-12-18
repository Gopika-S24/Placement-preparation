import { Database, Plus, RotateCcw } from 'lucide-react'

export function ProjectOverviewSection({
  overview,
  onAddProject,
  onResetSample,
}) {
  return (
    <section aria-labelledby="projects-overview-heading" className="space-y-4">
      <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                <Database className="h-3 w-3" />
                Local Preview Mode · Browser localStorage
              </span>
              {overview.sampleCount > 0 && (
                <span className="font-mono text-[11px] text-slate-400">
                  Includes {overview.sampleCount} sample preview projects
                </span>
              )}
            </div>

            <h2
              id="projects-overview-heading"
              className="mt-3 text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
            >
              Project Portfolio Manager
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Organize academic, personal, and hackathon builds with stack
              tags, GitHub links, and deployment proofs. Saved locally in{' '}
              <code className="text-slate-300">localStorage</code> (not synced
              to Flask/MySQL yet).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Sample Data</span>
            </button>

            <button
              type="button"
              onClick={onAddProject}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Project</span>
            </button>
          </div>
        </div>

        {/* Portfolio Completion Progress Strip */}
        <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#080C15] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Portfolio Completion Progress
            </span>
            <span className="font-mono text-[11px] text-[#14B8A6] tabular-nums">
              {overview.completed} of {overview.total} shipped ({overview.completionRate}%)
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={overview.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Completed projects percentage"
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6] transition-all duration-300"
              style={{ width: `${overview.completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* 5 Overview KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Total Projects
          </p>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.total}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            In portfolio
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Planned
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-200 tabular-nums">
            {overview.planned}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Scoped / queued
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            In Progress
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#60A5FA] tabular-nums">
            {overview.inProgress}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Active builds
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Completed
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.completed}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Ready to showcase
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            On Hold
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-300 tabular-nums">
            {overview.onHold}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Paused items
          </p>
        </div>
      </div>
    </section>
  )
}
