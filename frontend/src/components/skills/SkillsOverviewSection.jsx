import { Plus, RefreshCw } from 'lucide-react'

export function SkillsOverviewSection({
  overview,
  isLoading,
  onAddSkill,
  onRefresh,
}) {
  return (
    <section aria-labelledby="skills-overview-heading" className="space-y-4">
      <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2
              id="skills-overview-heading"
              className="text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
            >
              Technical Skills Matrix
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Maintain your languages, frameworks, databases, and tooling
              grouped by domain. Proficiency tags reflect self-assessed comfort
              levels persisted in MySQL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={onAddSkill}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Skill</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Overview Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Total Skills
          </p>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.total}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            In catalog
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Beginner
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-300 tabular-nums">
            {overview.beginner}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Foundational
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Intermediate
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#60A5FA] tabular-nums">
            {overview.intermediate}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Project-ready
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Advanced
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.advanced}
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Interview-fluent
          </p>
        </div>
      </div>
    </section>
  )
}
