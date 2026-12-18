import { Link } from 'react-router-dom'
import { ArrowUpRight, Award } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

export function SkillsAnalyticsPanel({ skills, provenance }) {
  const { overview, categoryDistribution, proficiencyDistribution } = skills
  const hasSkills = overview.total > 0

  return (
    <section
      aria-labelledby="analytics-skills-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Award className="h-4 w-4 text-[#3B82F6]" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Technical Skills Analytics · Self-Reported Inventory
            </span>
            {provenance?.sampleCount > 0 && (
              <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                Includes {provenance.sampleCount} sample
              </span>
            )}
          </div>
          <h2
            id="analytics-skills-heading"
            className="mt-1.5 text-lg font-semibold text-white"
          >
            Self-Reported Skill Coverage
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Proficiency tiers reflect student self-assessments stored in the
            Skills module, not independently verified exam scores. Date filters
            do not apply because skill records do not track practice history.
          </p>
        </div>

        <Link
          to="/skills"
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
        >
          <span>Open Skills</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Metrics Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Total Skills
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.total}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Beginner (Self-Reported)
          </p>
          <p className="mt-1.5 text-xl font-semibold text-slate-300 tabular-nums">
            {overview.beginner}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Intermediate (Self-Reported)
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#60A5FA] tabular-nums">
            {overview.intermediate}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Advanced (Self-Reported)
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
            {overview.advanced}
          </p>
        </div>
        <div className="col-span-2 rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5 sm:col-span-1">
          <p className="font-mono text-[10px] uppercase text-slate-500">
            Categories Active
          </p>
          <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
            {overview.categoriesCovered} / 6
          </p>
        </div>
      </div>

      {/* 3 Charts */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <AnalyticsChartCard
            eyebrow="01 · Self-Reported Tiers"
            title="Skill Proficiency Distribution"
          >
            {!hasSkills ? (
              <AnalyticsEmptyChart message="No skills recorded yet." />
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={proficiencyDistribution}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="level"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    <Bar
                      dataKey="count"
                      name="Skills"
                      radius={[4, 4, 0, 0]}
                      barSize={30}
                    >
                      {proficiencyDistribution.map((entry) => (
                        <Cell key={entry.level} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </AnalyticsChartCard>
        </div>

        <div className="lg:col-span-4">
          <AnalyticsChartCard
            eyebrow="02 · Domain Count"
            title="Category-wise Skill Distribution"
          >
            {!hasSkills ? (
              <AnalyticsEmptyChart message="No skills recorded yet." />
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryDistribution}
                    margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="shortLabel"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 10 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    <Bar
                      dataKey="total"
                      name="Skills"
                      fill="#3B82F6"
                      radius={[4, 4, 0, 0]}
                      barSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </AnalyticsChartCard>
        </div>

        <div className="lg:col-span-4">
          <AnalyticsChartCard
            eyebrow="03 · Stacked Breakdown"
            title="Proficiency Comparison by Category"
          >
            {!hasSkills ? (
              <AnalyticsEmptyChart message="No skills recorded yet." />
            ) : (
              <div className="h-56 w-full rounded-xl border border-white/[0.06] bg-[#070B13] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryDistribution}
                    margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="shortLabel"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#CBD5E1', fontSize: 10 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={ANALYTICS_TOOLTIP_STYLE} />
                    <Bar dataKey="Advanced" stackId="s" fill="#14B8A6" barSize={20} />
                    <Bar dataKey="Intermediate" stackId="s" fill="#3B82F6" barSize={20} />
                    <Bar
                      dataKey="Beginner"
                      stackId="s"
                      fill="#64748B"
                      radius={[4, 4, 0, 0]}
                      barSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </AnalyticsChartCard>
        </div>
      </div>
    </section>
  )
}
