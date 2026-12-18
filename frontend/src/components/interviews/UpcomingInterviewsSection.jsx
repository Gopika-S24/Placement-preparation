import { CalendarClock, Clock, RefreshCw } from 'lucide-react'

export function UpcomingInterviewsSection({
  upcomingScheduled,
  onSelectInterview,
  onUpdateStatus,
}) {
  return (
    <section
      aria-labelledby="upcoming-interviews-heading"
      className="rounded-2xl border border-white/[0.08] bg-[#0B101C] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.07] pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
            Scheduled Queue
          </p>
          <h2
            id="upcoming-interviews-heading"
            className="mt-1 text-base font-semibold text-white"
          >
            Upcoming Scheduled Interviews
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Future mock rounds with Scheduled status only (Completed and
            Cancelled rounds are excluded).
          </p>
        </div>
        <span className="font-mono text-[11px] text-[#60A5FA] tabular-nums">
          {upcomingScheduled.length}{' '}
          {upcomingScheduled.length === 1 ? 'upcoming' : 'upcoming'}
        </span>
      </div>

      {upcomingScheduled.length === 0 ? (
        <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#080C15] p-5 text-xs text-slate-400">
          No future interviews are currently scheduled. Add a new mock
          interview with status <strong className="text-slate-200">Scheduled</strong>{' '}
          to see it here.
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingScheduled.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[#2563EB]/25 bg-[#080C15] p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded border border-[#3B82F6]/30 bg-[#2563EB]/15 px-2 py-0.5 font-mono text-[10px] text-[#93C5FD]">
                    {item.type}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#14B8A6] tabular-nums">
                    <CalendarClock className="h-3 w-3" />
                    {item.interviewDate}
                  </span>
                </div>

                <h3 className="mt-2.5 text-sm font-semibold text-white">
                  <button
                    type="button"
                    onClick={() => onSelectInterview(item)}
                    className="text-left hover:text-[#60A5FA] cursor-pointer"
                  >
                    {item.title}
                  </button>
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  {item.companyName} · {item.category}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 tabular-nums">
                  <Clock className="h-3 w-3" />
                  {item.durationMinutes} mins
                </span>

                <button
                  type="button"
                  onClick={() => onUpdateStatus(item)}
                  className="inline-flex items-center gap-1 rounded border border-white/[0.1] bg-[#0B101C] px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Update Status</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
