import { Link } from 'react-router-dom'
import { ArrowLeft, Layers } from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'

export function ModulePlaceholderPage({ title, description, endpoints = [] }) {
  return (
    <WorkspaceLayout
      title={title}
      subtitle="Module scheduled in the frontend roadmap"
    >
      <div className="mx-auto max-w-2xl rounded-2xl border border-white/[0.09] bg-[#0B101C] p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#080C15] px-3 py-1">
          <Layers className="h-3.5 w-3.5 text-[#3B82F6]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
            Upcoming Module
          </span>
        </div>

        <h2 className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-white">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {description}
        </p>

        {endpoints.length > 0 && (
          <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#080C15] p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#60A5FA]">
              Planned API Contract Endpoints
            </p>
            <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-slate-300">
              {endpoints.map((ep) => (
                <li key={ep}>{ep}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    </WorkspaceLayout>
  )
}
