export const GOAL_CATEGORIES = [
  'DSA Practice',
  'Aptitude',
  'Projects',
  'Technical Skills',
  'Mock Interviews',
  'General Preparation',
]

export const GOAL_TYPES = ['Daily', 'Weekly', 'Monthly']

export const GOAL_STATUSES = [
  'Not Started',
  'In Progress',
  'Completed',
  'Overdue',
]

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
 * Sample preview goals stored strictly in browser localStorage.
 * Marked with `isSample: true` so preview records are clearly
 * distinguished from user-created goals.
 */
export function createInitialSampleGoals() {
  return [
    {
      id: 'sample-goal-1',
      title: 'Solve 20 Graph & DP Problems',
      description:
        'Complete medium-to-hard LeetCode Graph and Dynamic Programming problems with spaced recall notes.',
      category: 'DSA Practice',
      type: 'Weekly',
      targetValue: 20,
      currentProgress: 14,
      startDate: offsetDaysYmd(-5),
      deadline: offsetDaysYmd(2),
      status: 'In Progress',
      completionPercentage: 70,
      createdAt: timestampDaysAgo(5),
      updatedAt: timestampDaysAgo(1),
      isSample: true,
    },
    {
      id: 'sample-goal-2',
      title: 'Complete 5 Data Interpretation Drills',
      description:
        'Practice timed DI table and chart sets aiming for faster ratio estimation.',
      category: 'Aptitude',
      type: 'Weekly',
      targetValue: 5,
      currentProgress: 2,
      startDate: offsetDaysYmd(-6),
      deadline: offsetDaysYmd(1),
      status: 'In Progress',
      completionPercentage: 40,
      createdAt: timestampDaysAgo(6),
      updatedAt: timestampDaysAgo(2),
      isSample: true,
    },
    {
      id: 'sample-goal-3',
      title: 'Ship Distributed Rate Limiter Benchmarks',
      description:
        'Write load-test scripts, finalize architecture diagram, and publish README metrics.',
      category: 'Projects',
      type: 'Monthly',
      targetValue: 4,
      currentProgress: 4,
      startDate: offsetDaysYmd(-20),
      deadline: offsetDaysYmd(-2),
      status: 'Completed',
      completionPercentage: 100,
      createdAt: timestampDaysAgo(20),
      updatedAt: timestampDaysAgo(3),
      isSample: true,
    },
    {
      id: 'sample-goal-4',
      title: 'Daily 2-Problem Morning Warmup',
      description:
        'Solve two array or sliding window problems before classes each day.',
      category: 'DSA Practice',
      type: 'Daily',
      targetValue: 2,
      currentProgress: 2,
      startDate: offsetDaysYmd(0),
      deadline: offsetDaysYmd(0),
      status: 'Completed',
      completionPercentage: 100,
      createdAt: timestampDaysAgo(0),
      updatedAt: timestampDaysAgo(0),
      isSample: true,
    },
    {
      id: 'sample-goal-5',
      title: 'Revise SQL Indexing & Transactions',
      description:
        'Review B+ tree indexing, ACID isolation levels, and EXPLAIN plan exercises.',
      category: 'Technical Skills',
      type: 'Weekly',
      targetValue: 6,
      currentProgress: 0,
      startDate: offsetDaysYmd(-1),
      deadline: offsetDaysYmd(6),
      status: 'Not Started',
      completionPercentage: 0,
      createdAt: timestampDaysAgo(1),
      updatedAt: timestampDaysAgo(1),
      isSample: true,
    },
    {
      id: 'sample-goal-6',
      title: 'Complete 3 System Design Mock Rounds',
      description:
        'Run 45-minute mock interviews focusing on URL shortener, rate limiter, and notification fanout.',
      category: 'Mock Interviews',
      type: 'Monthly',
      targetValue: 3,
      currentProgress: 1,
      startDate: offsetDaysYmd(-18),
      deadline: offsetDaysYmd(-3),
      status: 'Overdue',
      completionPercentage: 33.3,
      createdAt: timestampDaysAgo(18),
      updatedAt: timestampDaysAgo(7),
      isSample: true,
    },
    {
      id: 'sample-goal-7',
      title: 'Update Resume & STAR Behavioral Bank',
      description:
        'Refine 5 STAR stories covering ownership, conflict resolution, and debugging wins.',
      category: 'General Preparation',
      type: 'Monthly',
      targetValue: 5,
      currentProgress: 3,
      startDate: offsetDaysYmd(-10),
      deadline: offsetDaysYmd(11),
      status: 'In Progress',
      completionPercentage: 60,
      createdAt: timestampDaysAgo(10),
      updatedAt: timestampDaysAgo(4),
      isSample: true,
    },
    {
      id: 'sample-goal-8',
      title: 'Practice 30 Quantitative Speed Questions',
      description:
        'Focus on percentages, ratios, and profit/loss shortcuts under 30 minutes.',
      category: 'Aptitude',
      type: 'Daily',
      targetValue: 30,
      currentProgress: 0,
      startDate: offsetDaysYmd(-2),
      deadline: offsetDaysYmd(-1),
      status: 'Overdue',
      completionPercentage: 0,
      createdAt: timestampDaysAgo(2),
      updatedAt: timestampDaysAgo(2),
      isSample: true,
    },
  ]
}
