import { ArrowRight, AlertCircle, Layers } from 'lucide-react'
import { FRAGMENTED_ITEMS } from '../data/homepageData'
import { Reveal } from './Reveal'

export function ProblemSection() {
  return (
    <section
      id="about"
      className="border-b border-white/[0.07] bg-[#080C14] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Editorial Narrative Column */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#3B82F6]">
                The Problem
              </p>
              <h2 className="mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl">
                Preparation breaks down when your progress lives across eleven
                disconnected tabs.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-400">
                Most candidates don&apos;t struggle because they aren&apos;t
                working hard. They stall because solved problems sit unreviewed
                in forgotten spreadsheets, project tradeoffs stay buried in old
                commits, and interview feedback vanishes before the next loop.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-400">
                Without a single system of record, you end up guessing what to
                revise next—instead of knowing exactly where you stand.
              </p>

              <div className="mt-8 border-t border-white/[0.07] pt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                      6+ tools
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Average setup across sheets, notes, bookmarks, and docs
                    </p>
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-semibold text-[#14B8A6] tabular-nums">
                      1 system
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Unified practice, skill telemetry, and interview readiness
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Storytelling Diagram: Fragmented -> Unified */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B101B] p-5 sm:p-7">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                  <span className="font-mono text-xs text-slate-400">
                    01 / Fragmented Prep State
                  </span>
                  <span className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                    High context-switching cost
                  </span>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {FRAGMENTED_ITEMS.map((item) => (
                    <div
                      key={item.source}
                      className="rounded-lg border border-dashed border-white/[0.1] bg-[#080B13] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-xs text-slate-300">
                          {item.source}
                        </span>
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      </div>
                      <p className="mt-2 text-xs text-slate-500">{item.issue}</p>
                      <div className="mt-3 inline-block rounded border border-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                        {item.state}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Convergence Connector */}
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/15 to-[#2563EB]/50" />
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/35 bg-[#2563EB]/10 px-3 py-1 font-mono text-[11px] text-[#60A5FA]">
                    <span>Consolidated into Cadence</span>
                    <ArrowRight className="h-3 w-3" />
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent via-white/15 to-[#2563EB]/50" />
                </div>

                {/* Unified Output Strip */}
                <div className="rounded-lg border border-[#2563EB]/30 bg-[#0E1526] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Layers className="h-4 w-4 text-[#3B82F6]" />
                      <span className="text-sm font-medium text-white">
                        One Structured Readiness Graph
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#14B8A6]">
                      Zero manual syncing
                    </span>
                  </div>
                  <div className="mt-4 grid gap-2.5 text-xs text-slate-300 sm:grid-cols-3">
                    <div className="rounded border border-white/[0.07] bg-[#0A0F1B] px-3 py-2">
                      Pattern-tagged DSA recall
                    </div>
                    <div className="rounded border border-white/[0.07] bg-[#0A0F1B] px-3 py-2">
                      Project STAR proof bank
                    </div>
                    <div className="rounded border border-white/[0.07] bg-[#0A0F1B] px-3 py-2">
                      Company pipeline &amp; debriefs
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
