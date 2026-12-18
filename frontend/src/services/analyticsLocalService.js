import {
  computeDsaAnalytics,
  loadDsaProblems,
} from './dsaLocalStorageService'
import {
  computeProjectsOverview,
  loadProjects,
} from './projectsLocalStorageService'
import {
  computeSkillsAnalytics,
  loadSkills,
} from './skillsLocalStorageService'
import {
  computeAptitudeAnalytics,
  loadAptitudeTests,
} from './aptitudeLocalService'
import {
  getGoalAnalytics,
  getGoals,
} from './goalLocalService'

export const ANALYTICS_DATE_RANGES = [
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
  { id: 'all', label: 'All time', days: null },
]

function toLocalYmd(dateObj) {
  const y = dateObj.getFullYear()
  const m = String(dateObj.getMonth() + 1).padStart(2, '0')
  const d = String(dateObj.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getCutoffYmd(rangeId) {
  const cfg = ANALYTICS_DATE_RANGES.find((r) => r.id === rangeId)
  if (!cfg || !cfg.days) return null
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - (cfg.days - 1))
  return toLocalYmd(d)
}

function extractYmd(value) {
  if (typeof value !== 'string' || value.length < 10) return ''
  const candidate = value.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(candidate) ? candidate : ''
}

function filterByCutoff(records, getDateFn, cutoffYmd) {
  if (!cutoffYmd) return records
  return records.filter((record) => {
    const ymd = getDateFn(record)
    return Boolean(ymd) && ymd >= cutoffYmd
  })
}

function safeRead(loaderFn) {
  try {
    const records = loaderFn()
    return Array.isArray(records) ? records : []
  } catch {
    return []
  }
}

function countProvenance(records) {
  const sampleCount = records.filter((r) => Boolean(r?.isSample)).length
  return {
    total: records.length,
    sampleCount,
    userCount: Math.max(0, records.length - sampleCount),
  }
}

function computeProjectsAnalyticsData(projects) {
  const overview = computeProjectsOverview(projects)

  const statusDistribution = [
    { status: 'Completed', count: overview.completed, color: '#14B8A6' },
    { status: 'In Progress', count: overview.inProgress, color: '#3B82F6' },
    { status: 'Planned', count: overview.planned, color: '#64748B' },
    { status: 'On Hold', count: overview.onHold, color: '#F59E0B' },
  ]

  const techCounts = new Map()
  for (const project of projects) {
    const techs = Array.isArray(project.technologies)
      ? project.technologies
      : []
    for (const rawTech of techs) {
      const name = String(rawTech || '').trim()
      if (!name) continue
      techCounts.set(name, (techCounts.get(name) || 0) + 1)
    }
  }

  const technologyDistribution = Array.from(techCounts.entries())
    .map(([technology, count]) => ({ technology, count }))
    .sort((a, b) => b.count - a.count || a.technology.localeCompare(b.technology))

  const recentUpdates = [...projects]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 5)

  return {
    overview,
    statusDistribution,
    technologyDistribution,
    recentUpdates,
  }
}

function buildPlacementInsights({
  dsaAnalytics,
  projectsAnalytics,
  skillsAnalytics,
  aptitudeAnalytics,
  goalsAnalytics,
  dateRange,
}) {
  const observations = []
  const inactiveAreas = []

  // 1. DSA Preparation Summary
  const dsaTotal = dsaAnalytics.overview.total
  const dsaSolved = dsaAnalytics.overview.solved
  if (dsaTotal === 0) {
    inactiveAreas.push('DSA Problem Tracker')
    observations.push({
      module: 'DSA Practice',
      tone: 'neutral',
      headline:
        dateRange === 'all'
          ? 'No DSA problems recorded yet'
          : 'No DSA activity recorded in this date window',
      detail:
        'Log solved problems across LeetCode, GeeksforGeeks, or HackerRank to surface topic and difficulty trends.',
    })
  } else {
    observations.push({
      module: 'DSA Practice',
      tone: dsaSolved > 0 ? 'positive' : 'neutral',
      headline: `${dsaSolved} of ${dsaTotal} tracked DSA problems solved`,
      detail: `Difficulty split solved: ${dsaAnalytics.overview.easySolved} Easy, ${dsaAnalytics.overview.mediumSolved} Medium, and ${dsaAnalytics.overview.hardSolved} Hard (current streak: ${dsaAnalytics.overview.currentStreak}d).`,
    })
  }

  // 2. Project Development Summary
  const projTotal = projectsAnalytics.overview.total
  const projCompleted = projectsAnalytics.overview.completed
  if (projTotal === 0) {
    inactiveAreas.push('Projects Portfolio')
    observations.push({
      module: 'Projects',
      tone: 'neutral',
      headline:
        dateRange === 'all'
          ? 'No projects recorded yet'
          : 'No project activity in this date window',
      detail:
        'Add academic, personal, or hackathon projects to track build progress and stack coverage.',
    })
  } else {
    observations.push({
      module: 'Projects',
      tone: projCompleted > 0 ? 'positive' : 'neutral',
      headline: `${projCompleted} of ${projTotal} projects completed (${projectsAnalytics.overview.completionRate}%)`,
      detail: `Portfolio breakdown: ${projectsAnalytics.overview.inProgress} in progress, ${projectsAnalytics.overview.planned} planned, and ${projectsAnalytics.overview.onHold} on hold.`,
    })
  }

  // 3. Technical Skills Summary (always reflects current self-reported inventory)
  const skillsTotal = skillsAnalytics.overview.total
  if (skillsTotal === 0) {
    inactiveAreas.push('Technical Skills')
    observations.push({
      module: 'Technical Skills',
      tone: 'neutral',
      headline: 'No technical skills recorded yet',
      detail:
        'Add your programming languages, frameworks, and tools to track self-reported proficiency coverage.',
    })
  } else {
    observations.push({
      module: 'Technical Skills',
      tone: skillsAnalytics.overview.beginner > 0 ? 'attention' : 'positive',
      headline: `${skillsTotal} self-reported skills across ${skillsAnalytics.overview.categoriesCovered} categories`,
      detail: `${skillsAnalytics.overview.advanced} self-reported Advanced, ${skillsAnalytics.overview.intermediate} Intermediate, and ${skillsAnalytics.overview.beginner} Beginner-level skills${skillsAnalytics.overview.beginner > 0 ? ' that may benefit from deeper project practice.' : '.'}`,
    })
  }

  // 4. Aptitude Preparation Summary
  const aptTests = aptitudeAnalytics.overview.totalTests
  if (aptTests === 0) {
    inactiveAreas.push('Aptitude Practice')
    observations.push({
      module: 'Aptitude',
      tone: 'neutral',
      headline:
        dateRange === 'all'
          ? 'No aptitude tests recorded yet'
          : 'No aptitude tests logged in this date window',
      detail:
        'Record Quantitative, Logical, Verbal, or Data Interpretation drills to evaluate combined accuracy.',
    })
  } else {
    const weakList = aptitudeAnalytics.improvementInsights.weakCategories
    const weakNote = !aptitudeAnalytics.improvementInsights.hasEnoughData
      ? 'Not enough tests per category yet to flag weak areas reliably.'
      : weakList.length > 0
        ? `Lower accuracy observed in: ${weakList.map((c) => `${c.category} (${c.accuracy}%)`).join(', ')}.`
        : 'All evaluated categories are tracking at or above 75% accuracy.'

    observations.push({
      module: 'Aptitude',
      tone: weakList.length > 0 ? 'attention' : 'positive',
      headline: `${aptTests} aptitude ${aptTests === 1 ? 'test' : 'tests'} · ${aptitudeAnalytics.overview.overallAccuracy.toFixed(1)}% combined accuracy`,
      detail: `${aptitudeAnalytics.overview.totalCorrect} correct out of ${aptitudeAnalytics.overview.totalQuestionsAttempted} attempted questions. ${weakNote}`,
    })
  }

  // 5. Goal Completion Summary
  const goalsTotal = goalsAnalytics.overview.totalGoals
  if (goalsTotal === 0) {
    inactiveAreas.push('Goals Tracker')
    observations.push({
      module: 'Goals',
      tone: 'neutral',
      headline:
        dateRange === 'all'
          ? 'No preparation goals recorded yet'
          : 'No goal activity in this date window',
      detail:
        'Set Daily, Weekly, or Monthly targets to monitor completion velocity and deadlines.',
    })
  } else {
    const overdue = goalsAnalytics.overview.overdueCount
    observations.push({
      module: 'Goals',
      tone: overdue > 0 ? 'attention' : 'positive',
      headline: `${goalsAnalytics.overview.completedCount} of ${goalsTotal} goals completed (${goalsAnalytics.overview.overallCompletionPercentage}% overall)`,
      detail:
        overdue > 0
          ? `${overdue} ${overdue === 1 ? 'goal is' : 'goals are'} currently overdue, and ${goalsAnalytics.overview.approachingDeadlinesCount} approaching deadline within 3 days.`
          : `Zero overdue goals; ${goalsAnalytics.overview.inProgressCount} in progress and ${goalsAnalytics.overview.notStartedCount} not started.`,
    })
  }

  return {
    observations,
    inactiveAreas,
  }
}

/**
 * Aggregates cross-module analytics strictly from the existing module
 * localStorage services without inventing values or duplicating storage keys.
 */
export function getPlacementAnalyticsSnapshot(dateRange = 'all') {
  const cutoffYmd = getCutoffYmd(dateRange)

  const allDsa = safeRead(loadDsaProblems)
  const allProjects = safeRead(loadProjects)
  const allSkills = safeRead(loadSkills)
  const allAptitude = safeRead(loadAptitudeTests)
  const allGoals = safeRead(getGoals)

  // Apply date range filter using actual available date fields per module
  const filteredDsa = filterByCutoff(
    allDsa,
    (p) =>
      p.status === 'Solved' && extractYmd(p.solvingDate)
        ? extractYmd(p.solvingDate)
        : extractYmd(p.createdAt),
    cutoffYmd,
  )

  const filteredProjects = filterByCutoff(
    allProjects,
    (proj) =>
      extractYmd(proj.completionDate) ||
      extractYmd(proj.startDate) ||
      extractYmd(proj.updatedAt) ||
      extractYmd(proj.createdAt),
    cutoffYmd,
  )

  const filteredAptitude = filterByCutoff(
    allAptitude,
    (test) => extractYmd(test.testDate) || extractYmd(test.createdAt),
    cutoffYmd,
  )

  const filteredGoals = filterByCutoff(
    allGoals,
    (goal) =>
      extractYmd(goal.updatedAt) ||
      extractYmd(goal.createdAt) ||
      extractYmd(goal.startDate),
    cutoffYmd,
  )

  // Skills do not store historical practice-session dates; always reflect current inventory
  const skillsForAnalytics = allSkills

  const dsaAnalytics = computeDsaAnalytics(filteredDsa)
  const projectsAnalytics = computeProjectsAnalyticsData(filteredProjects)
  const skillsAnalytics = computeSkillsAnalytics(skillsForAnalytics)
  const aptitudeAnalytics = computeAptitudeAnalytics(filteredAptitude)
  const goalsAnalytics = getGoalAnalytics(filteredGoals)

  const provenance = {
    dsa: countProvenance(filteredDsa),
    projects: countProvenance(filteredProjects),
    skills: countProvenance(skillsForAnalytics),
    aptitude: countProvenance(filteredAptitude),
    goals: countProvenance(filteredGoals),
  }

  const totalRecordsCount =
    provenance.dsa.total +
    provenance.projects.total +
    provenance.skills.total +
    provenance.aptitude.total +
    provenance.goals.total

  const totalSampleCount =
    provenance.dsa.sampleCount +
    provenance.projects.sampleCount +
    provenance.skills.sampleCount +
    provenance.aptitude.sampleCount +
    provenance.goals.sampleCount

  const totalUserCount =
    provenance.dsa.userCount +
    provenance.projects.userCount +
    provenance.skills.userCount +
    provenance.aptitude.userCount +
    provenance.goals.userCount

  const overviewCards = {
    dsaSolved: dsaAnalytics.overview.solved,
    dsaTotal: dsaAnalytics.overview.total,
    totalProjects: projectsAnalytics.overview.total,
    completedProjects: projectsAnalytics.overview.completed,
    totalSkills: skillsAnalytics.overview.total,
    totalAptitudeTests: aptitudeAnalytics.overview.totalTests,
    overallAptitudeAccuracy: aptitudeAnalytics.overview.overallAccuracy,
    aptitudeAttemptedQuestions:
      aptitudeAnalytics.overview.totalQuestionsAttempted,
    totalGoals: goalsAnalytics.overview.totalGoals,
    completedGoals: goalsAnalytics.overview.completedCount,
  }

  const insights = buildPlacementInsights({
    dsaAnalytics,
    projectsAnalytics,
    skillsAnalytics,
    aptitudeAnalytics,
    goalsAnalytics,
    dateRange,
  })

  return {
    dateRange,
    cutoffYmd,
    provenance: {
      byModule: provenance,
      totalRecordsCount,
      totalSampleCount,
      totalUserCount,
      hasAnySampleData: totalSampleCount > 0,
      hasAnyUserData: totalUserCount > 0,
    },
    overviewCards,
    dsa: dsaAnalytics,
    projects: projectsAnalytics,
    skills: skillsAnalytics,
    aptitude: aptitudeAnalytics,
    goals: goalsAnalytics,
    insights,
  }
}
