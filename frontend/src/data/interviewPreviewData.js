export const INTERVIEW_TYPES = [
  'Technical',
  'DSA & Coding',
  'System Design',
  'HR',
  'Behavioral',
  'Full Loop',
]

export const INTERVIEW_CATEGORIES = [
  'DSA',
  'Programming',
  'Web Development',
  'Database',
  'Core Subjects',
  'Aptitude',
  'Communication',
  'General',
]

export const INTERVIEW_STATUSES = ['Scheduled', 'Completed', 'Cancelled']

function offsetDaysYmd(offsetDays) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + offsetDays)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function timestampDaysAgo(daysAgo) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString()
}

/**
 * Sample preview mock interviews persisted strictly in browser localStorage.
 * Tagged `isSample: true` so preview records are clearly distinguished
 * from student-entered interviews.
 */
export function createInitialSampleInterviews() {
  return [
    {
      id: 'sample-int-1',
      title: 'Frontend Architecture & React State Mock',
      companyName: 'Stripe',
      type: 'Technical',
      category: 'Web Development',
      interviewDate: offsetDaysYmd(3),
      durationMinutes: 60,
      status: 'Scheduled',
      score: null,
      feedback: '',
      areasForImprovement: '',
      notes: 'Focus on async race conditions, virtualized lists, and accessibility.',
      createdAt: timestampDaysAgo(2),
      updatedAt: timestampDaysAgo(2),
      isSample: true,
    },
    {
      id: 'sample-int-2',
      title: 'Graphs & Concurrency Coding Screen',
      companyName: 'Atlassian',
      type: 'Coding',
      category: 'DSA',
      interviewDate: offsetDaysYmd(6),
      durationMinutes: 45,
      status: 'Scheduled',
      score: null,
      feedback: '',
      areasForImprovement: '',
      notes: 'Practice clean modular helper functions and edge-case walkthroughs.',
      createdAt: timestampDaysAgo(4),
      updatedAt: timestampDaysAgo(1),
      isSample: true,
    },
    {
      id: 'sample-int-3',
      title: 'Distributed Rate Limiter Design Loop',
      companyName: 'Razorpay',
      type: 'System Design',
      category: 'Core Subjects',
      interviewDate: offsetDaysYmd(-2),
      durationMinutes: 60,
      status: 'Completed',
      score: 86,
      feedback:
        'Clear API boundaries and Redis Lua script tradeoffs; solid capacity math.',
      areasForImprovement:
        'Discuss multi-region clock skew and degraded fallback modes earlier.',
      notes: 'Reviewed sliding-window counter vs token bucket latency.',
      createdAt: timestampDaysAgo(10),
      updatedAt: timestampDaysAgo(2),
      isSample: true,
    },
    {
      id: 'sample-int-4',
      title: 'Trees, Heaps & SQL Indexing Screen',
      companyName: 'Flipkart',
      type: 'Mixed',
      category: 'Database',
      interviewDate: offsetDaysYmd(-6),
      durationMinutes: 50,
      status: 'Completed',
      score: 81,
      feedback:
        'Optimal O(n log k) heap solution and accurate B+ tree composite index reasoning.',
      areasForImprovement:
        'Write unit test cases before tracing edge inputs on the whiteboard.',
      notes: 'Covered deadlock prevention and repeatable-read isolation.',
      createdAt: timestampDaysAgo(14),
      updatedAt: timestampDaysAgo(6),
      isSample: true,
    },
    {
      id: 'sample-int-5',
      title: 'STAR Stories & Ownership Round',
      companyName: 'Adobe',
      type: 'Behavioral',
      category: 'Communication',
      interviewDate: offsetDaysYmd(-11),
      durationMinutes: 40,
      status: 'Completed',
      score: 88,
      feedback:
        'Well-structured Situation-Task-Action-Result framing with quantified impact.',
      areasForImprovement:
        'Keep project context under 90 seconds before diving into personal contribution.',
      notes: 'Used distributed cache debugging example.',
      createdAt: timestampDaysAgo(19),
      updatedAt: timestampDaysAgo(11),
      isSample: true,
    },
    {
      id: 'sample-int-6',
      title: 'Dynamic Programming Timed Pair Session',
      companyName: 'Amazon',
      type: 'Coding',
      category: 'DSA',
      interviewDate: offsetDaysYmd(-18),
      durationMinutes: 45,
      status: 'Completed',
      score: 74,
      feedback:
        'Identified recurrence relation accurately and refactored to 1D space.',
      areasForImprovement:
        'Improve dry-run pacing to leave 5 minutes for time/space complexity proof.',
      notes: 'Solved Edit Distance and Partition Equal Subset Sum.',
      createdAt: timestampDaysAgo(25),
      updatedAt: timestampDaysAgo(18),
      isSample: true,
    },
    {
      id: 'sample-int-7',
      title: 'HR Screening & Role Alignment Call',
      companyName: 'Zoho',
      type: 'HR',
      category: 'General',
      interviewDate: offsetDaysYmd(-26),
      durationMinutes: 30,
      status: 'Completed',
      score: 91,
      feedback:
        'Clear articulation of graduation timeline, relocation readiness, and project ownership.',
      areasForImprovement: 'Prepare two deeper questions on engineering mentorship.',
      notes: 'Initial campus screening mock.',
      createdAt: timestampDaysAgo(30),
      updatedAt: timestampDaysAgo(26),
      isSample: true,
    },
    {
      id: 'sample-int-8',
      title: 'Python & Flask Backend Deep Dive',
      companyName: 'Postman',
      type: 'Technical',
      category: 'Programming',
      interviewDate: offsetDaysYmd(-4),
      durationMinutes: 45,
      status: 'Cancelled',
      score: null,
      feedback: '',
      areasForImprovement: '',
      notes: 'Peer interviewer rescheduled to next week.',
      createdAt: timestampDaysAgo(9),
      updatedAt: timestampDaysAgo(4),
      isSample: true,
    },
  ]
}
