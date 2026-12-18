export function AnalyticsChartCard({
  eyebrow,
  title,
  subtitle,
  headerRight,
  children,
}) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#080C15] p-4 sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-start justify-between gap-2">
        <div>
          {eyebrow && (
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              {eyebrow}
            </p>
          )}
          <h3 className="mt-0.5 text-sm font-semibold text-white">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p>
          )}
        </div>
        {headerRight}
      </div>
      {children}
    </div>
  )
}

export function AnalyticsEmptyChart({ message }) {
  return (
    <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#070B13] px-4 text-center text-xs text-slate-500">
      {message}
    </div>
  )
}
