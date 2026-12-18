import { apiClient, unwrapEnvelope } from './api'
import { APTITUDE_CATEGORIES } from '../data/aptitudePreviewData'

export function calculateTestAccuracy(correct, incorrect) {
  const c = Number(correct) || 0
  const i = Number(incorrect) || 0
  const attempted = c + i
  if (attempted <= 0) return 0
  return Math.round((c / attempted) * 1000) / 10
}

export function mapAptitudeFromApi(row) {
  const category = row.category || 'Quantitative Aptitude'
  const testDate = row.test_date || ''
  return {
    id: row.test_id,
    test_id: row.test_id,
    title: `${category} (${testDate || 'Session'})`,
    category,
    totalQuestions: Number(row.total_questions ?? 0),
    correctQuestions: Number(row.correct_answers ?? 0),
    incorrectQuestions: Number(row.incorrect_answers ?? 0),
    attemptedQuestions: Number(row.attempted_questions ?? 0),
    unattemptedQuestions: Number(row.unattempted_questions ?? 0),
    obtainedMarks: Number(row.score ?? 0),
    score: Number(row.score ?? 0),
    timeTaken: Number(row.time_taken ?? 0),
    accuracy: Number(row.accuracy_percentage ?? 0),
    testDate,
    test_date: testDate,
    createdAt: row.created_at || '',
    updatedAt: row.updated_at || '',
  }
}

export function mapAptitudeFormToPayload(form) {
  return {
    category: form.category,
    test_date: form.testDate,
    total_questions: Number.parseInt(form.totalQuestions, 10),
    correct_answers: Number.parseInt(form.correctQuestions, 10),
    incorrect_answers: Number.parseInt(form.incorrectQuestions, 10),
    unattempted_questions: Number.parseInt(form.unattemptedQuestions, 10),
    score: Number.parseFloat(form.score),
    time_taken: Number.parseInt(form.timeTaken, 10),
  }
}

export function validateAptitudeFormInput(form) {
  const errors = {}
  if (!form.category || !APTITUDE_CATEGORIES.includes(form.category)) {
    errors.category = 'Select a valid aptitude category.'
  }

  const totalQ = Number.parseInt(form.totalQuestions, 10)
  const correctQ = Number.parseInt(form.correctQuestions, 10)
  const incorrectQ = Number.parseInt(form.incorrectQuestions, 10)
  const unattemptedQ = Number.parseInt(form.unattemptedQuestions, 10)

  if (!Number.isInteger(totalQ) || totalQ < 1) {
    errors.totalQuestions = 'Total questions must be at least 1.'
  }
  if (!Number.isInteger(correctQ) || correctQ < 0) {
    errors.correctQuestions = 'Correct answers cannot be negative.'
  }
  if (!Number.isInteger(incorrectQ) || incorrectQ < 0) {
    errors.incorrectQuestions = 'Incorrect answers cannot be negative.'
  }
  if (!Number.isInteger(unattemptedQ) || unattemptedQ < 0) {
    errors.unattemptedQuestions = 'Unattempted questions cannot be negative.'
  }

  if (
    !errors.totalQuestions &&
    !errors.correctQuestions &&
    !errors.incorrectQuestions &&
    !errors.unattemptedQuestions &&
    correctQ + incorrectQ + unattemptedQ !== totalQ
  ) {
    errors.questionSum = `Correct (${correctQ}) + Incorrect (${incorrectQ}) + Unattempted (${unattemptedQ}) must equal Total Questions (${totalQ}).`
  }

  const scoreNum = Number.parseFloat(form.score)
  if (form.score === '' || Number.isNaN(scoreNum) || scoreNum < 0 || scoreNum > 9999.99) {
    errors.score = 'Score must be between 0 and 9999.99.'
  }

  const timeNum = Number.parseInt(form.timeTaken, 10)
  if (!Number.isInteger(timeNum) || timeNum < 1) {
    errors.timeTaken = 'Time taken must be at least 1 minute.'
  }

  if (!form.testDate) {
    errors.testDate = 'Test date is required.'
  } else {
    const todayYmd = new Date().toISOString().slice(0, 10)
    if (form.testDate > todayYmd) {
      errors.testDate = 'Test date cannot be in the future.'
    }
  }

  return errors
}

function shortCategoryName(category) {
  if (category === 'Quantitative Aptitude') return 'Quant'
  if (category === 'Logical Reasoning') return 'Logical'
  if (category === 'Verbal Ability') return 'Verbal'
  if (category === 'Data Interpretation') return 'DI'
  return category
}

export function mapAptitudeAnalyticsFromApi(raw) {
  const totalTests = Number(raw?.total_tests ?? 0)
  const totalQuestionsAttempted = Number(raw?.total_questions_attempted ?? 0)
  const totalCorrect = Number(raw?.total_correct ?? 0)
  const totalIncorrect = Number(raw?.total_incorrect ?? 0)
  const totalUnattempted = Number(raw?.total_unattempted ?? 0)
  const overallAccuracy = Number(raw?.overall_accuracy_percentage ?? 0)
  const averageMarks = Number(raw?.average_score ?? 0)
  const highestScore = Number(raw?.highest_score ?? 0)

  const perfMap = raw?.category_performance || {}
  const categoryStats = APTITUDE_CATEGORIES.map((category) => {
    const item = perfMap[category] || {}
    return {
      category,
      shortLabel: shortCategoryName(category),
      testsCount: Number(item.tests_count ?? 0),
      attemptedQuestions: Number(item.total_questions_attempted ?? 0),
      correct: Number(item.total_correct ?? 0),
      incorrect: Number(item.total_incorrect ?? 0),
      accuracy: Number(item.accuracy_percentage ?? 0),
      averageScore: Number(item.average_score ?? 0),
    }
  })

  const questionBreakdown = [
    { label: 'Correct', count: totalCorrect, color: '#14B8A6' },
    { label: 'Incorrect', count: totalIncorrect, color: '#F43F5E' },
    { label: 'Unattempted', count: totalUnattempted, color: '#64748B' },
  ]

  const weeklyActivity = (Array.isArray(raw?.weekly_activity)
    ? raw.weekly_activity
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
      period: label,
      tests: Number(wk.tests_count ?? 0),
      accuracy: Number(wk.accuracy_percentage ?? 0),
    }
  })

  const monthlyActivity = (Array.isArray(raw?.monthly_activity)
    ? raw.monthly_activity
    : []
  ).map((m) => {
    let label = m.month
    if (m.month && /^\d{4}-\d{2}$/.test(m.month)) {
      const parsed = new Date(`${m.month}-01T12:00:00`)
      if (!Number.isNaN(parsed.getTime())) {
        label = parsed.toLocaleDateString('en-US', { month: 'short' })
      }
    }
    return {
      period: label,
      tests: Number(m.tests_count ?? 0),
      accuracy: Number(m.accuracy_percentage ?? 0),
    }
  })

  const recentTests = (Array.isArray(raw?.recent_tests) ? raw.recent_tests : []).map(
    mapAptitudeFromApi,
  )

  const marksTrend = [...recentTests].reverse().map((t) => ({
    date: t.testDate,
    obtainedMarks: t.score,
    title: t.category,
  }))

  const rawImp = raw?.areas_requiring_improvement || {}
  const lowCats = Array.isArray(rawImp.low_accuracy_categories)
    ? rawImp.low_accuracy_categories.map((entry) => {
        const perf = perfMap[entry.category] || {}
        return {
          category: entry.category,
          accuracy: Number(entry.accuracy_percentage ?? 0),
          testsCount: Number(entry.tests_count ?? perf.tests_count ?? 0),
          attemptedQuestions: Number(perf.total_questions_attempted ?? 0),
          correct: Number(perf.total_correct ?? 0),
          incorrect: Number(perf.total_incorrect ?? 0),
        }
      })
    : []

  const improvementInsights = {
    hasEnoughData: totalTests >= 2,
    weakCategories: lowCats,
    message:
      totalTests < 2
        ? 'Log at least 2 aptitude tests to unlock category diagnostics.'
        : lowCats.length === 0
          ? `All evaluated categories are performing above 70% accuracy (weakest: ${rawImp.weakest_category || 'N/A'} at ${rawImp.weakest_accuracy_percentage ?? 0}%).`
          : `Categories below 70% accuracy require focused practice (weakest: ${rawImp.weakest_category}).`,
  }

  return {
    overview: {
      totalTests,
      totalQuestionsAttempted,
      totalCorrect,
      totalIncorrect,
      totalUnattempted,
      overallAccuracy,
      averageMarks,
      highestScore,
      highestScoreTotal: 0,
      highestScoreTitle:
        totalTests > 0 ? 'Peak test score' : 'No tests logged yet',
      sampleCount: 0,
    },
    categoryStats,
    questionBreakdown,
    weeklyActivity,
    monthlyActivity,
    marksTrend,
    recentTests,
    improvementInsights,
  }
}

export async function listAptitudeTests(params = {}) {
  const queryParams = {
    page: params.page || 1,
    per_page: params.per_page || 6,
    sort_by: params.sort_by || 'test_date',
    sort_order: params.sort_order || 'desc',
  }
  if (params.category && params.category !== 'ALL') {
    queryParams.category = params.category
  }
  if (params.start_date) queryParams.start_date = params.start_date
  if (params.end_date) queryParams.end_date = params.end_date
  if (params.search?.trim()) queryParams.search = params.search.trim()

  const response = await apiClient.get('/api/aptitude', { params: queryParams })
  const data = unwrapEnvelope(response.data)
  const items = Array.isArray(data?.items)
    ? data.items.map(mapAptitudeFromApi)
    : Array.isArray(data)
      ? data.map(mapAptitudeFromApi)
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

export async function getAptitudeAnalytics() {
  const response = await apiClient.get('/api/aptitude/analytics')
  const raw = unwrapEnvelope(response.data)
  return mapAptitudeAnalyticsFromApi(raw)
}

export async function createAptitudeTest(form) {
  const payload = mapAptitudeFormToPayload(form)
  const response = await apiClient.post('/api/aptitude', payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Aptitude test logged successfully.',
    test: mapAptitudeFromApi(raw),
  }
}

export async function updateAptitudeTest(testId, form) {
  const payload = mapAptitudeFormToPayload(form)
  const response = await apiClient.put(`/api/aptitude/${testId}`, payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Aptitude test updated.',
    test: mapAptitudeFromApi(raw),
  }
}

export async function deleteAptitudeTest(testId) {
  const response = await apiClient.delete(`/api/aptitude/${testId}`)
  return {
    message: response.data?.message || 'Aptitude test deleted.',
  }
}
