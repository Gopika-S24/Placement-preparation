import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'

function toneStyle(tone) {
  if (tone === 'positive') {
    return {
      border: 'border-[#14B8A6]/30 bg-[#14B8A6]/[0.06]',
      badge: 'text-[#14B8A6]',
      Icon: CheckCircle2,
    }
  }
  if (tone === 'attention') {
    return {
      border: 'border-amber-400/30 bg-amber-400/[0.06]',
      badge: 'text-amber-300',
      Icon: AlertTriangle,
    }
  }
  return {
    border: 'border-white/[0.08] bg-[#080C15]',
    badge: 'text-[#60A5FA]',
    Icon: Info,
  }
}

export function AnalyticsInsightsSection({ insights }) {
  const { observations = [], recommendations = [], inactiveAreas = [] } = insights

  return (
    <section
      aria-labelledby="analytics-insights-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#14B8A6]">
            Cross-Module Summary
          </p>
          <h2
            id="analytics-insights-heading"
            className="mt-1 text-lg font-semibold text-white"
          >
            Placement Insights &amp; Improvement Areas
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Factual observations and actionable recommendations derived directly
            from MySQL records.
          </p>
        </div>

        {inactiveAreas.length > 0 && (
          <div className="rounded-lg border border-white/[0.08] bg-[#080C15] px-3 py-1.5 font-mono text-[11px] text-slate-300">
            No records yet: {inactiveAreas.join(', ')}
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {observations.map((obs) => {
          const { border, badge, Icon } = toneStyle(obs.tone)
          return (
            <article
              key={obs.module}
              className={`rounded-xl border p-4 ${border}`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 shrink-0 ${badge}`} />
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider ${badge}`}
                >
                  {obs.module}
                </span>
              </div>
              <h3 className="mt-2 text-xs font-semibold text-white sm:text-sm">
                {obs.headline}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {obs.detail}
              </p>
            </article>
          )
        })}
      </div>

      {recommendations.length > 0 && (
        <div className="border-t border-white/[0.07] pt-4">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-amber-300">
            Recommended Next Actions
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {recommendations.map((rec, idx) => (
              <div
                key={`${rec.module}-${idx}`}
                className="rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-200">
                    {rec.title}
                  </span>
                  <span className="rounded border border-amber-400/30 bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] uppercase text-amber-300">
                    {rec.priority}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-300">
                  {rec.metric}
                </p>
                <p className="mt-1 text-slate-400">{rec.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
