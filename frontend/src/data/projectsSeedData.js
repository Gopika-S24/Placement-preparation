export const PROJECT_STATUSES = [
  'Planned',
  'In Progress',
  'Completed',
  'On Hold',
]

export const SUGGESTED_PROJECT_TECH = [
  'React',
  'JavaScript',
  'TypeScript',
  'Python',
  'Flask',
  'MySQL',
  'Node.js',
  'Tailwind CSS',
  'Docker',
  'Redis',
]

function daysAgoIso(daysAgo) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().slice(0, 10)
}

function timestampDaysAgo(daysAgo) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString()
}

/**
 * Sample preview projects persisted only in localStorage for UI evaluation.
 */
export function createInitialSampleProjects() {
  return [
    {
      id: 'sample-proj-1',
      title: 'Distributed Rate Limiter & Gateway',
      description:
        'Token-bucket and sliding-window API rate limiter built with Python, Flask, and Redis, featuring per-route burst quotas and latency benchmarks under concurrent traffic.',
      technologies: ['Python', 'Flask', 'Redis', 'Docker'],
      githubUrl: 'https://github.com/cadence-preview/distributed-rate-limiter',
      deploymentUrl: 'https://rate-limiter-demo.example.com',
      status: 'Completed',
      startDate: daysAgoIso(75),
      completionDate: daysAgoIso(22),
      createdAt: timestampDaysAgo(75),
      updatedAt: timestampDaysAgo(22),
      isSample: true,
    },
    {
      id: 'sample-proj-2',
      title: 'Real-Time Collaborative Whiteboard',
      description:
        'Low-latency shared drawing canvas using WebSockets and conflict-free state synchronization with undo/redo history and room persistence.',
      technologies: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
      githubUrl: 'https://github.com/cadence-preview/collab-canvas',
      deploymentUrl: 'https://collab-canvas-demo.example.com',
      status: 'Completed',
      startDate: daysAgoIso(120),
      completionDate: daysAgoIso(55),
      createdAt: timestampDaysAgo(120),
      updatedAt: timestampDaysAgo(55),
      isSample: true,
    },
    {
      id: 'sample-proj-3',
      title: 'SQL Query Plan Visualizer',
      description:
        'Interactive EXPLAIN plan parser that highlights full table scans, index selectivity bottlenecks, and join cost estimates for relational schemas.',
      technologies: ['React', 'JavaScript', 'MySQL', 'Python'],
      githubUrl: 'https://github.com/cadence-preview/sql-plan-visualizer',
      deploymentUrl: '',
      status: 'In Progress',
      startDate: daysAgoIso(18),
      completionDate: '',
      createdAt: timestampDaysAgo(18),
      updatedAt: timestampDaysAgo(2),
      isSample: true,
    },
    {
      id: 'sample-proj-4',
      title: 'Campus Interview Prep Scheduler',
      description:
        'Peer mock-interview matching tool with calendar slot negotiation, structured rubric scoring sheets, and post-session action notes.',
      technologies: ['React', 'Flask', 'MySQL', 'Tailwind CSS'],
      githubUrl: 'https://github.com/cadence-preview/mock-scheduler',
      deploymentUrl: '',
      status: 'Planned',
      startDate: daysAgoIso(5),
      completionDate: '',
      createdAt: timestampDaysAgo(5),
      updatedAt: timestampDaysAgo(5),
      isSample: true,
    },
    {
      id: 'sample-proj-5',
      title: 'Automated Resume Keyword Auditor',
      description:
        'CLI and web utility comparing engineering job descriptions against LaTeX resume sections to detect missing system design and stack keywords.',
      technologies: ['Python', 'JavaScript', 'Docker'],
      githubUrl: 'https://github.com/cadence-preview/resume-auditor',
      deploymentUrl: '',
      status: 'On Hold',
      startDate: daysAgoIso(45),
      completionDate: '',
      createdAt: timestampDaysAgo(45),
      updatedAt: timestampDaysAgo(14),
      isSample: true,
    },
  ]
}
