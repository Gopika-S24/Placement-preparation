import {
  APTITUDE_CATEGORIES,
  createInitialSampleAptitudeTests,
} from '../data/aptitudePreviewData'
import {
  generateLocalId,
  saveLocalRecords,
} from '../utils/localStorageHelpers'

export const APTITUDE_STORAGE_KEY = 'cadence_aptitude_tests_v1'

export function calculateTestAccuracy(correctQuestions, incorrectQuestions) {
  const correct = Number(correctQuestions) || 0
  const incorrect = Number(incorrectQuestions) || 0
  const attempted = correct + incorrect
  if (attempted <= 0) return 0
  return Math.round(((correct / attempted) * 100) * 10) / 10
}

function sanitizeStoredRecord(item) {
  if (!item || typeof item !== 'object') return null
  if (typeof item.id !== 'string' || typeof item.title !== 'string') return null

  const correct = Math.max(0, Number.parseInt(item.correctQuestions, 10) || 0)
  const incorrect = Math.max(0, Number.parseInt(item.incorrectQuestions, 10) || 0)
  const unattempted = Math.max(
    0,
    Number.parseInt(item.unattemptedQuestions, 10) || 0,
  )
  const totalQuestions = Math.max(
    correct + incorrect + unattempted,
    Number.parseInt(item.totalQuestions, 10) || 0,
  )
  const totalMarks = Math.max(1, Number(item.totalMarks) || 1)
  const obtainedMarks = Math.min(
    totalMarks,
    Math.max(0, Number(item.obtainedMarks) || 0),
  )
  const timeTaken = Math.max(1, Number(item.timeTaken) || 1)

  return {
    id: item.id,
    title: item.title,
    category: APTITUDE_CATEGORIES.includes(item.category)
      ? item.category
      : 'Mixed Aptitude',
    totalQuestions,
    correctQuestions: correct,
    incorrectQuestions: incorrect,
    unattemptedQuestions: unattempted,
    totalMarks,
    obtainedMarks,
    timeTaken,
    accuracy: calculateTestAccuracy(correct, incorrect),
    testDate: typeof item.testDate === 'string' ? item.testDate : '',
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

export function loadAptitudeTests() {
  try {
    const raw = window.localStorage.getItem(APTITUDE_STORAGE_KEY)
    if (raw === null) {
      const seed = createInitialSampleAptitudeTests()
      saveLocalRecords(APTITUDE_STORAGE_KEY, seed)
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      const seed = createInitialSampleAptitudeTests()
      saveLocalRecords(APTITUDE_STORAGE_KEY, seed)
      return seed
    }
    const sanitized = parsed.map(sanitizeStoredRecord).filter(Boolean)
    if (parsed.length > 0 && sanitized.length === 0) {
      const seed = createInitialSampleAptitudeTests()
      saveLocalRecords(APTITUDE_STORAGE_KEY, seed)
      return seed
    }
    return sanitized
  } catch {
    const seed = createInitialSampleAptitudeTests()
    saveLocalRecords(APTITUDE_STORAGE_KEY, seed)
    return seed
  }
}

export function resetSampleAptitudeTests() {
  const seed = createInitialSampleAptitudeTests()
  return saveLocalRecords(APTITUDE_STORAGE_KEY, seed)
}

function parseNonNegativeInt(raw) {
  const str = String(raw ?? '').trim()
  if (!/^\d+$/.test(str)) return null
  return Number.parseInt(str, 10)
}

function parseFiniteNumber(raw) {
  const str = String(raw ?? '').trim()
  if (!str) return null
  const num = Number(str)
  return Number.isFinite(num) ? num : null
}

function toLocalYmd(dateObj) {
  const y = dateObj.getFullYear()
  const m = String(dateObj.getMonth() + 1).padStart(2, '0')
  const d = String(dateObj.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function validateAptitudeTestInput(input) {
  const errors = {}
  const title = (input.title || '').trim()
  const todayYmd = toLocalYmd(new Date())

  if (!title) {
    errors.title = 'Test title is required.'
  } else if (title.length < 2 || title.length > 120) {
    errors.title = 'Test title must be between 2 and 120 characters.'
  }

  if (!APTITUDE_CATEGORIES.includes(input.category)) {
    errors.category = 'Select a valid aptitude category.'
  }

  const totalQ = parseNonNegativeInt(input.totalQuestions)
  const correctQ = parseNonNegativeInt(input.correctQuestions)
  const incorrectQ = parseNonNegativeInt(input.incorrectQuestions)
  const unattemptedQ = parseNonNegativeInt(input.unattemptedQuestions)

  if (totalQ === null || totalQ < 1) {
    errors.totalQuestions = 'Total questions must be a positive integer (at least 1).'
  }
  if (correctQ === null) {
    errors.correctQuestions = 'Correct questions must be a non-negative integer.'
  }
  if (incorrectQ === null) {
    errors.incorrectQuestions = 'Incorrect questions must be a non-negative integer.'
  }
  if (unattemptedQ === null) {
    errors.unattemptedQuestions =
      'Unattempted questions must be a non-negative integer.'
  }

  if (
    totalQ !== null &&
    correctQ !== null &&
    incorrectQ !== null &&
    unattemptedQ !== null &&
    correctQ + incorrectQ + unattemptedQ !== totalQ
  ) {
    errors.questionSum = `Correct (${correctQ}) + Incorrect (${incorrectQ}) + Unattempted (${unattemptedQ}) = ${correctQ + incorrectQ + unattemptedQ}, which must equal Total Questions (${totalQ}).`
  }

  const totalMarks = parseFiniteNumber(input.totalMarks)
  const obtainedMarks = parseFiniteNumber(input.obtainedMarks)

  if (totalMarks === null || totalMarks <= 0) {
    errors.totalMarks = 'Total marks must be greater than 0.'
  }

  if (obtainedMarks === null || obtainedMarks < 0) {
    errors.obtainedMarks = 'Obtained marks must be 0 or greater.'
  } else if (totalMarks !== null && totalMarks > 0 && obtainedMarks > totalMarks) {
    errors.obtainedMarks = `Obtained marks cannot exceed total marks (${totalMarks}).`
  }

  const timeTaken = parseFiniteNumber(input.timeTaken)
  if (timeTaken === null || timeTaken <= 0) {
    errors.timeTaken = 'Time taken must be a positive number of minutes.'
  }

  const testDate = (input.testDate || '').trim()
  if (!testDate) {
    errors.testDate = 'Test date is required.'
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(testDate)) {
    errors.testDate = 'Enter a valid date in YYYY-MM-DD format.'
  } else {
    const parsedDate = new Date(`${testDate}T00:00:00`)
    if (
      Number.isNaN(parsedDate.getTime()) ||
      toLocalYmd(parsedDate) !== testDate
    ) {
      errors.testDate = 'Enter a valid calendar date.'
    } else if (testDate > todayYmd) {
      errors.testDate = 'Test date cannot be in the future.'
    }
  }

  return errors
}

function buildRecordFromInput(input, existing = null) {
  const nowIso = new Date().toISOString()
  const totalQuestions = Number.parseInt(input.totalQuestions, 10)
  const correctQuestions = Number.parseInt(input.correctQuestions, 10)
  const incorrectQuestions = Number.parseInt(input.incorrectQuestions, 10)
  const unattemptedQuestions = Number.parseInt(input.unattemptedQuestions, 10)
  const totalMarks = Math.round(Number(input.totalMarks) * 100) / 100
  const obtainedMarks = Math.round(Number(input.obtainedMarks) * 100) / 100
  const timeTaken = Math.round(Number(input.timeTaken) * 10) / 10

  return {
    id: existing ? existing.id : generateLocalId('apt'),
    title: input.title.trim(),
    category: input.category,
    totalQuestions,
    correctQuestions,
    incorrectQuestions,
    unattemptedQuestions,
    totalMarks,
    obtainedMarks,
    timeTaken,
    accuracy: calculateTestAccuracy(correctQuestions, incorrectQuestions),
    testDate: input.testDate.trim(),
    notes: (input.notes || '').trim(),
    createdAt: existing ? existing.createdAt : nowIso,
    updatedAt: nowIso,
    isSample: false,
  }
}

export function createAptitudeTest(currentTests, input) {
  const newRecord = buildRecordFromInput(input)
  const next = [newRecord, ...currentTests]
  saveLocalRecords(APTITUDE_STORAGE_KEY, next)
  return { record: newRecord, tests: next }
}

export function updateAptitudeTest(currentTests, id, input) {
  let updatedRecord = null
  const next = currentTests.map((item) => {
    if (item.id !== id) return item
    updatedRecord = buildRecordFromInput(input, item)
    return updatedRecord
  })
  saveLocalRecords(APTITUDE_STORAGE_KEY, next)
  return { record: updatedRecord, tests: next }
}

export function deleteAptitudeTest(currentTests, id) {
  const next = currentTests.filter((item) => item.id !== id)
  saveLocalRecords(APTITUDE_STORAGE_KEY, next)
  return next
}

function getMondayStart(dateObj) {
  const d = new Date(dateObj)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

export function computeAptitudeAnalytics(tests) {
  const totalTests = tests.length
  let totalCorrect = 0
  let totalIncorrect = 0
  let totalUnattempted = 0
  let sumObtainedMarks = 0
  let highestScoreTest = null

  const categoryMap = new Map(
    APTITUDE_CATEGORIES.map((category) => [
      category,
      {
        category,
        shortLabel: category
          .replace('Quantitative Aptitude', 'Quant')
          .replace('Logical Reasoning', 'Logical')
          .replace('Verbal Ability', 'Verbal')
          .replace('Data Interpretation', 'DI')
          .replace('Mixed Aptitude', 'Mixed'),
        testsCount: 0,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
        attemptedQuestions: 0,
        accuracy: 0,
        sumObtainedMarks: 0,
        averageMarks: 0,
      },
    ]),
  )

  for (const t of tests) {
    totalCorrect += t.correctQuestions
    totalIncorrect += t.incorrectQuestions
    totalUnattempted += t.unattemptedQuestions
    sumObtainedMarks += t.obtainedMarks

    if (!highestScoreTest || t.obtainedMarks > highestScoreTest.obtainedMarks) {
      highestScoreTest = t
    }

    const catEntry = categoryMap.get(t.category) || categoryMap.get('Mixed Aptitude')
    catEntry.testsCount += 1
    catEntry.correct += t.correctQuestions
    catEntry.incorrect += t.incorrectQuestions
    catEntry.unattempted += t.unattemptedQuestions
    catEntry.attemptedQuestions += t.correctQuestions + t.incorrectQuestions
    catEntry.sumObtainedMarks += t.obtainedMarks
  }

  const totalQuestionsAttempted = totalCorrect + totalIncorrect
  const overallAccuracy = calculateTestAccuracy(totalCorrect, totalIncorrect)
  const averageMarks =
    totalTests > 0 ? Math.round((sumObtainedMarks / totalTests) * 100) / 100 : 0

  const categoryStats = Array.from(categoryMap.values()).map((entry) => ({
    ...entry,
    accuracy: calculateTestAccuracy(entry.correct, entry.incorrect),
    averageMarks:
      entry.testsCount > 0
        ? Math.round((entry.sumObtainedMarks / entry.testsCount) * 100) / 100
        : 0,
  }))

  const questionBreakdown = [
    { label: 'Correct', count: totalCorrect, color: '#14B8A6' },
    { label: 'Incorrect', count: totalIncorrect, color: '#F43F5E' },
    { label: 'Unattempted', count: totalUnattempted, color: '#64748B' },
  ]

  // Weekly activity (last 8 weeks)
  const now = new Date()
  const currentMonday = getMondayStart(now)
  const weeklyActivity = []
  for (let i = 7; i >= 0; i -= 1) {
    const start = new Date(currentMonday)
    start.setDate(start.getDate() - i * 7)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    const startYmd = toLocalYmd(start)
    const endYmd = toLocalYmd(end)
    const label =
      i === 0
        ? 'This Wk'
        : start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const testsCount = tests.filter(
      (t) => t.testDate && t.testDate >= startYmd && t.testDate <= endYmd,
    ).length
    weeklyActivity.push({ period: label, tests: testsCount })
  }

  // Monthly activity (last 6 months)
  const monthlyActivity = []
  const baseMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(baseMonth.getFullYear(), baseMonth.getMonth() - i, 1)
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    const testsCount = tests.filter(
      (t) => t.testDate && t.testDate.startsWith(ym),
    ).length
    monthlyActivity.push({ period: label, tests: testsCount })
  }

  // Marks trend chronologically
  const marksTrend = [...tests]
    .filter((t) => Boolean(t.testDate))
    .sort((a, b) => a.testDate.localeCompare(b.testDate))
    .map((t) => ({
      date: t.testDate.slice(5),
      fullDate: t.testDate,
      title: t.title,
      obtainedMarks: t.obtainedMarks,
      totalMarks: t.totalMarks,
      accuracy: t.accuracy,
    }))

  // Recent tests
  const recentTests = [...tests]
    .sort((a, b) => {
      const dateCmp = (b.testDate || '').localeCompare(a.testDate || '')
      if (dateCmp !== 0) return dateCmp
      return (b.updatedAt || '').localeCompare(a.updatedAt || '')
    })
    .slice(0, 5)

  // Areas for improvement: only evaluate categories with >= 2 tests and >= 20 attempted questions
  const eligibleCategories = categoryStats.filter(
    (c) => c.testsCount >= 2 && c.attemptedQuestions >= 20,
  )

  let improvementInsights
  if (eligibleCategories.length === 0) {
    improvementInsights = {
      hasEnoughData: false,
      message:
        'Insufficient test volume for category diagnostics yet. Complete at least 2 tests and 20 attempted questions in a category before flagging weak areas.',
      weakCategories: [],
      eligibleCount: 0,
    }
  } else {
    const weakCategories = eligibleCategories
      .filter((c) => c.accuracy < 75 || c.accuracy < overallAccuracy - 6)
      .sort((a, b) => a.accuracy - b.accuracy)

    improvementInsights = {
      hasEnoughData: true,
      message:
        weakCategories.length > 0
          ? 'Categories below 75% accuracy (or trailing your overall accuracy) with sufficient test history:'
          : 'All categories with sufficient test volume are currently tracking at or above 75% accuracy.',
      weakCategories,
      eligibleCount: eligibleCategories.length,
    }
  }

  const sampleCount = tests.filter((t) => t.isSample).length

  return {
    overview: {
      totalTests,
      totalQuestionsAttempted,
      totalCorrect,
      totalIncorrect,
      totalUnattempted,
      overallAccuracy,
      averageMarks,
      highestScore: highestScoreTest ? highestScoreTest.obtainedMarks : 0,
      highestScoreTotal: highestScoreTest ? highestScoreTest.totalMarks : 0,
      highestScoreTitle: highestScoreTest ? highestScoreTest.title : '',
      sampleCount,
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
