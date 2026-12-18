export const HERO_TABS = [
  { id: 'overview', label: 'Overview', shortcut: '1' },
  { id: 'dsa', label: 'DSA Mastery', shortcut: '2' },
  { id: 'interviews', label: 'Interviews', shortcut: '3' },
  { id: 'projects', label: 'Projects', shortcut: '4' },
]

export const HERO_VELOCITY_SERIES = [
  { week: 'W1', solved: 14, target: 16 },
  { week: 'W2', solved: 19, target: 18 },
  { week: 'W3', solved: 17, target: 20 },
  { week: 'W4', solved: 24, target: 20 },
  { week: 'W5', solved: 28, target: 22 },
  { week: 'W6', solved: 31, target: 24 },
]

export const HERO_OVERVIEW_TASKS = [
  {
    id: 'CAD-104',
    title: 'Revise Dijkstra & Bellman-Ford edge cases',
    tag: 'Graphs',
    due: 'Due today',
    status: 'active',
  },
  {
    id: 'CAD-108',
    title: 'Finalize Distributed Cache README & benchmarks',
    tag: 'Project',
    due: 'Tomorrow',
    status: 'pending',
  },
  {
    id: 'CAD-112',
    title: 'Mock System Design: Rate Limiter (45m)',
    tag: 'Interview',
    due: 'Thu 19:00',
    status: 'scheduled',
  },
]

export const HERO_DSA_TOPICS = [
  { topic: 'Arrays & Sliding Window', solved: 38, total: 42, accuracy: 91 },
  { topic: 'Trees & Binary Search', solved: 29, total: 36, accuracy: 84 },
  { topic: 'Dynamic Programming', solved: 21, total: 35, accuracy: 74 },
  { topic: 'Graphs & Shortest Path', solved: 18, total: 28, accuracy: 79 },
]

export const HERO_INTERVIEW_ROUNDS = [
  {
    company: 'Stripe · Frontend Systems',
    stage: 'Technical Screen',
    date: 'Dec 21 · 16:00',
    focus: 'Async state & UI architecture',
    readiness: '88%',
  },
  {
    company: 'Atlassian · SDE-1',
    stage: 'DSA + Code Craft',
    date: 'Dec 24 · 11:30',
    focus: 'Concurrency & rate limiting',
    readiness: '82%',
  },
  {
    company: 'Razorpay · Product Eng',
    stage: 'HM Deep Dive',
    date: 'Dec 28 · 15:00',
    focus: 'Project tradeoffs & STAR bank',
    readiness: '91%',
  },
]

export const HERO_PROJECTS = [
  {
    name: 'realtime-collab-canvas',
    stack: 'React · WebSockets · CRDT',
    status: 'Deployed',
    bulletsReady: '5 / 5 STAR bullets',
    score: 94,
  },
  {
    name: 'query-plan-visualizer',
    stack: 'TypeScript · AST · Postgres',
    status: 'Benchmarked',
    bulletsReady: '4 / 5 STAR bullets',
    score: 87,
  },
]

export const FRAGMENTED_ITEMS = [
  {
    source: 'Untitled_DSA_Sheet_v4.xlsx',
    issue: '184 rows · last edited 19 days ago',
    state: 'Stale',
  },
  {
    source: 'Browser Bookmarks (42 tabs)',
    issue: 'Unreviewed DP & Graph editorials',
    state: 'Lost context',
  },
  {
    source: 'Notion / Apple Notes',
    issue: 'OS & DBMS snippets split across 7 pages',
    state: 'Unindexed',
  },
  {
    source: 'Calendar & Email Threads',
    issue: 'OA deadlines & recruiter follow-ups buried',
    state: 'Missed signal',
  },
]

export const CORE_SKILLS_MATRIX = [
  { name: 'Operating Systems & Concurrency', level: 84, delta: '+6%' },
  { name: 'DBMS, Indexing & Transactions', level: 89, delta: '+9%' },
  { name: 'Computer Networks & HTTP', level: 76, delta: '+4%' },
  { name: 'System Design Fundamentals', level: 72, delta: '+11%' },
]

export const PIPELINE_STAGES = [
  { stage: 'Shortlisted', count: 14, tone: 'neutral' },
  { stage: 'Applied', count: 9, tone: 'blue' },
  { stage: 'OA / Screen', count: 5, tone: 'blue' },
  { stage: 'Technical', count: 3, tone: 'teal' },
  { stage: 'Offer', count: 1, tone: 'teal' },
]

export const REVISION_QUEUE_INITIAL = [
  {
    id: 'rev-1',
    problem: 'LRU Cache (Doubly Linked List + Map)',
    interval: '14-day recall',
    confidence: 'Medium',
    done: false,
  },
  {
    id: 'rev-2',
    problem: 'Course Schedule II (Topological Sort)',
    interval: '7-day recall',
    confidence: 'High',
    done: true,
  },
  {
    id: 'rev-3',
    problem: 'Edit Distance (2D DP → 1D space)',
    interval: 'Due today',
    confidence: 'Needs review',
    done: false,
  },
]

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Calibrate your target role & baseline',
    summary:
      'Choose target engineering tracks—SDE, Frontend, or Full-Stack—and import your current problem count, core CS comfort, and active projects in under two minutes.',
    artifactLabel: 'Target Track Configuration',
    artifactLines: [
      'Track: Product Engineering / SDE-1',
      'Weekly Cadence Target: 18 hrs · 20 problems',
      'Core Focus: Graphs, DP, System Design, React Perf',
    ],
  },
  {
    step: '02',
    title: 'Capture practice, projects & rounds in flow',
    summary:
      'Log solved problems with pattern tags, attach architectural tradeoffs to your portfolio builds, and record post-interview feedback right after each round.',
    artifactLabel: 'Structured Session Log',
    artifactLines: [
      'Logged: Network Delay Time · Dijkstra · 24m',
      'Revision Scheduled: +3d, +7d, +14d spaced recall',
      'Interview Note: Clarify constraints before coding',
    ],
  },
  {
    step: '03',
    title: 'Surface blind spots & compound readiness',
    summary:
      'Turn scattered effort into measurable telemetry. Identify low-accuracy patterns early, clear daily recall queues, and walk into interviews with verified proof.',
    artifactLabel: 'Readiness Telemetry Snapshot',
    artifactLines: [
      'Composite Readiness: 84 / 100 (+7 vs last month)',
      'Weakest Pattern Flagged: Interval DP (62% pass)',
      'Next High-Leverage Action: 2 timed mocks this week',
    ],
  },
]

export const ANALYTICS_TIMEFRAMES = {
  '4w': {
    label: 'Last 4 Weeks',
    headlineMetric: '84.2',
    metricDelta: '+6.8 pts',
    problemsVerified: '92',
    streakDays: '18d',
    mockScore: '87%',
    velocity: [
      { period: 'Wk 1', problems: 18, revision: 9, readiness: 76 },
      { period: 'Wk 2', problems: 22, revision: 12, readiness: 79 },
      { period: 'Wk 3', problems: 25, revision: 15, readiness: 82 },
      { period: 'Wk 4', problems: 27, revision: 18, readiness: 84 },
    ],
  },
  '12w': {
    label: 'Last 12 Weeks',
    headlineMetric: '84.2',
    metricDelta: '+21.4 pts',
    problemsVerified: '248',
    streakDays: '18d',
    mockScore: '87%',
    velocity: [
      { period: 'W1–2', problems: 24, revision: 10, readiness: 63 },
      { period: 'W3–4', problems: 31, revision: 14, readiness: 67 },
      { period: 'W5–6', problems: 36, revision: 19, readiness: 72 },
      { period: 'W7–8', problems: 42, revision: 24, readiness: 76 },
      { period: 'W9–10', problems: 49, revision: 29, readiness: 81 },
      { period: 'W11–12', problems: 52, revision: 33, readiness: 84 },
    ],
  },
}

export const DOMAIN_MASTERY_SERIES = [
  { domain: 'Arrays & Strings', score: 92 },
  { domain: 'Trees & Graphs', score: 84 },
  { domain: 'Dyn. Prog.', score: 71 },
  { domain: 'OS & DBMS', score: 88 },
  { domain: 'System Design', score: 75 },
  { domain: 'Projects & STAR', score: 90 },
]
