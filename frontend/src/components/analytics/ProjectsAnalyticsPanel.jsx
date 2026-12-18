import { Link } from 'react-router-dom'
import { ArrowUpRight, FolderGit2 } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ANALYTICS_TOOLTIP_STYLE } from './chartTheme'
import {
  AnalyticsChartCard,
  AnalyticsEmptyChart,
} from './AnalyticsChartCard'

export function ProjectsAnalyticsPanel({ projects, provenance }) {
  const { overview, statusDistribution, technologyDistribution, recentUpdates } =
    projects

  const nonZeroStatuses = statusDistribution.filter((s) => s.count > 0)
  const hasProjects = overview.total > 0

  return (
    <section
      aria-labelledby="analytics-projects-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-4 w-4 text-[#3B82F6]" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Projects Analytics
            </span>
            {provenance?.sampleCount > 0 && (
              <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                Includes {provenance.sampleCount} sample
              </span>
            )}
          </div>
          <h2
            id="analytics-projects-heading"
            className="mt-1.5 text-lg font-semibold text-white"
          >
            Portfolio Status &amp; Technology Coverage
          </h2>
        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
        >
          <span>Open Projects</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Metrics Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">Total</p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.total}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Planned
          </p>
          <p className="mt-1.5 text-xl font-semibold text-slate-300 tabular-nums">
            {overview.planned}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            In Progress
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#60A5FA] tabular-nums">
            {overview.inProgress}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Completed
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.completed}
          </p>
        </div>
        <div className="col-span-2 rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            On Hold
          </p>
          <p className="mt-1.5 text-xl font-semibold text-amber-300 tabular-nums">
            {overview.onHold}
          </p>
        </div>
      </div>

      {/* 3 Charts / Visualizations */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <AnalyticsChartCard
            eyebrow="01 · Status Split"
            title="Project Status Distribution"
          >
            {!hasProjects ? (
              <AnalyticsEmptyChart message="No projects in this date window." />
            ) : (
              <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={nonZeroStatuses}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={66}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {nonZeroStatuses.map((entry) => (
                          <Cell key={entry.status} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-white/[0.06] pt-2.5 font-mono text-[10px]">
                  {statusDistribution.map((entry) => (
                    <div
                      key={entry.status}
                      className="flex items-center justify-between text-slate-300"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        {entry.status}
                      </span>
                      <span className="text-white tabular-nums">
                        {entry.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </AnalyticsChartCard>
        </div>

        <div className="lg:col-span-4">
          <AnalyticsChartCard
            eyebrow="02 · Tech Stack"
            title="Technology Usage Distribution"
          >
            {technologyDistribution.length === 0 ? (
              <AnalyticsEmptyChart message="No technology tags in this date window." />
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={technologyDistribution.slice(0, 8)}
                    layout="vertical"
                    margin={{ top: 4, right: 14, left: 6, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="technology"
                      width={92}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    <Bar
                      dataKey="count"
                      name="Projects"
                      fill="#3B82F6"
                      radius={[0, 4, 4, 0]}
                      barSize={12}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </AnalyticsChartCard>
        </div>

        <div className="lg:col-span-4">
          <AnalyticsChartCard
            eyebrow="03 · Completion Overview"
            title="Completion Rate & Recent Updates"
          >
            <div className="space-y-3">
              <div className="rounded-xl border border-white/[0.06] bg-[#070B13] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Shipped Ratio</span>
                  <span className="font-mono font-semibold text-[#14B8A6] tabular-nums">
                    {overview.completionRate}% ({overview.completed}/{overview.total})
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                    style={{ width: `${overview.completionRate}%` }}
                  />
                </div>
              </div>

              {recentUpdates.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No recent project updates in this window.
                </p>
              ) : (
                <ul className="space-y-2">
                  {recentUpdates.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0B101C] px-3 py-2 text-xs"
                    >
                      <span className="truncate font-medium text-slate-200">
                        {p.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-[#60A5FA]">
                        {p.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </AnalyticsChartCard>
        </div>
      </div>
    </section>
  )
}
