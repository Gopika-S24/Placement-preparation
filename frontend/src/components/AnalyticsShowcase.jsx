import { useState } from 'react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  ANALYTICS_TIMEFRAMES,
  DOMAIN_MASTERY_SERIES,
} from '../data/homepageData'
import { Reveal } from './Reveal'

export function AnalyticsShowcase() {
  const [timeframe, setTimeframe] = useState('12w')
  const activeData = ANALYTICS_TIMEFRAMES[timeframe]

  return (
    <section
      id="analytics"
      className="border-b border-white/[0.07] bg-[#070A10] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#3B82F6]">
                Progress Telemetry
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                Real analytics built for serious preparation.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-400">
                Track problem-solving velocity, spaced-revision retention, and
                domain coverage side by side—no vanity graphs.
              </p>
            </div>

            {/* Interactive Timeframe Toggle */}
            <div
              role="group"
              aria-label="Analytics timeframe"
              className="inline-flex self-start rounded-lg border border-white/[0.08] bg-[#0B101B] p-1"
            >
              {Object.entries(ANALYTICS_TIMEFRAMES).map(([key, cfg]) => {
                const isSelected = timeframe === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTimeframe(key)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cfg.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Analytics Surface Frame */}
          <div className="mt-10 overflow-hidden rounded-xl border border-white/[0.09] bg-[#0B101B]">
            {/* KPI Telemetry Strip */}
            <div className="grid grid-cols-2 border-b border-white/[0.07] sm:grid-cols-4">
              <div className="border-b border-r border-white/[0.07] p-5 sm:border-b-0">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Readiness Index
                </div>
                <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                  <span className="text-2xl font-semibold text-white">
                    {activeData.headlineMetric}
                  </span>
                  <span className="font-mono text-xs text-[#14B8A6]">
                    {activeData.metricDelta}
                  </span>
                </div>
              </div>
              <div className="border-b border-white/[0.07] p-5 sm:border-b-0 sm:border-r">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Problems Verified
                </div>
                <div className="mt-2 text-2xl font-semibold text-white tabular-nums">
                  {activeData.problemsVerified}
                </div>
              </div>
              <div className="border-r border-white/[0.07] p-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Deep-Work Streak
                </div>
                <div className="mt-2 text-2xl font-semibold text-[#3B82F6] tabular-nums">
                  {activeData.streakDays}
                </div>
              </div>
              <div className="p-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Mock Round Avg
                </div>
                <div className="mt-2 text-2xl font-semibold text-white tabular-nums">
                  {activeData.mockScore}
                </div>
              </div>
            </div>

            {/* Dual Recharts Panels */}
            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12">
              {/* Velocity & Recall Area Chart */}
              <div className="rounded-lg border border-white/[0.07] bg-[#070B13] p-5 lg:col-span-7">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-medium text-white">
                      Practice &amp; Spaced Revision Velocity
                    </h3>
                    <p className="text-xs text-slate-500">
                      New problems solved vs. recall reviews completed
                    </p>
                  </div>
                  <div className="flex items-center gap-4 font-mono text-[11px]">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
                      Problems
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
                      Revisions
                    </span>
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={activeData.velocity}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="analyticsBlue"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#3B82F6"
                            stopOpacity={0.25}
                          />
                          <stop
                            offset="100%"
                            stopColor="#3B82F6"
                            stopOpacity={0}
                          />
                        </linearGradient>
                        <linearGradient
                          id="analyticsTeal"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#14B8A6"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="100%"
                            stopColor="#14B8A6"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        stroke="rgba(255,255,255,0.05)"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="period"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748B', fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748B', fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0A0F1A',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#F8FAFC',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="problems"
                        name="Problems Solved"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        fill="url(#analyticsBlue)"
                      />
                      <Area
                        type="monotone"
                        dataKey="revision"
                        name="Spaced Revisions"
                        stroke="#14B8A6"
                        strokeWidth={2}
                        fill="url(#analyticsTeal)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Domain Coverage Horizontal Bar Chart */}
              <div className="rounded-lg border border-white/[0.07] bg-[#070B13] p-5 lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-white">
                      Domain Readiness Coverage
                    </h3>
                    <p className="text-xs text-slate-500">
                      Weighted confidence across interview pillars
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#14B8A6]">
                    Target 80%+
                  </span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={DOMAIN_MASTERY_SERIES}
                      layout="vertical"
                      margin={{ top: 4, right: 14, left: 6, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="rgba(255,255,255,0.05)"
                        strokeDasharray="3 3"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748B', fontSize: 11 }}
                      />
                      <YAxis
                        type="category"
                        dataKey="domain"
                        width={102}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#CBD5E1', fontSize: 11 }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                        contentStyle={{
                          backgroundColor: '#0A0F1A',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#F8FAFC',
                        }}
                      />
                      <Bar
                        dataKey="score"
                        name="Readiness %"
                        fill="#3B82F6"
                        radius={[0, 4, 4, 0]}
                        barSize={16}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
