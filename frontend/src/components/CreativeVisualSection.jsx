import { Reveal } from './Reveal'

export function CreativeVisualSection() {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.07] bg-[#070A10] py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6366F1]/15 blur-[120px]"
      />

      <div className="relative mx-auto max-w-[1100px] px-5 sm:px-8">
        <Reveal>
          <div className="rounded-3xl border border-white/[0.09] bg-gradient-to-br from-[#0D1322] via-[#0B101C] to-[#080C15] p-8 sm:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="text-center lg:col-span-6 lg:text-left">
                <span className="inline-flex rounded-full border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#14B8A6]">
                  Consistency Wins
                </span>
                <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
                  Small Steps...{' '}
                  <span className="bg-gradient-to-r from-[#60A5FA] via-[#A78BFA] to-[#14B8A6] bg-clip-text text-transparent">
                    Big Placements!
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-6">
                <svg
                  viewBox="0 0 420 230"
                  className="mx-auto h-auto w-full max-w-[420px]"
                  role="img"
                  aria-label="Illustration of laptop, graduation cap, checklist, coding symbols, and placement trophy"
                >
                  <defs>
                    <linearGradient id="creativeStepGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="50%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#14B8A6" />
                    </linearGradient>
                  </defs>

                  {/* Ascending Stepping Stones */}
                  <rect x="28" y="166" width="64" height="36" rx="8" fill="#0F172A" stroke="rgba(59,130,246,0.4)" />
                  <text x="60" y="188" textAnchor="middle" fill="#60A5FA" fontSize="13" fontFamily="monospace">&lt;/&gt;</text>

                  <rect x="114" y="132" width="76" height="70" rx="10" fill="#0F172A" stroke="rgba(139,92,246,0.4)" />
                  {/* Checklist inside second step */}
                  <circle cx="132" cy="153" r="4" fill="#14B8A6" />
                  <rect x="142" y="150" width="36" height="5" rx="2.5" fill="#94A3B8" />
                  <circle cx="132" cy="169" r="4" fill="#14B8A6" />
                  <rect x="142" y="166" width="32" height="5" rx="2.5" fill="#94A3B8" />
                  <circle cx="132" cy="185" r="4" fill="#60A5FA" />
                  <rect x="142" y="182" width="28" height="5" rx="2.5" fill="#64748B" />

                  {/* Laptop on third step */}
                  <rect x="212" y="88" width="94" height="114" rx="12" fill="#0F172A" stroke="rgba(20,184,166,0.45)" />
                  <rect x="226" y="106" width="66" height="44" rx="6" fill="#070B13" stroke="rgba(255,255,255,0.12)" />
                  <path d="M218 154 H300 L295 162 H223 Z" fill="#1E293B" />
                  <text x="259" y="132" textAnchor="middle" fill="#14B8A6" fontSize="12" fontFamily="monospace">{'{ }'}</text>

                  {/* Trophy & Graduation Cap on peak */}
                  <rect x="326" y="42" width="70" height="160" rx="14" fill="url(#creativeStepGrad)" opacity="0.18" />
                  <rect x="326" y="42" width="70" height="160" rx="14" fill="none" stroke="url(#creativeStepGrad)" strokeWidth="1.5" />
                  {/* Graduation Cap */}
                  <path d="M361 64 L383 74 L361 84 L339 74 Z" fill="#60A5FA" />
                  <path d="M349 79 V89 C349 92 373 92 373 89 V79" fill="none" stroke="#14B8A6" strokeWidth="2" />
                  {/* Trophy */}
                  <path d="M349 118 H373 V130 C373 138 368 143 361 143 C354 143 349 138 349 130 Z" fill="#F59E0B" />
                  <rect x="358" y="143" width="6" height="12" fill="#F59E0B" />
                  <rect x="350" y="155" width="22" height="5" rx="2.5" fill="#F59E0B" />

                  {/* Connecting Arc */}
                  <path
                    d="M60 154 C140 112, 220 74, 355 34"
                    fill="none"
                    stroke="url(#creativeStepGrad)"
                    strokeWidth="2.5"
                    strokeDasharray="5 5"
                  />
                </svg>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
