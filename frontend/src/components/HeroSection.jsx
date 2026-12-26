import { ArrowRight, Code2, GraduationCap, Sparkles, Trophy } from 'lucide-react'
import { Reveal } from './Reveal'

export function HeroSection({ onOpenAccess }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#070A10] py-16 sm:py-24 lg:py-28"
    >
      {/* Ambient SaaS Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-[#2563EB]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-1/6 h-80 w-80 rounded-full bg-[#8B5CF6]/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 h-72 w-72 rounded-full bg-[#14B8A6]/15 blur-[110px]"
      />

      <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Copy */}
        <div className="lg:col-span-6">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/30 bg-[#2563EB]/10 px-3.5 py-1 text-xs font-medium text-[#93C5FD]">
              <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" />
              <span>Cadence · Placement Preparation Platform</span>
            </div>

            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-[56px]">
              Prepare. Practice.{' '}
              <span className="bg-gradient-to-r from-[#60A5FA] via-[#818CF8] to-[#14B8A6] bg-clip-text text-transparent">
                Progress.
              </span>
            </h1>

            <p className="mt-4 text-base font-medium italic tracking-tight text-[#A5B4FC] sm:text-lg">
              &ldquo;Dream big, prepare well, achieve more.&rdquo;
            </p>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Cadence helps students organize their entire placement preparation
              in one unified platform — from daily coding practice and aptitude
              challenges to mock interviews, projects, skills, and goals.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenAccess('signup')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#14B8A6] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:scale-[1.02] hover:brightness-110 cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>
        </div>

        {/* Right Creative Placement & Coding Illustration */}
        <div className="lg:col-span-6">
          <Reveal delay={100}>
            <div className="relative mx-auto max-w-[520px] rounded-3xl border border-white/[0.1] bg-gradient-to-b from-[#0E1525] to-[#080C15] p-6 shadow-[0_25px_70px_rgba(0,0,0,0.65)]">
              {/* Top Window Dots */}
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.07] pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#14B8A6]/80" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Cadence Workspace
                </span>
              </div>

              {/* Vector Coding + Achievement Scene */}
              <svg
                viewBox="0 0 460 300"
                className="h-auto w-full"
                role="img"
                aria-label="Illustration of coding preparation, growth analytics, and placement achievement"
              >
                <defs>
                  <linearGradient id="heroGradBlue" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="50%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#14B8A6" />
                  </linearGradient>
                  <linearGradient id="heroAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Subtle grid lines */}
                <g stroke="rgba(255,255,255,0.04)" strokeWidth="1">
                  <line x1="20" y1="60" x2="440" y2="60" />
                  <line x1="20" y1="120" x2="440" y2="120" />
                  <line x1="20" y1="180" x2="440" y2="180" />
                  <line x1="20" y1="240" x2="440" y2="240" />
                </g>

                {/* Laptop Frame */}
                <rect
                  x="70"
                  y="52"
                  width="320"
                  height="185"
                  rx="14"
                  fill="#0B1120"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.5"
                />
                {/* Laptop Screen Top Bar */}
                <rect
                  x="84"
                  y="66"
                  width="292"
                  height="22"
                  rx="6"
                  fill="#111A2E"
                />
                <circle cx="98" cy="77" r="3" fill="#3B82F6" />
                <circle cx="109" cy="77" r="3" fill="#8B5CF6" />
                <circle cx="120" cy="77" r="3" fill="#14B8A6" />

                {/* Code Editor Lines on Left of Screen */}
                <rect x="92" y="102" width="70" height="7" rx="3.5" fill="#3B82F6" opacity="0.85" />
                <rect x="104" y="116" width="96" height="7" rx="3.5" fill="#8B5CF6" opacity="0.7" />
                <rect x="104" y="130" width="84" height="7" rx="3.5" fill="#14B8A6" opacity="0.8" />
                <rect x="92" y="144" width="60" height="7" rx="3.5" fill="#64748B" opacity="0.65" />
                <rect x="92" y="166" width="110" height="7" rx="3.5" fill="#3B82F6" opacity="0.6" />
                <rect x="104" y="180" width="92" height="7" rx="3.5" fill="#14B8A6" opacity="0.7" />
                <rect x="92" y="194" width="76" height="7" rx="3.5" fill="#8B5CF6" opacity="0.5" />

                {/* Growth Curve Card on Right of Screen */}
                <rect
                  x="228"
                  y="100"
                  width="140"
                  height="112"
                  rx="10"
                  fill="#070B14"
                  stroke="rgba(255,255,255,0.1)"
                />
                <path
                  d="M242 190 L268 172 L292 178 L320 144 L354 122 L354 198 L242 198 Z"
                  fill="url(#heroAreaFill)"
                />
                <path
                  d="M242 190 L268 172 L292 178 L320 144 L354 122"
                  fill="none"
                  stroke="url(#heroGradBlue)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="354" cy="122" r="5" fill="#14B8A6" />

                {/* Laptop Base */}
                <path
                  d="M42 238 H418 L402 254 H58 Z"
                  fill="#151E32"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />
                <rect x="195" y="242" width="70" height="4" rx="2" fill="#334155" />

                {/* Graduation Cap Accent (Top Right) */}
                <g transform="translate(362, 16)">
                  <rect
                    x="0"
                    y="0"
                    width="64"
                    height="64"
                    rx="16"
                    fill="#0F172A"
                    stroke="rgba(96,165,250,0.4)"
                  />
                  <path
                    d="M32 18 L52 27 L32 36 L12 27 Z"
                    fill="#60A5FA"
                  />
                  <path
                    d="M21 32 V42 C21 45 43 45 43 42 V32"
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="50"
                    y1="28"
                    x2="50"
                    y2="42"
                    stroke="#A78BFA"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>

                {/* Achievement Badge (Bottom Left) */}
                <g transform="translate(22, 200)">
                  <rect
                    x="0"
                    y="0"
                    width="60"
                    height="60"
                    rx="16"
                    fill="#0F172A"
                    stroke="rgba(20,184,166,0.45)"
                  />
                  <circle cx="30" cy="26" r="11" fill="none" stroke="#14B8A6" strokeWidth="2.5" />
                  <path
                    d="M25 26 L29 30 L36 22"
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="18" y="43" width="24" height="5" rx="2.5" fill="#60A5FA" opacity="0.8" />
                </g>
              </svg>

              {/* Bottom Floating Highlight Pills */}
              <div className="mt-4 grid grid-cols-3 gap-2.5 text-[11px]">
                <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0B101C] px-3 py-2 text-slate-200">
                  <Code2 className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                  <span className="truncate">DSA &amp; Skills</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0B101C] px-3 py-2 text-slate-200">
                  <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />
                  <span className="truncate">Aptitude &amp; Goals</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0B101C] px-3 py-2 text-slate-200">
                  <Trophy className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]" />
                  <span className="truncate">Mock Readiness</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
