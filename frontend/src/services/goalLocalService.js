import {
  createInitialSampleGoals,
  GOAL_CATEGORIES,
  GOAL_TYPES,
} from '../data/goalPreviewData'
import {
  generateLocalId,
  saveLocalRecords,
} from '../utils/localStorageHelpers'

export const GOALS_STORAGE_KEY = 'cadence_goals_v1'

export function getTodayYmd() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function calculateCompletionPercentage(currentProgress, targetValue) {
  const current = Number(currentProgress)
  const target = Number(targetValue)
  if (!Number.isFinite(target) || target <= 0) return 0
  if (!Number.isFinite(current) || current <= 0) return 0
  const raw = (current / target) * 100
  return Math.min(100, Math.round(raw * 10) / 10)
}

/**
 * Derives authoritative goal status from progress, target, and deadline.
 * Completed goals are never marked Overdue.
 */
export function calculateGoalStatus(
  currentProgress,
  targetValue,
  deadline,
  todayYmd = getTodayYmd(),
) {
  const current = Number(currentProgress) || 0
  const target = Number(targetValue) || 0

  if (target > 0 && current >= target) {
    return 'Completed'
  }
  if (deadline && deadline < todayYmd) {
    return 'Overdue'
  }
  if (current > 0) {
    return 'In Progress'
  }
  return 'Not Started'
}

export function getRemainingDays(deadline, todayYmd = getTodayYmd()) {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return null
  const deadlineMs = new Date(`${deadline}T00:00:00`).getTime()
  const todayMs = new Date(`${todayYmd}T00:00:00`).getTime()
  if (Number.isNaN(deadlineMs) || Number.isNaN(todayMs)) return null
  return Math.round((deadlineMs - todayMs) / (1000 * 60 * 60 * 24))
}

function isValidCalendarYmd(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false
  const parsed = new Date(`${str}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return false
  const y = parsed.getFullYear()
  const m = String(parsed.getMonth() + 1).padStart(2, '0')
  const d = String(parsed.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}` === str
}

function sanitizeGoalRecord(item, todayYmd) {
  if (!item || typeof item !== 'object') return null
  if (typeof item.id !== 'string' || typeof item.title !== 'string') return null

  const targetValue = Number(item.targetValue)
  if (!Number.isFinite(targetValue) || targetValue <= 0) return null

  const rawProgress = Number(item.currentProgress)
  const currentProgress = Number.isFinite(rawProgress)
    ? Math.min(targetValue, Math.max(0, rawProgress))
    : 0

  const startDate = isValidCalendarYmd(item.startDate)
    ? item.startDate
    : todayYmd
  const deadline = isValidCalendarYmd(item.deadline)
    ? item.deadline >= startDate
      ? item.deadline
      : startDate
    : startDate

  return {
    id: item.id,
    title: item.title,
    description: typeof item.description === 'string' ? item.description : '',
    category: GOAL_CATEGORIES.includes(item.category)
      ? item.category
      : 'General Preparation',
    type: GOAL_TYPES.includes(item.type) ? item.type : 'Weekly',
    targetValue,
    currentProgress,
    startDate,
    deadline,
    completionPercentage: calculateCompletionPercentage(
      currentProgress,
      targetValue,
    ),
    status: calculateGoalStatus(currentProgress, targetValue, deadline, todayYmd),
    createdAt:
      typeof item.createdAt === 'string'
        ? item.createdAt
        : new Date().toISOString(),
    updatedAt:
      typeof item.updatedAt === 'string'
        ? item.updatedAt
        : new Date().toISOString(),
    isSample: Boolean(item.isSample),
  }
}

export function getGoals() {
  const todayYmd = getTodayYmd()
  try {
    const raw = window.localStorage.getItem(GOALS_STORAGE_KEY)
    if (raw === null) {
      const seed = createInitialSampleGoals().map((g) =>
        sanitizeGoalRecord(g, todayYmd),
      )
      saveLocalRecords(GOALS_STORAGE_KEY, seed)
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      const seed = createInitialSampleGoals().map((g) =>
        sanitizeGoalRecord(g, todayYmd),
      )
      saveLocalRecords(GOALS_STORAGE_KEY, seed)
      return seed
    }
    const sanitized = parsed
      .map((item) => sanitizeGoalRecord(item, todayYmd))
      .filter(Boolean)
    if (parsed.length > 0 && sanitized.length === 0) {
      const seed = createInitialSampleGoals().map((g) =>
        sanitizeGoalRecord(g, todayYmd),
      )
      saveLocalRecords(GOALS_STORAGE_KEY, seed)
      return seed
    }
    return sanitized
  } catch {
    const seed = createInitialSampleGoals().map((g) =>
      sanitizeGoalRecord(g, todayYmd),
    )
    saveLocalRecords(GOALS_STORAGE_KEY, seed)
    return seed
  }
}

export function resetSampleGoals() {
  const todayYmd = getTodayYmd()
  const seed = createInitialSampleGoals().map((g) =>
    sanitizeGoalRecord(g, todayYmd),
  )
  return saveLocalRecords(GOALS_STORAGE_KEY, seed)
}

export function getGoalById(goals, id) {
  return goals.find((g) => g.id === id) || null
}

function parseFiniteNumber(raw) {
  const str = String(raw ?? '').trim()
  if (!str) return null
  const num = Number(str)
  return Number.isFinite(num) ? num : null
}

export function validateGoalInput(input) {
  const errors = {}
  const title = (input.title || '').trim()

  if (!title) {
    errors.title = 'Goal title is required.'
  } else if (title.length < 2 || title.length > 140) {
    errors.title = 'Goal title must be between 2 and 140 characters.'
  }

  if (!GOAL_CATEGORIES.includes(input.category)) {
    errors.category = 'Please select a valid goal category.'
  }

  if (!GOAL_TYPES.includes(input.type)) {
    errors.type = 'Please select a valid goal type.'
  }

  const targetValue = parseFiniteNumber(input.targetValue)
  if (targetValue === null || targetValue <= 0) {
    errors.targetValue = 'Target value must be a valid number greater than 0.'
  }

  const currentProgress = parseFiniteNumber(input.currentProgress)
  if (currentProgress === null || currentProgress < 0) {
    errors.currentProgress =
      'Current progress must be a valid number (0 or greater).'
  } else if (
    targetValue !== null &&
    targetValue > 0 &&
    currentProgress > targetValue
  ) {
    errors.currentProgress = `Current progress cannot exceed target value (${targetValue}).`
  }

  const startDate = (input.startDate || '').trim()
  if (!startDate) {
    errors.startDate = 'Start date is required.'
  } else if (!isValidCalendarYmd(startDate)) {
    errors.startDate = 'Enter a valid start date.'
  }

  const deadline = (input.deadline || '').trim()
  if (!deadline) {
    errors.deadline = 'Deadline is required.'
  } else if (!isValidCalendarYmd(deadline)) {
    errors.deadline = 'Enter a valid deadline date.'
  } else if (
    startDate &&
    isValidCalendarYmd(startDate) &&
    deadline < startDate
  ) {
    errors.deadline = 'Deadline cannot be earlier than start date.'
  }

  return errors
}

export function validateProgressUpdate(newProgressRaw, targetValue) {
  const errors = {}
  const parsed = parseFiniteNumber(newProgressRaw)

  if (parsed === null) {
    errors.currentProgress = 'Enter a valid numeric progress value.'
  } else if (parsed < 0) {
    errors.currentProgress = 'Current progress cannot be negative.'
  } else if (parsed > targetValue) {
    errors.currentProgress = `Current progress cannot exceed the target value (${targetValue}).`
  }

  return errors
}

export function createGoal(currentGoals, input) {
  const nowIso = new Date().toISOString()
  const targetValue = Number(input.targetValue)
  const currentProgress = Number(input.currentProgress) || 0
  const startDate = input.startDate.trim()
  const deadline = input.deadline.trim()

  const newRecord = {
    id: generateLocalId('goal'),
    title: input.title.trim(),
    description: (input.description || '').trim(),
    category: input.category,
    type: input.type,
    targetValue,
    currentProgress,
    startDate,
    deadline,
    completionPercentage: calculateCompletionPercentage(
      currentProgress,
      targetValue,
    ),
    status: calculateGoalStatus(currentProgress, targetValue, deadline),
    createdAt: nowIso,
    updatedAt: nowIso,
    isSample: false,
  }

  const next = [newRecord, ...currentGoals]
  saveLocalRecords(GOALS_STORAGE_KEY, next)
  return { record: newRecord, goals: next }
}

export function updateGoal(currentGoals, id, input) {
  const nowIso = new Date().toISOString()
  let updatedRecord = null

  const next = currentGoals.map((item) => {
    if (item.id !== id) return item
    const targetValue = Number(input.targetValue)
    const currentProgress = Number(input.currentProgress)
    const startDate = input.startDate.trim()
    const deadline = input.deadline.trim()

    updatedRecord = {
      ...item,
      title: input.title.trim(),
      description: (input.description || '').trim(),
      category: input.category,
      type: input.type,
      targetValue,
      currentProgress,
      startDate,
      deadline,
      completionPercentage: calculateCompletionPercentage(
        currentProgress,
        targetValue,
      ),
      status: calculateGoalStatus(currentProgress, targetValue, deadline),
      updatedAt: nowIso,
    }
    return updatedRecord
  })

  saveLocalRecords(GOALS_STORAGE_KEY, next)
  return { record: updatedRecord, goals: next }
}

export function updateGoalProgress(currentGoals, id, newProgress) {
  const nowIso = new Date().toISOString()
  let updatedRecord = null
  const numericProgress = Number(newProgress)

  const next = currentGoals.map((item) => {
    if (item.id !== id) return item
    updatedRecord = {
      ...item,
      currentProgress: numericProgress,
      completionPercentage: calculateCompletionPercentage(
        numericProgress,
        item.targetValue,
      ),
      status: calculateGoalStatus(
        numericProgress,
        item.targetValue,
        item.deadline,
      ),
      updatedAt: nowIso,
    }
    return updatedRecord
  })

  saveLocalRecords(GOALS_STORAGE_KEY, next)
  return { record: updatedRecord, goals: next }
}

export function deleteGoal(currentGoals, id) {
  const next = currentGoals.filter((item) => item.id !== id)
  saveLocalRecords(GOALS_STORAGE_KEY, next)
  return next
}

export function getGoalAnalytics(goals) {
  const todayYmd = getTodayYmd()
  const totalGoals = goals.length
  let completedCount = 0
  let inProgressCount = 0
  let notStartedCount = 0
  let overdueCount = 0
  let sumCompletionPercentages = 0

  const categoryMap = new Map(
    GOAL_CATEGORIES.map((category) => [
      category,
      {
        category,
        shortLabel: category
          .replace('DSA Practice', 'DSA')
          .replace('Technical Skills', 'Skills')
          .replace('Mock Interviews', 'Interviews')
          .replace('General Preparation', 'General'),
        count: 0,
        completed: 0,
      },
    ]),
  )

  const typeMap = new Map(
    GOAL_TYPES.map((type) => [type, { type, count: 0, completed: 0 }]),
  )

  const upcomingGoals = []
  const overdueGoals = []

  for (const g of goals) {
    const completionPct = calculateCompletionPercentage(
      g.currentProgress,
      g.targetValue,
    )
    const status = calculateGoalStatus(
      g.currentProgress,
      g.targetValue,
      g.deadline,
      todayYmd,
    )
    const remainingDays = getRemainingDays(g.deadline, todayYmd)

    sumCompletionPercentages += completionPct

    if (status === 'Completed') completedCount += 1
    else if (status === 'Overdue') overdueCount += 1
    else if (status === 'In Progress') inProgressCount += 1
    else notStartedCount += 1

    const catEntry =
      categoryMap.get(g.category) || categoryMap.get('General Preparation')
    catEntry.count += 1
    if (status === 'Completed') catEntry.completed += 1

    const typeEntry = typeMap.get(g.type) || typeMap.get('Weekly')
    typeEntry.count += 1
    if (status === 'Completed') typeEntry.completed += 1

    if (status !== 'Completed' && remainingDays !== null) {
      if (remainingDays < 0) {
        overdueGoals.push({ ...g, status, completionPercentage: completionPct, remainingDays })
      } else {
        upcomingGoals.push({
          ...g,
          status,
          completionPercentage: completionPct,
          remainingDays,
          isApproaching: remainingDays <= 3,
        })
      }
    }
  }

  upcomingGoals.sort((a, b) => a.deadline.localeCompare(b.deadline))
  overdueGoals.sort((a, b) => a.deadline.localeCompare(b.deadline))

  const overallCompletionPercentage =
    totalGoals > 0
      ? Math.round((sumCompletionPercentages / totalGoals) * 10) / 10
      : 0

  const statusDistribution = [
    { status: 'Completed', count: completedCount, color: '#14B8A6' },
    { status: 'In Progress', count: inProgressCount, color: '#3B82F6' },
    { status: 'Not Started', count: notStartedCount, color: '#64748B' },
    { status: 'Overdue', count: overdueCount, color: '#F43F5E' },
  ]

  // Timestamp-based goal creation & update activity across the last 7 days
  // (explicitly does not invent historical progress events)
  const activityByDay = []
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date()
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

    const createdCount = goals.filter(
      (g) => typeof g.createdAt === 'string' && g.createdAt.slice(0, 10) === ymd,
    ).length
    const updatedCount = goals.filter(
      (g) => typeof g.updatedAt === 'string' && g.updatedAt.slice(0, 10) === ymd,
    ).length

    activityByDay.push({
      date: i === 0 ? 'Today' : label,
      created: createdCount,
      updated: updatedCount,
    })
  }

  const approachingDeadlinesCount = upcomingGoals.filter(
    (g) => g.isApproaching,
  ).length

  const sampleCount = goals.filter((g) => g.isSample).length

  return {
    overview: {
      totalGoals,
      completedCount,
      inProgressCount,
      notStartedCount,
      overdueCount,
      remainingGoalsCount: totalGoals - completedCount,
      overallCompletionPercentage,
      approachingDeadlinesCount,
      sampleCount,
    },
    statusDistribution,
    categoryDistribution: Array.from(categoryMap.values()),
    typeDistribution: Array.from(typeMap.values()),
    activityTrend: activityByDay,
    upcomingGoals,
    overdueGoals,
  }
}
