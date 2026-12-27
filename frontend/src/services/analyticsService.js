import { apiClient, unwrapEnvelope } from './api'
import { mapDsaAnalyticsFromApi } from './dsaService'
import { mapAptitudeAnalyticsFromApi } from './aptitudeService'
import { mapGoalAnalyticsFromApi } from './goalService'
import { mapInterviewAnalyticsFromApi } from './interviewService'

const PROFICIENCY_COLORS = {
  Expert: '#10B981',
  Advanced: '#14B8A6',
  Intermediate: '#3B82F6',
  Beginner: '#64748B',
}

function shortSkillCategory(category) {
  if (category.startsWith('Programming')) return 'Languages'
  if (category.startsWith('Frontend')) return 'Frontend'
  if (category.startsWith('Backend')) return 'Backend'
  if (category.startsWith('Tools')) return 'Tools'
  if (category === 'Data Science & ML') return 'Data/ML'
  if (category === 'DevOps & Cloud') return 'DevOps'
  if (category === 'CS Fundamentals') return 'CS Core'
  return category
}

function mapProjectsPanel(rawProj = {}, recentProjects = []) {
  const byStatus = rawProj.by_status || {}
  const total = Number(rawProj.total_projects ?? 0)
  const completed = Number(rawProj.completed_projects ?? byStatus.Completed ?? 0)
  const inProgress = Number(
    rawProj.in_progress_projects ?? byStatus['In Progress'] ?? 0,
  )
  const planned = Number(rawProj.planned_projects ?? byStatus.Planned ?? 0)
  const onHold = Number(rawProj.on_hold_projects ?? byStatus['On Hold'] ?? 0)
  const completionRate = Math.round(Number(rawProj.completion_percentage ?? 0))

  const statusDistribution = [
    { status: 'Completed', count: completed, color: '#14B8A6' },
    { status: 'In Progress', count: inProgress, color: '#3B82F6' },
    { status: 'Planned', count: planned, color: '#64748B' },
    { status: 'On Hold', count: onHold, color: '#F59E0B' },
  ]

  const technologyDistribution = Array.isArray(rawProj.technologies_used)
    ? rawProj.technologies_used.map((t) => ({
        technology: t.technology,
        count: Number(t.count ?? 0),
      }))
    : []

  const recentUpdates = recentProjects.slice(0, 4).map((p) => ({
    id: p.project_id,
    title: p.title,
    status: p.project_status,
  }))

  return {
    overview: {
      total,
      planned,
      inProgress,
      completed,
      onHold,
      completionRate,
    },
    statusDistribution,
    technologyDistribution,
    recentUpdates,
  }
}

function mapSkillsPanel(rawSkills = {}) {
  const total = Number(rawSkills.total_skills ?? 0)
  const rawCats = Array.isArray(rawSkills.by_category) ? rawSkills.by_category : []
  const rawProf = Array.isArray(rawSkills.by_proficiency)
    ? rawSkills.by_proficiency
    : []

  const profLookup = new Map(
    rawProf.map((entry) => [entry.proficiency_level, Number(entry.count ?? 0)]),
  )

  const proficiencyDistribution = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].map(
    (level) => ({
      level,
      count: profLookup.get(level) || 0,
      color: PROFICIENCY_COLORS[level] || '#64748B',
    }),
  )

  const categoryDistribution = rawCats.map((entry) => ({
    category: entry.category,
    shortLabel: shortSkillCategory(entry.category),
    total: Number(entry.count ?? 0),
  }))

  return {
    overview: {
      total,
      beginner: profLookup.get('Beginner') || 0,
      intermediate: profLookup.get('Intermediate') || 0,
      advanced: (profLookup.get('Advanced') || 0) + (profLookup.get('Expert') || 0),
      expert: profLookup.get('Expert') || 0,
      categoriesCovered: rawCats.length,
    },
    categoryDistribution,
    proficiencyDistribution,
  }
}

function computeProfileSectionSummary(profile = null, skillsCount = 0, fallbackPct = 0) {
  if (!profile) {
    return {
      percentage: Math.round(Number(fallbackPct || 0)),
      completedSections: 0,
      totalSections: 4,
      missingSection: fallbackPct >= 100 ? '' : 'Complete profile setup',
    }
  }
  const hasPersonal = Boolean(profile.full_name && profile.email && profile.phone)
  const hasAcademic = Boolean(
    profile.college_name && profile.degree && profile.branch && profile.graduation_year,
  )
  const hasCodingOrLinks = Boolean(
    profile.target_role || profile.preferred_language || profile.github_url || profile.leetcode_username,
  )
  const hasResumeOrSkills = Boolean(profile.resume_path || skillsCount > 0)

  const sections = [
    { label: 'Personal details', done: hasPersonal },
    { label: 'Academic details', done: hasAcademic },
    { label: 'Career & links', done: hasCodingOrLinks },
    { label: 'Resume / skills', done: hasResumeOrSkills },
  ]
  const completedSections = sections.filter((s) => s.done).length
  const missing = sections.find((s) => !s.done)?.label || ''
  return {
    percentage: Math.round(Number(fallbackPct || (completedSections / sections.length) * 100)),
    completedSections,
    totalSections: sections.length,
    missingSection: missing,
  }
}

export async function getLiveAnalyticsBundle(period = 'weekly') {
  const [
    overviewRes,
    trendsRes,
    improvementsRes,
    readinessRes,
    projectsRes,
    dashboardRes,
    profileRes,
  ] = await Promise.all([
    apiClient.get('/api/analytics/overview'),
    apiClient.get('/api/analytics/trends', {
      params: { period, limit: period === 'monthly' ? 6 : 8 },
    }),
    apiClient.get('/api/analytics/improvements'),
    apiClient.get('/api/analytics/readiness'),
    apiClient.get('/api/projects', { params: { page: 1, per_page: 5 } }),
    apiClient.get('/api/dashboard').catch(() => null),
    apiClient.get('/api/profile').catch(() => null),
  ])

  const overview = unwrapEnvelope(overviewRes.data) || {}
  const trends = unwrapEnvelope(trendsRes.data) || {}
  const improvements = unwrapEnvelope(improvementsRes.data) || {}
  const readiness = unwrapEnvelope(readinessRes.data) || {}
  const dashboardData = dashboardRes ? unwrapEnvelope(dashboardRes.data) || {} : {}
  const profileRaw = profileRes ? unwrapEnvelope(profileRes.data) || null : null
  const profileObj = profileRaw?.profile || profileRaw
  const projRaw = unwrapEnvelope(projectsRes.data)
  const recentProjects = Array.isArray(projRaw?.items)
    ? projRaw.items
    : Array.isArray(projRaw)
      ? projRaw
      : []

  const dsa = mapDsaAnalyticsFromApi(overview.dsa || {})
  const projects = mapProjectsPanel(overview.projects || {}, recentProjects)
  const skills = mapSkillsPanel(overview.skills || {})
  const interviews = mapInterviewAnalyticsFromApi(overview.mock_interviews || {})
  const aptitude = mapAptitudeAnalyticsFromApi(overview.aptitude || {})
  const goalsMapped = mapGoalAnalyticsFromApi(overview.goals || {})

  const goals = {
    ...goalsMapped,
    overview: {
      ...goalsMapped.overview,
      remainingGoalsCount: Math.max(
        0,
        goalsMapped.overview.totalGoals - goalsMapped.overview.completedCount,
      ),
      approachingDeadlinesCount: goalsMapped.upcomingDeadlines.filter(
        (g) => g.isApproaching,
      ).length,
    },
  }

  const totalRecordsCount =
    dsa.overview.total +
    projects.overview.total +
    skills.overview.total +
    interviews.overview.total +
    aptitude.overview.totalTests +
    goals.overview.totalGoals

  const recommendations = Array.isArray(improvements.recommendations)
    ? improvements.recommendations
    : []

  const observations = [
    {
      module: 'DSA Tracker',
      tone: dsa.overview.solved > 0 ? 'positive' : 'neutral',
      headline: `${dsa.overview.solved} of ${dsa.overview.total} DSA problems solved`,
      detail:
        dsa.overview.total > 0
          ? `Difficulty solved split: ${dsa.overview.easySolved} Easy, ${dsa.overview.mediumSolved} Medium, ${dsa.overview.hardSolved} Hard.`
          : 'No DSA problems logged yet.',
    },
    {
      module: 'Projects',
      tone: projects.overview.completed > 0 ? 'positive' : 'neutral',
      headline: `${projects.overview.completed} of ${projects.overview.total} projects completed`,
      detail:
        projects.overview.total > 0
          ? `${projects.overview.completionRate}% portfolio completion across ${projects.technologyDistribution.length} tracked technologies.`
          : 'No engineering projects added yet.',
    },
    {
      module: 'Technical Skills',
      tone: skills.overview.total > 0 ? 'positive' : 'neutral',
      headline: `${skills.overview.total} skills across ${skills.overview.categoriesCovered} categories`,
      detail: `${skills.overview.advanced} advanced/expert and ${skills.overview.intermediate} intermediate self-assessed skills.`,
    },
    {
      module: 'Mock Interviews',
      tone:
        interviews.overview.averageOverall !== null &&
        interviews.overview.averageOverall < 7
          ? 'attention'
          : interviews.overview.total > 0
            ? 'positive'
            : 'neutral',
      headline:
        interviews.overview.total > 0
          ? `${interviews.overview.total} interviews · avg ${interviews.overview.averageOverall}/10`
          : 'No mock interviews logged',
      detail:
        interviews.areasRequiringImprovement?.lowestDimension
          ? `Lowest dimension: ${interviews.areasRequiringImprovement.lowestDimension.label} (${interviews.areasRequiringImprovement.lowestDimension.average_score}/10).`
          : 'Log mock interview rounds to track rubric dimension averages.',
    },
    {
      module: 'Aptitude',
      tone:
        aptitude.overview.totalTests > 0 &&
        aptitude.overview.overallAccuracy < 70
          ? 'attention'
          : aptitude.overview.totalTests > 0
            ? 'positive'
            : 'neutral',
      headline:
        aptitude.overview.totalTests > 0
          ? `${aptitude.overview.overallAccuracy.toFixed(1)}% overall aptitude accuracy`
          : 'No aptitude tests logged',
      detail: `${aptitude.overview.totalCorrect} correct out of ${aptitude.overview.totalQuestionsAttempted} attempted questions across ${aptitude.overview.totalTests} tests.`,
    },
    {
      module: 'Goals',
      tone: goals.overview.overdueCount > 0 ? 'attention' : 'positive',
      headline: `${goals.overview.completedCount} of ${goals.overview.totalGoals} goals completed`,
      detail:
        goals.overview.overdueCount > 0
          ? `${goals.overview.overdueCount} goal(s) currently overdue or behind schedule.`
          : `Overall average goal completion is ${goals.overview.overallCompletionPercentage}%.`,
    },
  ]

  const inactiveAreas = []
  if (dsa.overview.total === 0) inactiveAreas.push('DSA')
  if (projects.overview.total === 0) inactiveAreas.push('Projects')
  if (skills.overview.total === 0) inactiveAreas.push('Skills')
  if (interviews.overview.total === 0) inactiveAreas.push('Mock Interviews')
  if (aptitude.overview.totalTests === 0) inactiveAreas.push('Aptitude')
  if (goals.overview.totalGoals === 0) inactiveAreas.push('Goals')

  const welcomeRaw = dashboardData.welcome || {}
  const profileCompletionPct = Number(
    welcomeRaw.profile_completion_percentage ??
      overview.profile_completion_percentage ??
      0,
  )
  const profileSummary = computeProfileSectionSummary(
    profileObj,
    skills.overview.total,
    profileCompletionPct,
  )

  return {
    welcome: {
      studentName:
        welcomeRaw.student_name ||
        profileObj?.full_name ||
        welcomeRaw.username ||
        '',
      department: welcomeRaw.department || profileObj?.branch || '',
      graduationYear: welcomeRaw.graduation_year || profileObj?.graduation_year || '',
      profileCompletionPercentage: Math.round(profileCompletionPct),
    },
    profileSummary,
    overviewCards: {
      dsaSolved: dsa.overview.solved,
      dsaTotal: dsa.overview.total,
      dsaSolvedThisWeek: dsa.overview.solvedThisWeek,
      totalProjects: projects.overview.total,
      completedProjects: projects.overview.completed,
      projectCompletionRate: projects.overview.completionRate,
      totalSkills: skills.overview.total,
      skillCategoriesCovered: skills.overview.categoriesCovered,
      advancedSkillsCount: skills.overview.advanced,
      totalInterviews: interviews.overview.total,
      avgInterviewScore: interviews.overview.averageOverall ?? 0,
      totalAptitudeTests: aptitude.overview.totalTests,
      aptitudeAttemptedQuestions: aptitude.overview.totalQuestionsAttempted,
      overallAptitudeAccuracy: aptitude.overview.overallAccuracy,
      totalGoals: goals.overview.totalGoals,
      completedGoals: goals.overview.completedCount,
      goalCompletionPercentage: goals.overview.overallCompletionPercentage,
    },
    provenance: {
      totalRecordsCount,
      byModule: {},
    },
    dsa,
    projects,
    skills,
    interviews,
    aptitude,
    goals,
    trends,
    improvements,
    readiness,
    insights: {
      observations,
      recommendations,
      inactiveAreas,
    },
  }
}
