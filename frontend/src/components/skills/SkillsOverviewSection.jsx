import { Database, Plus, RotateCcw } from 'lucide-react'

export function SkillsOverviewSection({
  overview,
  onAddSkill,
  onResetSample,
}) {
  return (
    <section aria-labelledby="skills-overview-heading" className="space-y-4">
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
                  Includes {overview.sampleCount} sample preview skills
                </span>
              )}
            </div>

            <h2
              id="skills-overview-heading"
              className="mt-3 text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl"
            >
              Technical Skills Matrix
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Maintain your languages, frameworks, databases, and tooling
              grouped by domain. Proficiency tags reflect self-assessed comfort
              levels (not test scores) and persist locally in{' '}
              <code className="text-slate-300">localStorage</code>.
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
              onClick={onAddSkill}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Skill</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5 Overview Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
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

        <div className="col-span-2 rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Categories Active
          </p>
          <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
            {overview.categoriesCovered} / 6
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Domain coverage
          </p>
        </div>
      </div>
    </section>
  )
}
