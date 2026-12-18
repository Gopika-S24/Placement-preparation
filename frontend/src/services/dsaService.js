import { apiClient, unwrapEnvelope } from './api'
import { DSA_DIFFICULTIES, DSA_PLATFORMS, DSA_TOPICS } from '../data/dsaSeedData'

function mapProblemFromApi(row) {
  return {
    id: row.problem_id,
    problem_id: row.problem_id,
    title: row.title || '',
    platform: row.platform || 'LeetCode',
    difficulty: row.difficulty || 'Medium',
    topic: row.topic || 'Arrays',
    url: row.problem_url || '',
    problem_url: row.problem_url || '',
    status: row.solving_status || 'Solved',
    solving_status: row.solving_status || 'Solved',
    solvingDate: row.solving_date || '',
    solving_date: row.solving_date || '',
    notes: row.notes || '',
    createdAt: row.created_at || '',
    updatedAt: row.updated_at || '',
  }
}

export function mapDsaFormToPayload(form) {
  const status = form.status || 'Solved'
  return {
    title: (form.title || '').trim(),
    platform: form.platform,
    problem_url: (form.url || '').trim() || null,
    difficulty: form.difficulty,
    topic: form.topic,
    solving_status: status,
    solving_date: form.solvingDate ? form.solvingDate.trim() : null,
    notes: (form.notes || '').trim() || null,
  }
}

export function validateDsaFormInput(form) {
  const errors = {}
  const title = (form.title || '').trim()
  if (!title || title.length < 2) {
    errors.title = 'Problem title must be at least 2 characters.'
  }

  const url = (form.url || '').trim()
  if (url) {
    try {
      const parsed = new URL(url)
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.url = 'Problem URL must start with http:// or https://.'
      }
    } catch {
      errors.url = 'Enter a valid URL (e.g. https://leetcode.com/problems/...).'
    }
  }

  if (form.solvingDate) {
    const todayYmd = new Date().toISOString().slice(0, 10)
    if (form.solvingDate > todayYmd) {
      errors.solvingDate = 'Solving date cannot be in the future.'
    }
  }

  return errors
}

function calculateStreak(dateSet) {
  if (!dateSet || dateSet.size === 0) return 0
  const toYmd = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const cursor = new Date()
  cursor.setHours(12, 0, 0, 0)
  if (!dateSet.has(toYmd(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
    if (!dateSet.has(toYmd(cursor))) return 0
  }
  let streak = 0
  while (dateSet.has(toYmd(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function mapDsaAnalyticsFromApi(raw) {
  const byDiff = raw?.by_difficulty || {}
  const solvedByDiff = raw?.solved_by_difficulty || {}
  const byStatus = raw?.by_status || {}
  const rawTopics = Array.isArray(raw?.by_topic) ? raw.by_topic : []
  const rawPlatforms = Array.isArray(raw?.by_platform) ? raw.by_platform : []
  const rawWeekly = Array.isArray(raw?.weekly_activity) ? raw.weekly_activity : []
  const rawMonthly = Array.isArray(raw?.monthly_activity) ? raw.monthly_activity : []
  const rawRecent = Array.isArray(raw?.recent_solved) ? raw.recent_solved : []

  const total = Number(raw?.total_problems ?? raw?.total_logged ?? 0)
  const solved = Number(raw?.total_solved ?? byStatus.Solved ?? 0)
  const inProgress =
    Number(byStatus.Attempted ?? 0) + Number(byStatus.Revisit ?? 0)
  const notStarted = Number(byStatus.Todo ?? 0)

  const difficultyDistribution = DSA_DIFFICULTIES.map((difficulty) => ({
    difficulty,
    total: Number(byDiff[difficulty] ?? 0),
    solved: Number(solvedByDiff[difficulty] ?? 0),
  }))

  const platformLookup = new Map(
    rawPlatforms.map((item) => [
      item.platform,
      {
        platform: item.platform,
        total: Number(item.count ?? item.total ?? 0),
        solved: Number(item.solved ?? 0),
      },
    ]),
  )
  const platformDistribution = [
    ...DSA_PLATFORMS.map(
      (platform) =>
        platformLookup.get(platform) || { platform, total: 0, solved: 0 },
    ),
    ...Array.from(platformLookup.values()).filter(
      (entry) => !DSA_PLATFORMS.includes(entry.platform),
    ),
  ]

  const topicDistribution = rawTopics.map((entry) => ({
    topic: entry.topic,
    total: Number(entry.total ?? 0),
    solved: Number(entry.solved ?? 0),
    progress: Math.round(Number(entry.solving_percentage ?? 0)),
  }))

  const weeklyActivity = rawWeekly.map((wk, idx) => {
    let label = wk.week
    if (idx === rawWeekly.length - 1) {
      label = 'This Wk'
    } else if (wk.week_start) {
      const parsed = new Date(`${wk.week_start}T12:00:00`)
      if (!Number.isNaN(parsed.getTime())) {
        label = parsed.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })
      }
    }
    return {
      week: label,
      solved: Number(wk.solved_count ?? 0),
    }
  })

  const monthlyActivity = rawMonthly.map((m) => {
    let label = m.month
    if (m.month && /^\d{4}-\d{2}$/.test(m.month)) {
      const parsed = new Date(`${m.month}-01T12:00:00`)
      if (!Number.isNaN(parsed.getTime())) {
        label = parsed.toLocaleDateString('en-US', { month: 'short' })
      }
    }
    return {
      month: label,
      solved: Number(m.solved_count ?? 0),
    }
  })

  const recentlySolved = rawRecent.map(mapProblemFromApi)
  const recentSolvedDates = new Set(
    recentlySolved.map((p) => p.solvingDate).filter(Boolean),
  )

  return {
    overview: {
      total,
      solved,
      inProgress,
      notStarted,
      attempted: Number(byStatus.Attempted ?? 0),
      revisit: Number(byStatus.Revisit ?? 0),
      todo: Number(byStatus.Todo ?? 0),
      easyTotal: Number(byDiff.Easy ?? 0),
      easySolved: Number(solvedByDiff.Easy ?? 0),
      mediumTotal: Number(byDiff.Medium ?? 0),
      mediumSolved: Number(solvedByDiff.Medium ?? 0),
      hardTotal: Number(byDiff.Hard ?? 0),
      hardSolved: Number(solvedByDiff.Hard ?? 0),
      currentStreak: calculateStreak(recentSolvedDates),
      solvedThisWeek: weeklyActivity.length > 0 ? weeklyActivity[weeklyActivity.length - 1].solved : 0,
      sampleCount: 0,
    },
    difficultyDistribution,
    platformDistribution,
    topicDistribution: topicDistribution.length > 0
      ? topicDistribution
      : DSA_TOPICS.slice(0, 0),
    weeklyActivity,
    monthlyActivity,
    recentlySolved,
  }
}

export async function listDsaProblems(params = {}) {
  const queryParams = {
    page: params.page || 1,
    per_page: params.per_page || 6,
    sort_by: params.sort_by || 'created_at',
    sort_order: params.sort_order || 'desc',
  }
  if (params.search?.trim()) queryParams.search = params.search.trim()
  if (params.platform && params.platform !== 'ALL') queryParams.platform = params.platform
  if (params.difficulty && params.difficulty !== 'ALL') queryParams.difficulty = params.difficulty
  if (params.topic && params.topic !== 'ALL') queryParams.topic = params.topic
  if (params.solving_status && params.solving_status !== 'ALL') {
    queryParams.solving_status = params.solving_status
  }
  if (params.start_date) queryParams.start_date = params.start_date
  if (params.end_date) queryParams.end_date = params.end_date

  const response = await apiClient.get('/api/dsa', { params: queryParams })
  const data = unwrapEnvelope(response.data)
  const items = Array.isArray(data?.items)
    ? data.items.map(mapProblemFromApi)
    : Array.isArray(data)
      ? data.map(mapProblemFromApi)
      : []

  return {
    items,
    pagination: response.data?.meta || data?.pagination || {
      page: queryParams.page,
      per_page: queryParams.per_page,
      total_items: items.length,
      total_pages: items.length > 0 ? 1 : 0,
      has_next: false,
      has_prev: false,
    },
  }
}

export async function getDsaAnalytics() {
  const response = await apiClient.get('/api/dsa/analytics')
  const raw = unwrapEnvelope(response.data)
  return mapDsaAnalyticsFromApi(raw)
}

export async function createDsaProblem(form) {
  const payload = mapDsaFormToPayload(form)
  const response = await apiClient.post('/api/dsa', payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'DSA problem added.',
    problem: mapProblemFromApi(raw?.problem || raw),
  }
}

export async function updateDsaProblem(problemId, form) {
  const payload = mapDsaFormToPayload(form)
  const response = await apiClient.put(`/api/dsa/${problemId}`, payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'DSA problem updated.',
    problem: mapProblemFromApi(raw?.problem || raw),
  }
}

export async function deleteDsaProblem(problemId) {
  const response = await apiClient.delete(`/api/dsa/${problemId}`)
  return {
    message: response.data?.message || 'DSA problem deleted.',
  }
}
