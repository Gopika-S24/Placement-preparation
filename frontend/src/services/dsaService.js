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

export async function getDsaConnectionStatus() {
  const response = await apiClient.get('/api/dsa/status')
  const raw = unwrapEnvelope(response.data)
  return {
    apiConnected: Boolean(raw?.api_connected),
    databaseConnected: Boolean(raw?.database_connected),
  }
}

export function toIsoDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getWeekBounds(referenceDate = new Date()) {
  const base =
    typeof referenceDate === 'string'
      ? new Date(`${referenceDate}T12:00:00`)
      : new Date(
          referenceDate.getFullYear(),
          referenceDate.getMonth(),
          referenceDate.getDate(),
          12,
          0,
          0,
        )
  const dayOfWeek = base.getDay() // 0 = Sun, 1 = Mon, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const start = new Date(base)
  start.setDate(base.getDate() + diffToMonday)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return {
    weekStartDate: toIsoDateString(start),
    weekEndDate: toIsoDateString(end),
  }
}

export function shiftWeekBounds(weekStartDate, deltaWeeks) {
  const start = new Date(`${weekStartDate}T12:00:00`)
  start.setDate(start.getDate() + deltaWeeks * 7)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return {
    weekStartDate: toIsoDateString(start),
    weekEndDate: toIsoDateString(end),
  }
}

export function formatWeekRangeLabel(weekStartDate, weekEndDate) {
  if (!weekStartDate || !weekEndDate) return ''
  const start = new Date(`${weekStartDate}T12:00:00`)
  const end = new Date(`${weekEndDate}T12:00:00`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${weekStartDate} - ${weekEndDate}`
  }
  const fmt = (dt, withYear) =>
    dt.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      ...(withYear ? { year: 'numeric' } : {}),
    })
  const showYear = start.getFullYear() !== new Date().getFullYear() || end.getFullYear() !== new Date().getFullYear()
  return `${fmt(start, false)} – ${fmt(end, showYear)}`
}

function mapWeeklyTargetFromApi(row) {
  return {
    target_id: row.target_id,
    id: row.target_id,
    student_id: row.student_id,
    topic: row.topic || 'Arrays',
    target_count: Number(row.target_count ?? 0),
    solved_count: Number(row.solved_count ?? 0),
    completion_percentage: Number(row.completion_percentage ?? 0),
    is_exceeded: Boolean(row.is_exceeded),
    exceeded_by: Number(row.exceeded_by ?? 0),
    week_start_date: row.week_start_date || '',
    week_end_date: row.week_end_date || '',
    created_at: row.created_at || '',
    updated_at: row.updated_at || '',
  }
}

export function validateWeeklyTargetInput(form) {
  const errors = {}
  if (!form.topic || !DSA_TOPICS.includes(form.topic)) {
    errors.topic = 'Please select a valid DSA topic.'
  }
  const count = Number(form.targetCount)
  if (!Number.isInteger(count) || count < 1 || count > 1000) {
    errors.targetCount = 'Target count must be a whole number between 1 and 1000.'
  }
  if (!form.weekStartDate) {
    errors.weekStartDate = 'Week start date is required.'
  }
  if (!form.weekEndDate) {
    errors.weekEndDate = 'Week end date is required.'
  }
  if (form.weekStartDate && form.weekEndDate) {
    const start = new Date(`${form.weekStartDate}T00:00:00`)
    const end = new Date(`${form.weekEndDate}T00:00:00`)
    const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24))
    if (diffDays <= 0) {
      errors.weekEndDate = 'Week end date must be after the start date.'
    } else if (diffDays > 7) {
      errors.weekEndDate = 'Target range cannot exceed 7 days for a weekly target.'
    }
  }
  return errors
}

export async function listDsaWeeklyTargets(params = {}) {
  const query = {}
  if (params.weekStartDate) query.week_start_date = params.weekStartDate
  if (params.weekEndDate) query.week_end_date = params.weekEndDate
  if (params.topic && params.topic !== 'ALL') query.topic = params.topic

  const response = await apiClient.get('/api/dsa/weekly-targets', { params: query })
  const raw = unwrapEnvelope(response.data)
  const items = Array.isArray(raw) ? raw.map(mapWeeklyTargetFromApi) : []
  const meta = response.data?.meta || {}
  const availableWeeks = Array.isArray(meta.available_weeks)
    ? meta.available_weeks.map((wk) => ({
        weekStartDate: wk.week_start_date,
        weekEndDate: wk.week_end_date,
      }))
    : []
  return {
    items,
    availableWeeks,
    totalTargets: Number(meta.total_targets ?? items.length),
  }
}

export async function createDsaWeeklyTarget(form) {
  const payload = {
    topic: form.topic,
    target_count: Number(form.targetCount),
    week_start_date: form.weekStartDate,
    week_end_date: form.weekEndDate,
  }
  const response = await apiClient.post('/api/dsa/weekly-targets', payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Weekly target created.',
    target: mapWeeklyTargetFromApi(raw),
  }
}

export async function updateDsaWeeklyTarget(targetId, form) {
  const payload = {
    topic: form.topic,
    target_count: Number(form.targetCount),
    week_start_date: form.weekStartDate,
    week_end_date: form.weekEndDate,
  }
  const response = await apiClient.put(`/api/dsa/weekly-targets/${targetId}`, payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Weekly target updated.',
    target: mapWeeklyTargetFromApi(raw),
  }
}

export async function deleteDsaWeeklyTarget(targetId) {
  const response = await apiClient.delete(`/api/dsa/weekly-targets/${targetId}`)
  return {
    message: response.data?.message || 'Weekly target deleted.',
  }
}
