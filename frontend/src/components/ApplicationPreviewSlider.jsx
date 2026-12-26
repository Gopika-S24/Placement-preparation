import { useEffect, useState } from 'react'
import {
  Award,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  FolderGit2,
  MessageSquareCheck,
  Pause,
  Play,
  Target,
  User,
} from 'lucide-react'
import { BrandMark } from './Navbar'
import { Reveal } from './Reveal'

const SLIDES = [
  {
    id: 'dashboard',
    title: 'Dashboard & Analytics',
    description:
      'Monitor your Placement Readiness Score, preparation metrics, weekly trends, and personalized improvement areas in one view.',
    icon: BarChart3,
    accent: 'text-[#60A5FA]',
  },
  {
    id: 'dsa',
    title: 'DSA Tracker',
    description:
      'Log problems across LeetCode, GeeksforGeeks, and HackerRank, track solved counts by topic, and monitor weekly topic targets.',
    icon: Code2,
    accent: 'text-[#14B8A6]',
  },
  {
    id: 'aptitude',
    title: 'Aptitude Tracker',
    description:
      'Attempt the timed Weekly Aptitude Challenge, review answer explanations, and track category-wise accuracy over time.',
    icon: BrainCircuit,
    accent: 'text-[#A78BFA]',
  },
  {
    id: 'interviews',
    title: 'Mock Interviews',
    description:
      'Score technical, problem-solving, communication, and HR dimensions and track your score trajectory across mock rounds.',
    icon: MessageSquareCheck,
    accent: 'text-[#38BDF8]',
  },
  {
    id: 'skills',
    title: 'Skills',
    description:
      'Organize languages, frameworks, databases, and tools by category and proficiency level.',
    icon: Cpu,
    accent: 'text-[#818CF8]',
  },
  {
    id: 'projects',
    title: 'Projects',
    description:
      'Manage academic, personal, and hackathon builds with tech stack tags, status tracking, and repository links.',
    icon: FolderGit2,
    accent: 'text-[#34D399]',
  },
  {
    id: 'goals',
    title: 'Goals',
    description:
      'Set daily, weekly, and monthly preparation targets, log progress increments, and stay ahead of upcoming deadlines.',
    icon: Target,
    accent: 'text-[#F59E0B]',
  },
  {
    id: 'profile',
    title: 'My Profile',
    description:
      'Keep your academic details, coding platform handles, technical skills, and resume ready for placement drives.',
    icon: User,
    accent: 'text-[#60A5FA]',
  },
]

function SlideVisual({ slideId }) {
  if (slideId === 'dashboard') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Readiness Score', val: '78 / 100', color: 'text-[#14B8A6]' },
            { label: 'DSA Solved', val: '142', color: 'text-white' },
            { label: 'Aptitude Accuracy', val: '82.5%', color: 'text-[#60A5FA]' },
            { label: 'Mock Avg', val: '8.1 / 10', color: 'text-[#A78BFA]' },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">{k.label}</p>
              <p className={`mt-1.5 text-lg font-semibold tabular-nums ${k.color}`}>{k.val}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 sm:col-span-7">
            <p className="font-mono text-[10px] uppercase text-[#60A5FA]">Weekly Practice Trend</p>
            <div className="mt-4 flex h-28 items-end gap-2">
              {[38, 52, 46, 68, 74, 82, 90].map((h, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-[#2563EB] to-[#14B8A6]"
                    style={{ height: `${h}%` }}
                  />
                  <span className="font-mono text-[9px] text-slate-500">W{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 sm:col-span-5">
            <p className="font-mono text-[10px] uppercase text-[#14B8A6]">Readiness Weights</p>
            <div className="mt-3 space-y-2.5 text-[11px]">
              {[
                { name: 'DSA Practice', pct: 80, bar: 'bg-[#3B82F6]' },
                { name: 'Projects & Skills', pct: 74, bar: 'bg-[#14B8A6]' },
                { name: 'Mock Interviews', pct: 81, bar: 'bg-[#8B5CF6]' },
              ].map((r) => (
                <div key={r.name}>
                  <div className="flex justify-between text-slate-300">
                    <span>{r.name}</span>
                    <span className="font-mono text-slate-400">{r.pct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-white/[0.07]">
                    <div className={`h-full rounded-full ${r.bar}`} style={{ width: `${r.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (slideId === 'dsa') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {[
            { label: 'Solved', val: '84', cls: 'text-[#14B8A6]' },
            { label: 'Easy', val: '36', cls: 'text-white' },
            { label: 'Medium', val: '38', cls: 'text-[#60A5FA]' },
            { label: 'Hard', val: '10', cls: 'text-violet-300' },
            { label: 'Streak', val: '9d', cls: 'text-amber-300' },
            { label: 'This Week', val: '11', cls: 'text-[#3B82F6]' },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-2.5">
              <p className="font-mono text-[9px] uppercase text-slate-500">{c.label}</p>
              <p className={`mt-1 text-base font-semibold tabular-nums ${c.cls}`}>{c.val}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
            <p className="font-mono text-[10px] uppercase text-[#60A5FA]">Solved Problems by Topic</p>
            <div className="mt-3 space-y-2.5 text-[11px]">
              {[
                { topic: 'Arrays', count: 18, w: '90%' },
                { topic: 'Trees', count: 14, w: '70%' },
                { topic: 'Dynamic Prog.', count: 11, w: '55%' },
                { topic: 'Graphs', count: 9, w: '45%' },
              ].map((t) => (
                <div key={t.topic} className="flex items-center gap-2">
                  <span className="w-24 truncate text-slate-300">{t.topic}</span>
                  <div className="h-2 flex-1 rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-[#14B8A6]" style={{ width: t.w }} />
                  </div>
                  <span className="w-5 text-right font-mono text-slate-400">{t.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
            <p className="font-mono text-[10px] uppercase text-[#14B8A6]">Weekly Topic Targets</p>
            <div className="mt-3 space-y-2.5 text-[11px]">
              {[
                { topic: 'Stacks & Queues', prog: '6 / 8 solved', pct: 75 },
                { topic: 'Binary Search', prog: '5 / 5 solved', pct: 100 },
                { topic: 'Graphs', prog: '3 / 6 solved', pct: 50 },
              ].map((wt) => (
                <div key={wt.topic} className="rounded-lg border border-white/[0.07] bg-[#080C15] p-2.5">
                  <div className="flex justify-between text-slate-200">
                    <span className="font-medium">{wt.topic}</span>
                    <span className="font-mono text-[#14B8A6]">{wt.pct}%</span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-500">{wt.prog}</p>
                  <div className="mt-1.5 h-1.5 rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]" style={{ width: `${wt.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (slideId === 'aptitude') {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[#3B82F6]/30 bg-[#0B101C] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full border border-[#3B82F6]/35 bg-[#2563EB]/15 px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                Weekly Aptitude Challenge
              </span>
              <h4 className="mt-2 text-sm font-semibold text-white">20 MCQs · 100 Marks · 30 Minutes</h4>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Quantitative, Logical Reasoning, Verbal Ability, and Data Interpretation
              </p>
            </div>
            <span className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white">
              Start Test
            </span>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
            <p className="font-mono text-[10px] uppercase text-[#14B8A6]">Accuracy by Category</p>
            <div className="mt-3 space-y-2 text-[11px]">
              {[
                { name: 'Quantitative Aptitude', acc: 84 },
                { name: 'Logical Reasoning', acc: 88 },
                { name: 'Verbal Ability', acc: 76 },
                { name: 'Data Interpretation', acc: 80 },
              ].map((c) => (
                <div key={c.name}>
                  <div className="flex justify-between text-slate-300">
                    <span>{c.name}</span>
                    <span className="font-mono text-[#14B8A6]">{c.acc}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full bg-[#14B8A6]" style={{ width: `${c.acc}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
            <p className="font-mono text-[10px] uppercase text-[#60A5FA]">Weekly Score Trend</p>
            <div className="mt-4 flex h-24 items-end gap-2.5">
              {[60, 70, 75, 85, 90].map((s, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t bg-[#3B82F6]" style={{ height: `${s}%` }} />
                  <span className="font-mono text-[9px] text-slate-500">W{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (slideId === 'interviews') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total Rounds', val: '12', cls: 'text-white' },
            { label: 'Overall Avg', val: '8.2 / 10', cls: 'text-[#14B8A6]' },
            { label: 'Technical Avg', val: '8.4 / 10', cls: 'text-[#60A5FA]' },
            { label: 'Highest Score', val: '9.3 / 10', cls: 'text-amber-300' },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">{k.label}</p>
              <p className={`mt-1.5 text-base font-semibold tabular-nums ${k.cls}`}>{k.val}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
          <p className="font-mono text-[10px] uppercase text-[#60A5FA]">Evaluation Rubric Breakdown</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              { dim: 'Technical Knowledge', score: '8.4 / 10', w: '84%' },
              { dim: 'Problem Solving', score: '8.1 / 10', w: '81%' },
              { dim: 'Communication', score: '8.5 / 10', w: '85%' },
              { dim: 'HR & Behavioral', score: '7.9 / 10', w: '79%' },
            ].map((d) => (
              <div key={d.dim} className="rounded-lg border border-white/[0.07] bg-[#080C15] p-3 text-xs">
                <div className="flex justify-between text-slate-200">
                  <span>{d.dim}</span>
                  <span className="font-mono text-[#14B8A6]">{d.score}</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-white/[0.07]">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]" style={{ width: d.w }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (slideId === 'skills') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total Skills', val: '18', cls: 'text-white' },
            { label: 'Beginner', val: '3', cls: 'text-slate-300' },
            { label: 'Intermediate', val: '8', cls: 'text-[#60A5FA]' },
            { label: 'Advanced', val: '7', cls: 'text-[#14B8A6]' },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">{c.label}</p>
              <p className={`mt-1.5 text-lg font-semibold tabular-nums ${c.cls}`}>{c.val}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { cat: 'Languages', items: ['Python · Advanced', 'JavaScript · Advanced', 'SQL · Intermediate'] },
            { cat: 'Frameworks', items: ['React.js · Advanced', 'Flask · Advanced', 'Tailwind CSS · Intermediate'] },
            { cat: 'Databases & Tools', items: ['MySQL · Advanced', 'Git & GitHub · Advanced', 'Docker · Beginner'] },
          ].map((g) => (
            <div key={g.cat} className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-3.5 text-xs">
              <p className="font-mono text-[10px] uppercase text-[#60A5FA]">{g.cat}</p>
              <ul className="mt-2.5 space-y-1.5 text-slate-300">
                {g.items.map((item) => (
                  <li key={item} className="rounded border border-white/[0.06] bg-[#080C15] px-2.5 py-1.5">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (slideId === 'projects') {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          {
            title: 'Placement Prep Tracker',
            status: 'Completed',
            statusCls: 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]',
            tech: ['React', 'Flask', 'MySQL'],
          },
          {
            title: 'Real-Time Code Judge',
            status: 'In Progress',
            statusCls: 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]',
            tech: ['Node.js', 'Docker', 'Redis'],
          },
          {
            title: 'Resume Keyword Analyzer',
            status: 'Completed',
            statusCls: 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]',
            tech: ['Python', 'NLP', 'SQLite'],
          },
          {
            title: 'Campus Event Scheduler',
            status: 'Planned',
            statusCls: 'border-white/15 bg-white/5 text-slate-300',
            tech: ['TypeScript', 'PostgreSQL'],
          },
        ].map((p) => (
          <div key={p.title} className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4">
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-xs font-semibold text-white">{p.title}</h4>
              <span className={`rounded border px-2 py-0.5 font-mono text-[10px] ${p.statusCls}`}>
                {p.status}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.tech.map((t) => (
                <span key={t} className="rounded border border-white/[0.08] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (slideId === 'goals') {
    return (
      <div className="space-y-3">
        {[
          { title: 'Solve 25 Dynamic Programming Problems', cadence: 'Monthly', pct: 80, badge: 'In Progress' },
          { title: 'Complete 4 Mock Interviews', cadence: 'Weekly', pct: 100, badge: 'Completed' },
          { title: 'Practice 2 Aptitude Sets Daily', cadence: 'Daily', pct: 65, badge: 'In Progress' },
        ].map((g) => (
          <div key={g.title} className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white">{g.title}</span>
                <span className="rounded border border-white/[0.1] bg-[#080C15] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                  {g.cadence}
                </span>
              </div>
              <span className="font-mono font-semibold text-[#14B8A6]">{g.pct}%</span>
            </div>
            <div className="mt-2.5 h-2 rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                style={{ width: `${g.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    )
  }

  // My Profile
  return (
    <div className="grid gap-4 sm:grid-cols-12">
      <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 sm:col-span-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#14B8A6]">
          <User className="h-3 w-3" />
          Profile Overview
        </span>
        <div className="mt-3 space-y-2 text-xs text-slate-300">
          <p className="text-sm font-semibold text-white">Engineering Candidate</p>
          <p>B.Tech · Computer Science &amp; Engineering</p>
          <p className="font-mono text-[11px] text-[#60A5FA]">Graduation Year: 2027</p>
        </div>
      </div>
      <div className="rounded-xl border border-white/[0.08] bg-[#0B101C] p-4 sm:col-span-7">
        <p className="font-mono text-[10px] uppercase text-[#14B8A6]">Profile Readiness Checklist</p>
        <div className="mt-3 space-y-2 text-xs">
          {[
            'Academic Details & CGPA Verified',
            'LeetCode & GitHub Links Connected',
            'Technical Skills Matrix Populated',
            'Latest Resume Uploaded',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#080C15] px-3 py-2 text-slate-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ApplicationPreviewSlider() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused) return undefined
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SLIDES.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [isPaused])

  const activeSlide = SLIDES[activeIdx]
  const SlideIcon = activeSlide.icon

  const handleSelectSlide = (idx) => {
    setActiveIdx(idx)
    setIsPaused(true)
  }

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
    setIsPaused(true)
  }

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % SLIDES.length)
    setIsPaused(true)
  }

  return (
    <section
      id="app-preview"
      className="border-b border-white/[0.07] bg-[#080C14] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#93C5FD]">
              Workspace Preview
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Inside the Cadence Application
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              Explore every module of your placement workspace before you sign
              up.
            </p>
          </div>
        </Reveal>

        {/* Quick Module Selector Pills */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {SLIDES.map((s, idx) => {
            const active = idx === activeIdx
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white shadow-[0_0_16px_rgba(37,99,235,0.25)]'
                    : 'border-white/[0.08] bg-[#0B101C] text-slate-400 hover:border-white/20 hover:text-white'
                }`}
              >
                {s.title}
              </button>
            )
          })}
        </div>

        {/* Carousel Frame */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="mt-6 rounded-3xl border border-white/[0.1] bg-[#0B101C] p-4 shadow-[0_25px_70px_rgba(0,0,0,0.55)] sm:p-6"
        >
          {/* Slide Header & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-[#080C15] ${activeSlide.accent}`}
              >
                <SlideIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white sm:text-lg">
                  {activeSlide.title}
                </h3>
                <p className="text-xs text-slate-400 sm:text-sm">
                  {activeSlide.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#080C15] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous preview slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#080C15] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next preview slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#080C15] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* App Window Preview */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070A10]">
            {/* App Top Bar */}
            <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#080C15] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <BrandMark className="h-5 w-5 shrink-0" />
                <span className="text-sm font-bold tracking-tight text-white">Cadence</span>
                <span className="mx-1 text-slate-600">/</span>
                <span className="text-xs font-medium text-slate-300">
                  {activeSlide.title}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#14B8A6]">
                <Award className="h-3 w-3" />
                Preview
              </span>
            </div>

            <div className="p-4 sm:p-6">
              <SlideVisual slideId={activeSlide.id} />
            </div>
          </div>

          {/* Pagination Dots */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                aria-label={`Go to ${s.title} slide`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIdx
                    ? 'w-7 bg-gradient-to-r from-[#3B82F6] to-[#14B8A6]'
                    : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
