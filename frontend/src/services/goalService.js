import { apiClient, unwrapEnvelope } from './api'
import { GOAL_TYPES } from '../data/goalPreviewData'

export function getTodayYmd() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function calculateCompletionPercentage(currentProgress, targetValue) {
  const target = Number(targetValue)
  const current = Number(currentProgress)
  if (!Number.isFinite(target) || target <= 0) return 0
  if (!Number.isFinite(current) || current <= 0) return 0
  return Math.min(100, Math.round((current / target) * 1000) / 10)
}

export function calculateGoalStatus(
  currentProgress,
  targetValue,
  deadline,
  todayYmd = getTodayYmd(),
) {
  const target = Number(targetValue)
  const current = Number(currentProgress)
  if (Number.isFinite(target) && target > 0 && current >= target) {
    return 'Completed'
  }
  if (deadline && deadline < todayYmd) return 'Missed'
  if (Number.isFinite(current) && current > 0) return 'In Progress'
  return 'Not Started'
}

function computeRemainingDays(deadline) {
  if (!deadline) return 0
  const today = new Date(`${getTodayYmd()}T12:00:00`)
  const target = new Date(`${deadline}T12:00:00`)
  if (Number.isNaN(target.getTime())) return 0
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export function mapGoalFromApi(row) {
  const deadline = row.deadline || ''
  const remainingDays = computeRemainingDays(deadline)
  return {
    id: row.goal_id,
    goal_id: row.goal_id,
    title: row.title || '',
    description: row.description || '',
    type: row.goal_type || 'Weekly',
    goal_type: row.goal_type || 'Weekly',
    targetValue: Number(row.target_value ?? 1),
    currentProgress: Number(row.current_progress ?? 0),
    completionPercentage: Number(row.completion_percentage ?? 0),
    startDate: row.start_date || '',
    deadline,
    status: row.status || 'Not Started',
    isOverdue: Boolean(row.is_overdue),
    remainingDays,
    isApproaching: !row.is_overdue && remainingDays >= 0 && remainingDays <= 3,
    progressHistory: Array.isArray(row.progress_history)
      ? row.progress_history
      : [],
    createdAt: row.created_at || '',
    updatedAt: row.updated_at || '',
  }
}

export function mapGoalFormToPayload(form, isEdit = false) {
  const payload = {
    title: (form.title || '').trim(),
    description: (form.description || '').trim() || null,
    goal_type: form.type,
    target_value: Number.parseInt(form.targetValue, 10),
    start_date: form.startDate,
    deadline: form.deadline,
  }
  if (!isEdit && form.currentProgress !== '' && form.currentProgress != null) {
    payload.current_progress = Number.parseInt(form.currentProgress, 10)
  }
  return payload
}

export function validateGoalFormInput(form, isEdit = false) {
  const errors = {}
  const title = (form.title || '').trim()
  if (!title || title.length < 2) {
    errors.title = 'Goal title is required (at least 2 characters).'
  } else if (title.length > 200) {
    errors.title = 'Goal title must be 200 characters or less.'
  }

  if (!form.type || !GOAL_TYPES.includes(form.type)) {
    errors.type = 'Select a valid goal cadence (Daily, Weekly, Monthly).'
  }

  const target = Number.parseInt(form.targetValue, 10)
  if (!Number.isInteger(target) || target < 1) {
    errors.targetValue = 'Target value must be a whole integer of at least 1.'
  }

  if (!isEdit) {
    const current = Number.parseInt(form.currentProgress, 10)
    if (!Number.isInteger(current) || current < 0) {
      errors.currentProgress = 'Current progress must be a non-negative integer.'
    }
  }

  if (!form.startDate) {
    errors.startDate = 'Start date is required.'
  }
  if (!form.deadline) {
    errors.deadline = 'Deadline is required.'
  } else if (form.startDate && form.deadline < form.startDate) {
    errors.deadline = 'Deadline cannot be earlier than start date.'
  }

  return errors
}

export function mapGoalAnalyticsFromApi(raw) {
  const totalGoals = Number(raw?.total_goals ?? 0)
  const completedCount = Number(raw?.completed_goals ?? 0)
  const inProgressCount = Number(raw?.in_progress_goals ?? 0)
  const notStartedCount = Number(raw?.not_started_goals ?? 0)
  const missedCount = Number(raw?.missed_goals ?? 0)
  const overdueCount = Number(raw?.overdue_goals ?? 0)
  const overallCompletionPercentage = Number(
    raw?.overall_completion_percentage ?? 0,
  )

  const statusDistribution = [
    { status: 'Completed', count: completedCount, color: '#14B8A6' },
    { status: 'In Progress', count: inProgressCount, color: '#3B82F6' },
    { status: 'Not Started', count: notStartedCount, color: '#64748B' },
    { status: 'Missed', count: missedCount, color: '#F43F5E' },
  ]

  const byTypeRaw = Array.isArray(raw?.by_type) ? raw.by_type : []
  const typeLookup = new Map(byTypeRaw.map((entry) => [entry.goal_type, entry]))
  const typeDistribution = GOAL_TYPES.map((type) => {
    const item = typeLookup.get(type) || {}
    const count = Number(item.total_goals ?? 0)
    const completed = Number(item.completed_goals ?? 0)
    return {
      type,
      count,
      completed,
      inProgress: Number(item.in_progress_goals ?? 0),
      avgCompletion: Number(item.average_completion_percentage ?? 0),
    }
  })

  const activityTrend = (Array.isArray(raw?.completion_trends)
    ? raw.completion_trends
    : []
  ).map((wk, idx, arr) => {
    let label = wk.week
    if (idx === arr.length - 1) {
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
      date: label,
      logs: Number(wk.progress_logs_count ?? 0),
      netProgress: Number(wk.net_progress_added ?? 0),
    }
  })

  const upcomingDeadlines = (Array.isArray(raw?.upcoming_deadlines)
    ? raw.upcoming_deadlines
    : []
  ).map(mapGoalFromApi)

  const recentProgressUpdates = Array.isArray(raw?.recent_progress_updates)
    ? raw.recent_progress_updates
    : []

  return {
    overview: {
      totalGoals,
      completedCount,
      inProgressCount,
      notStartedCount,
      missedCount,
      overdueCount,
      overallCompletionPercentage,
    },
    statusDistribution,
    typeDistribution,
    activityTrend,
    upcomingDeadlines,
    recentProgressUpdates,
  }
}

export async function listGoals(params = {}) {
  const queryParams = {
    page: params.page || 1,
    per_page: params.per_page || 6,
    sort_by: params.sort_by || 'deadline',
    sort_order: params.sort_order || 'asc',
  }
  if (params.search?.trim()) queryParams.search = params.search.trim()
  if (params.goal_type && params.goal_type !== 'ALL') {
    queryParams.goal_type = params.goal_type
  }
  if (params.status && params.status !== 'ALL') {
    queryParams.status = params.status
  }
  if (params.start_date) queryParams.start_date = params.start_date
  if (params.end_date) queryParams.end_date = params.end_date

  const response = await apiClient.get('/api/goals', { params: queryParams })
  const data = unwrapEnvelope(response.data)
  const items = Array.isArray(data?.items)
    ? data.items.map(mapGoalFromApi)
    : Array.isArray(data)
      ? data.map(mapGoalFromApi)
      : []

  return {
    items,
    pagination: response.data?.meta || {
      page: queryParams.page,
      per_page: queryParams.per_page,
      total_items: items.length,
      total_pages: items.length > 0 ? 1 : 0,
      has_next: false,
      has_prev: false,
    },
  }
}

export async function getGoalById(goalId) {
  const response = await apiClient.get(`/api/goals/${goalId}`)
  const raw = unwrapEnvelope(response.data)
  return mapGoalFromApi(raw)
}

export async function getGoalAnalytics() {
  const response = await apiClient.get('/api/goals/analytics')
  const raw = unwrapEnvelope(response.data)
  return mapGoalAnalyticsFromApi(raw)
}

export async function createGoal(form) {
  const payload = mapGoalFormToPayload(form, false)
  const response = await apiClient.post('/api/goals', payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Goal created successfully.',
    goal: mapGoalFromApi(raw),
  }
}

export async function updateGoal(goalId, form) {
  const payload = mapGoalFormToPayload(form, true)
  const response = await apiClient.put(`/api/goals/${goalId}`, payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Goal updated successfully.',
    goal: mapGoalFromApi(raw),
  }
}

export async function logGoalProgress(goalId, progressIncrement, notes = '') {
  const response = await apiClient.post(`/api/goals/${goalId}/progress`, {
    progress_increment: Number.parseInt(progressIncrement, 10),
    notes: notes?.trim() || null,
  })
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Goal progress updated.',
    goal: mapGoalFromApi(raw?.goal || raw),
  }
}

export async function deleteGoal(goalId) {
  const response = await apiClient.delete(`/api/goals/${goalId}`)
  return {
    message: response.data?.message || 'Goal deleted successfully.',
  }
}
