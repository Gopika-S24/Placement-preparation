import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const TOOLTIP_STYLE = {
  backgroundColor: '#0A0F1A',
  borderColor: 'rgba(255,255,255,0.12)',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#F8FAFC',
}

const TOOLTIP_ITEM_STYLE = { color: '#F8FAFC' }
const TOOLTIP_LABEL_STYLE = { color: '#94A3B8', marginBottom: '2px' }

export function SkillsVisualizationSection({
  categoryDistribution,
  proficiencyDistribution,
  totalSkills,
}) {
  return (
    <section
      aria-labelledby="skills-viz-heading"
      className="grid gap-6 lg:grid-cols-12"
    >
      {/* Category-wise Skill Distribution */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Domain Coverage
            </p>
            <h3
              id="skills-viz-heading"
              className="mt-1 text-sm font-semibold text-white"
            >
              Category-wise Skill Distribution
            </h3>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#10B981]" />
              Expert
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#14B8A6]" />
              Advanced
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#3B82F6]" />
              Intermediate
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#64748B]" />
              Beginner
            </span>
          </div>
        </div>

        <div className="h-60 w-full rounded-xl border border-white/[0.07] bg-[#070B13] p-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer={false}
              data={categoryDistribution}
              margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                stroke="rgba(255,255,255,0.05)"
                vertical={false}
              />
              <XAxis
                dataKey="shortLabel"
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
              <Tooltip
                cursor={false}
                contentStyle={TOOLTIP_STYLE}
                itemStyle={TOOLTIP_ITEM_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
              />
              <Bar
                dataKey="Expert"
                stackId="proficiency"
                fill="#10B981"
                barSize={26}
                activeBar={false}
              />
              <Bar
                dataKey="Advanced"
                stackId="proficiency"
                fill="#14B8A6"
                barSize={26}
                activeBar={false}
              />
              <Bar
                dataKey="Intermediate"
                stackId="proficiency"
                fill="#3B82F6"
                barSize={26}
                activeBar={false}
              />
              <Bar
                dataKey="Beginner"
                stackId="proficiency"
                fill="#64748B"
                radius={[4, 4, 0, 0]}
                barSize={26}
                activeBar={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Self-Assessed Proficiency Distribution */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6 lg:col-span-5">
        <div className="mb-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
            Self-Assessed Distribution
          </p>
          <h3 className="mt-1 text-sm font-semibold text-white">
            Proficiency Level Breakdown
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Counts reflect your self-selected readiness tiers, not measured exam
            scores.
          </p>
        </div>

        <div className="space-y-3.5">
          {proficiencyDistribution.map((item) => {
            const share =
              totalSkills > 0 ? Math.round((item.count / totalSkills) * 100) : 0
            return (
              <div
                key={item.level}
                className="rounded-xl border border-white/[0.07] bg-[#080C15] p-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-white">{item.level}</span>
                  <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                    {item.count} {item.count === 1 ? 'skill' : 'skills'} ({share}% of stack)
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${share}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
