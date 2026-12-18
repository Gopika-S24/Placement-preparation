import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { WORKFLOW_STEPS } from '../data/homepageData'
import { Reveal } from './Reveal'

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0)
  const current = WORKFLOW_STEPS[activeStep]

  return (
    <section
      id="how-it-works"
      className="border-b border-white/[0.07] bg-[#080C14] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#14B8A6]">
              How It Works
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Three steps from scattered effort to measurable readiness.
            </h2>
          </div>

          {/* 3-Step Horizontal Architectural Rail */}
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((item, idx) => {
              const isSelected = idx === activeStep
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`group relative flex flex-col justify-between rounded-xl border p-6 text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-[#2563EB]/60 bg-[#0D1424]'
                      : 'border-white/[0.08] bg-[#0B101B] hover:border-white/[0.16]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs font-medium ${
                          isSelected ? 'text-[#3B82F6]' : 'text-slate-500'
                        }`}
                      >
                        STEP {item.step}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full transition-colors ${
                          isSelected ? 'bg-[#14B8A6]' : 'bg-white/15'
                        }`}
                      />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                    <span
                      className={
                        isSelected ? 'text-[#60A5FA]' : 'text-slate-500'
                      }
                    >
                      {isSelected ? 'Inspecting output below' : 'Select step'}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Live Step Artifact Strip */}
          <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#0A0E18] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3.5">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#14B8A6]" />
                <span className="font-mono text-xs text-slate-200">
                  Step {current.step} Output — {current.artifactLabel}
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                workspace telemetry preview
              </span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {current.artifactLines.map((line) => (
                <div
                  key={line}
                  className="rounded-md border border-white/[0.06] bg-[#070A10] px-3.5 py-2.5 font-mono text-xs text-slate-300"
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
