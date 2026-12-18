/**
 * UI DEVELOPMENT PREVIEW DATA ONLY.
 * Never presented as live student telemetry — used strictly as a clearly
 * labelled layout preview while GET /api/dashboard and API_CONTRACT.md
 * remain pending backend integration.
 */
export const DASHBOARD_PREVIEW_DATA = {
  isPreview: true,
  readinessScore: 78,
  readinessDelta: '+4.5 vs 30d',
  weeklyTargetHours: 18,
  weeklyLoggedHours: 13.5,
  dsaStats: {
    totalSolved: 136,
    weeklySolved: 19,
    accuracyRate: 81,
    difficulty: [
      { level: 'Easy', solved: 64, total: 75, color: '#14B8A6' },
      { level: 'Medium', solved: 56, total: 85, color: '#3B82F6' },
      { level: 'Hard', solved: 16, total: 40, color: '#8B5CF6' },
    ],
    weeklyVelocity: [
      { week: 'W1', solved: 14, revisions: 6 },
      { week: 'W2', solved: 18, revisions: 9 },
      { week: 'W3', solved: 16, revisions: 11 },
      { week: 'W4', solved: 22, revisions: 13 },
      { week: 'W5', solved: 21, revisions: 15 },
      { week: 'W6', solved: 19, revisions: 14 },
    ],
  },
  skillsOverview: [
    { name: 'Data Structures & Algorithms', proficiency: 'Strong', percent: 84 },
    { name: 'React & Frontend Systems', proficiency: 'Strong', percent: 88 },
    { name: 'SQL & Relational Modeling', proficiency: 'Intermediate', percent: 76 },
    { name: 'System Design & OS', proficiency: 'Building', percent: 68 },
  ],
  projectsSummary: {
    total: 4,
    completed: 2,
    inProgress: 2,
    featured: [
      {
        title: 'Distributed Rate Limiter',
        stack: 'Python · Redis · Flask',
        status: 'Completed',
      },
      {
        title: 'Placement Telemetry UI',
        stack: 'React · Vite · Tailwind',
        status: 'In Progress',
      },
    ],
  },
  interviewProgress: {
    totalRounds: 7,
    averageScore: 82,
    breakdown: [
      { area: 'Technical', score: 84 },
      { area: 'Problem Solving', score: 80 },
      { area: 'Communication', score: 85 },
      { area: 'HR & Behavioral', score: 79 },
    ],
  },
  aptitudeSummary: {
    testsCompleted: 11,
    overallAccuracy: 79,
    categories: [
      { category: 'Quantitative Aptitude', accuracy: 82 },
      { category: 'Logical Reasoning', accuracy: 84 },
      { category: 'Verbal Ability', accuracy: 75 },
      { category: 'Data Interpretation', accuracy: 76 },
    ],
  },
  upcomingGoals: [
    {
      title: 'Solve 20 Graph & DP problems',
      type: 'Weekly',
      progress: 14,
      target: 20,
      deadline: 'Dec 22',
    },
    {
      title: 'Complete 2 timed Mock Interviews',
      type: 'Weekly',
      progress: 1,
      target: 2,
      deadline: 'Dec 24',
    },
    {
      title: 'Finish 4 Data Interpretation drills',
      type: 'Monthly',
      progress: 3,
      target: 4,
      deadline: 'Dec 29',
    },
  ],
  recentActivities: [
    {
      module: 'DSA Tracker',
      title: 'Logged "Network Delay Time" (Graphs · Medium)',
      timestamp: 'Sample · 2h ago',
    },
    {
      module: 'Mock Interviews',
      title: 'Recorded SDE-1 Technical Mock (Score: 84/100)',
      timestamp: 'Sample · Yesterday',
    },
    {
      module: 'Aptitude',
      title: 'Completed Logical Reasoning Set #11 (84% accuracy)',
      timestamp: 'Sample · 2d ago',
    },
    {
      module: 'Projects',
      title: 'Updated deployment status on Distributed Rate Limiter',
      timestamp: 'Sample · 4d ago',
    },
  ],
}
