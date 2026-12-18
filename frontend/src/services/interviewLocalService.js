import {
  createInitialSampleInterviews,
  INTERVIEW_CATEGORIES,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPES,
} from '../data/interviewPreviewData'
import {
  generateLocalId,
  saveLocalRecords,
} from '../utils/localStorageHelpers'

export const INTERVIEWS_STORAGE_KEY = 'cadence_mock_interviews_v1'

export function getTodayYmd() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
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

function parseOptionalScore(raw) {
  if (raw === null || raw === undefined) return null
  const str = String(raw).trim()
  if (!str) return null
  const num = Number(str)
  return Number.isFinite(num) ? num : Number.NaN
}

function sanitizeInterviewRecord(item, todayYmd) {
  if (!item || typeof item !== 'object') return null
  if (typeof item.id !== 'string' || typeof item.title !== 'string') return null

  const status = INTERVIEW_STATUSES.includes(item.status)
    ? item.status
    : 'Scheduled'

  const durationNum = Number(item.durationMinutes)
  const durationMinutes =
    Number.isFinite(durationNum) && durationNum > 0
      ? Math.round(durationNum)
      : 45

  let score = parseOptionalScore(item.score)
  if (Number.isNaN(score) || score === null) {
    score = status === 'Completed' ? 0 : null
  } else {
    score = Math.min(100, Math.max(0, Math.round(score * 10) / 10))
  }

  return {
    id: item.id,
    title: item.title,
    companyName:
      typeof item.companyName === 'string' && item.companyName.trim()
        ? item.companyName
        : 'Mock Partner',
    type: INTERVIEW_TYPES.includes(item.type) ? item.type : 'Technical',
    category: INTERVIEW_CATEGORIES.includes(item.category)
      ? item.category
      : 'General',
    interviewDate: isValidCalendarYmd(item.interviewDate)
      ? item.interviewDate
      : todayYmd,
    durationMinutes,
    status,
    score: status === 'Completed' ? score : score,
    feedback: typeof item.feedback === 'string' ? item.feedback : '',
    areasForImprovement:
      typeof item.areasForImprovement === 'string'
        ? item.areasForImprovement
        : '',
    notes: typeof item.notes === 'string' ? item.notes : '',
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

export function loadInterviews() {
  const todayYmd = getTodayYmd()
  try {
    const raw = window.localStorage.getItem(INTERVIEWS_STORAGE_KEY)
    if (raw === null) {
      const seed = createInitialSampleInterviews().map((r) =>
        sanitizeInterviewRecord(r, todayYmd),
      )
      saveLocalRecords(INTERVIEWS_STORAGE_KEY, seed)
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      const seed = createInitialSampleInterviews().map((r) =>
        sanitizeInterviewRecord(r, todayYmd),
      )
      saveLocalRecords(INTERVIEWS_STORAGE_KEY, seed)
      return seed
    }
    const sanitized = parsed
      .map((item) => sanitizeInterviewRecord(item, todayYmd))
      .filter(Boolean)
    if (parsed.length > 0 && sanitized.length === 0) {
      const seed = createInitialSampleInterviews().map((r) =>
        sanitizeInterviewRecord(r, todayYmd),
      )
      saveLocalRecords(INTERVIEWS_STORAGE_KEY, seed)
      return seed
    }
    return sanitized
  } catch {
    const seed = createInitialSampleInterviews().map((r) =>
      sanitizeInterviewRecord(r, todayYmd),
    )
    saveLocalRecords(INTERVIEWS_STORAGE_KEY, seed)
    return seed
  }
}

export function resetSampleInterviews() {
  const todayYmd = getTodayYmd()
  const seed = createInitialSampleInterviews().map((r) =>
    sanitizeInterviewRecord(r, todayYmd),
  )
  return saveLocalRecords(INTERVIEWS_STORAGE_KEY, seed)
}

export function validateInterviewInput(input) {
  const errors = {}
  const title = (input.title || '').trim()
  const companyName = (input.companyName || '').trim()

  if (!title) {
    errors.title = 'Interview title is required.'
  } else if (title.length < 2 || title.length > 140) {
    errors.title = 'Interview title must be between 2 and 140 characters.'
  }

  if (!companyName) {
    errors.companyName = 'Company name is required.'
  } else if (companyName.length < 2 || companyName.length > 100) {
    errors.companyName = 'Company name must be between 2 and 100 characters.'
  }

  if (!INTERVIEW_TYPES.includes(input.type)) {
    errors.type = 'Select a valid interview type.'
  }

  if (!INTERVIEW_CATEGORIES.includes(input.category)) {
    errors.category = 'Select a valid interview category.'
  }

  if (!INTERVIEW_STATUSES.includes(input.status)) {
    errors.status = 'Select a valid interview status.'
  }

  const interviewDate = (input.interviewDate || '').trim()
  if (!interviewDate) {
    errors.interviewDate = 'Interview date is required.'
  } else if (!isValidCalendarYmd(interviewDate)) {
    errors.interviewDate = 'Enter a valid date in YYYY-MM-DD format.'
  }

  const durationNum = Number(input.durationMinutes)
  if (
    String(input.durationMinutes ?? '').trim() === '' ||
    !Number.isFinite(durationNum) ||
    durationNum <= 0
  ) {
    errors.durationMinutes = 'Duration must be a positive number of minutes.'
  }

  const parsedScore = parseOptionalScore(input.score)
  if (input.status === 'Completed' && parsedScore === null) {
    errors.score = 'Score (0–100) is required for completed interviews.'
  } else if (Number.isNaN(parsedScore)) {
    errors.score = 'Score must be a valid number between 0 and 100.'
  } else if (parsedScore !== null && (parsedScore < 0 || parsedScore > 100)) {
    errors.score = 'Score must be between 0 and 100.'
  }

  return errors
}

function buildRecordFromInput(input, existing = null) {
  const nowIso = new Date().toISOString()
  const parsedScore = parseOptionalScore(input.score)
  const validScore =
    parsedScore !== null && Number.isFinite(parsedScore)
      ? Math.round(parsedScore * 10) / 10
      : null

  return {
    id: existing ? existing.id : generateLocalId('int'),
    title: input.title.trim(),
    companyName: input.companyName.trim(),
    type: input.type,
    category: input.category,
    interviewDate: input.interviewDate.trim(),
    durationMinutes: Math.round(Number(input.durationMinutes)),
    status: input.status,
    score: input.status === 'Completed' ? validScore : validScore,
    feedback: (input.feedback || '').trim(),
    areasForImprovement: (input.areasForImprovement || '').trim(),
    notes: (input.notes || '').trim(),
    createdAt: existing ? existing.createdAt : nowIso,
    updatedAt: nowIso,
    isSample: false,
  }
}

export function createInterview(currentInterviews, input) {
  const newRecord = buildRecordFromInput(input)
  const next = [newRecord, ...currentInterviews]
  saveLocalRecords(INTERVIEWS_STORAGE_KEY, next)
  return { record: newRecord, interviews: next }
}

export function updateInterview(currentInterviews, id, input) {
  let updatedRecord = null
  const next = currentInterviews.map((item) => {
    if (item.id !== id) return item
    updatedRecord = buildRecordFromInput(input, item)
    return updatedRecord
  })
  saveLocalRecords(INTERVIEWS_STORAGE_KEY, next)
  return { record: updatedRecord, interviews: next }
}

export function updateInterviewStatus(
  currentInterviews,
  id,
  { status, score, feedback, areasForImprovement },
) {
  const nowIso = new Date().toISOString()
  let updatedRecord = null
  const parsedScore = parseOptionalScore(score)

  const next = currentInterviews.map((item) => {
    if (item.id !== id) return item
    updatedRecord = {
      ...item,
      status,
      score:
        status === 'Completed'
          ? parsedScore !== null && Number.isFinite(parsedScore)
            ? Math.round(parsedScore * 10) / 10
            : item.score
          : status === 'Cancelled'
            ? null
            : item.score,
      feedback:
        feedback !== undefined ? feedback.trim() : item.feedback,
      areasForImprovement:
        areasForImprovement !== undefined
          ? areasForImprovement.trim()
          : item.areasForImprovement,
      updatedAt: nowIso,
    }
    return updatedRecord
  })

  saveLocalRecords(INTERVIEWS_STORAGE_KEY, next)
  return { record: updatedRecord, interviews: next }
}

export function deleteInterview(currentInterviews, id) {
  const next = currentInterviews.filter((item) => item.id !== id)
  saveLocalRecords(INTERVIEWS_STORAGE_KEY, next)
  return next
}

export function computeInterviewAnalytics(interviews) {
  const todayYmd = getTodayYmd()
  const total = interviews.length
  let scheduledCount = 0
  let completedCount = 0
  let cancelledCount = 0

  const scoredCompleted = []

  const typeMap = new Map(
    INTERVIEW_TYPES.map((type) => [type, { type, count: 0, completed: 0 }]),
  )

  const categoryMap = new Map(
    INTERVIEW_CATEGORIES.map((category) => [
      category,
      {
        category,
        shortLabel: category
          .replace('Web Development', 'Web Dev')
          .replace('Core Subjects', 'Core CS')
          .replace('Communication', 'Comm.'),
        count: 0,
        completed: 0,
      },
    ]),
  )

  const upcomingScheduled = []

  for (const item of interviews) {
    if (item.status === 'Scheduled') {
      scheduledCount += 1
      if (item.interviewDate && item.interviewDate >= todayYmd) {
        upcomingScheduled.push(item)
      }
    } else if (item.status === 'Completed') {
      completedCount += 1
      if (
        typeof item.score === 'number' &&
        Number.isFinite(item.score) &&
        item.score >= 0 &&
        item.score <= 100
      ) {
        scoredCompleted.push(item)
      }
    } else if (item.status === 'Cancelled') {
      cancelledCount += 1
    }

    const typeEntry = typeMap.get(item.type) || typeMap.get('Mixed')
    typeEntry.count += 1
    if (item.status === 'Completed') typeEntry.completed += 1

    const catEntry = categoryMap.get(item.category) || categoryMap.get('General')
    catEntry.count += 1
    if (item.status === 'Completed') catEntry.completed += 1
  }

  upcomingScheduled.sort((a, b) =>
    (a.interviewDate || '').localeCompare(b.interviewDate || ''),
  )

  const averageScore =
    scoredCompleted.length > 0
      ? Math.round(
          (scoredCompleted.reduce((sum, r) => sum + r.score, 0) /
            scoredCompleted.length) *
            10,
        ) / 10
      : null

  const highestScoreRecord =
    scoredCompleted.length > 0
      ? scoredCompleted.reduce((best, curr) =>
          curr.score > best.score ? curr : best,
        )
      : null

  const statusDistribution = [
    { status: 'Completed', count: completedCount, color: '#14B8A6' },
    { status: 'Scheduled', count: scheduledCount, color: '#3B82F6' },
    { status: 'Cancelled', count: cancelledCount, color: '#64748B' },
  ]

  const scoreTrend = [...scoredCompleted]
    .sort((a, b) => (a.interviewDate || '').localeCompare(b.interviewDate || ''))
    .map((r) => ({
      date: (r.interviewDate || '').slice(5),
      fullDate: r.interviewDate,
      title: r.title,
      company: r.companyName,
      score: r.score,
    }))

  const recentInterviews = [...interviews]
    .sort((a, b) => {
      const dateCmp = (b.interviewDate || '').localeCompare(a.interviewDate || '')
      if (dateCmp !== 0) return dateCmp
      return (b.updatedAt || '').localeCompare(a.updatedAt || '')
    })
    .slice(0, 5)

  const sampleCount = interviews.filter((r) => r.isSample).length

  return {
    overview: {
      total,
      scheduledCount,
      completedCount,
      cancelledCount,
      scoredCompletedCount: scoredCompleted.length,
      averageScore,
      highestScore: highestScoreRecord ? highestScoreRecord.score : null,
      highestScoreCompany: highestScoreRecord
        ? highestScoreRecord.companyName
        : '',
      sampleCount,
    },
    statusDistribution,
    typeDistribution: Array.from(typeMap.values()),
    categoryDistribution: Array.from(categoryMap.values()),
    scoreTrend,
    upcomingScheduled,
    recentInterviews,
  }
}
