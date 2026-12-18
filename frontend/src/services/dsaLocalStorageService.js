import {
  createInitialSampleProblems,
  DSA_DIFFICULTIES,
  DSA_PLATFORMS,
  DSA_STATUSES,
  DSA_TOPICS,
} from '../data/dsaSeedData'

const DSA_STORAGE_KEY = 'cadence_dsa_problems_v1'

function generateLocalId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `dsa-${crypto.randomUUID()}`
  }
  return `dsa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function normalizeUrlForComparison(url) {
  return (url || '').trim().toLowerCase().replace(/\/+$/, '')
}

function normalizeTitleForComparison(title) {
  return (title || '').trim().toLowerCase().replace(/\s+/g, ' ')
}

function saveProblems(problems) {
  try {
    window.localStorage.setItem(DSA_STORAGE_KEY, JSON.stringify(problems))
  } catch {
    // Storage may be unavailable or full in restricted environments
  }
  return problems
}

export function loadDsaProblems() {
  try {
    const raw = window.localStorage.getItem(DSA_STORAGE_KEY)
    if (raw === null) {
      const seed = createInitialSampleProblems()
      saveProblems(seed)
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      const seed = createInitialSampleProblems()
      saveProblems(seed)
      return seed
    }
    return parsed
  } catch {
    const seed = createInitialSampleProblems()
    saveProblems(seed)
    return seed
  }
}

export function resetDsaSampleProblems() {
  const seed = createInitialSampleProblems()
  return saveProblems(seed)
}

export function findDuplicateDsaProblem(problems, candidate, excludeId = null) {
  const candidateTitle = normalizeTitleForComparison(candidate.title)
  const candidatePlatform = (candidate.platform || '').trim().toLowerCase()
  const candidateUrl = normalizeUrlForComparison(candidate.url)

  return (
    problems.find((item) => {
      if (excludeId && item.id === excludeId) return false
      const sameTitleAndPlatform =
        candidateTitle &&
        normalizeTitleForComparison(item.title) === candidateTitle &&
        (item.platform || '').trim().toLowerCase() === candidatePlatform

      const sameUrl =
        candidateUrl &&
        normalizeUrlForComparison(item.url) === candidateUrl

      return sameTitleAndPlatform || sameUrl
    }) || null
  )
}

export function createDsaProblem(currentProblems, input) {
  const nowIso = new Date().toISOString()
  const newRecord = {
    id: generateLocalId(),
    title: input.title.trim(),
    platform: input.platform,
    difficulty: input.difficulty,
    topic: input.topic,
    url: input.url.trim(),
    status: input.status,
    solvingDate: input.solvingDate ? input.solvingDate.trim() : '',
    notes: input.notes.trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
    isSample: false,
  }
  const next = [newRecord, ...currentProblems]
  saveProblems(next)
  return { record: newRecord, problems: next }
}

export function updateDsaProblem(currentProblems, id, input) {
  const nowIso = new Date().toISOString()
  let updatedRecord = null
  const next = currentProblems.map((item) => {
    if (item.id !== id) return item
    updatedRecord = {
      ...item,
      title: input.title.trim(),
      platform: input.platform,
      difficulty: input.difficulty,
      topic: input.topic,
      url: input.url.trim(),
      status: input.status,
      solvingDate: input.solvingDate ? input.solvingDate.trim() : '',
      notes: input.notes.trim(),
      updatedAt: nowIso,
    }
    return updatedRecord
  })
  saveProblems(next)
  return { record: updatedRecord, problems: next }
}

export function deleteDsaProblem(currentProblems, id) {
  const next = currentProblems.filter((item) => item.id !== id)
  saveProblems(next)
  return next
}

export function validateDsaProblemInput(input, existingProblems = [], editingId = null) {
  const errors = {}
  const title = (input.title || '').trim()
  const url = (input.url || '').trim()
  const solvingDate = (input.solvingDate || '').trim()
  const todayStr = new Date().toISOString().slice(0, 10)

  if (!title) {
    errors.title = 'Problem title is required.'
  } else if (title.length < 2) {
    errors.title = 'Problem title must be at least 2 characters.'
  }

  if (!DSA_PLATFORMS.includes(input.platform)) {
    errors.platform = 'Select a valid platform.'
  }

  if (!DSA_DIFFICULTIES.includes(input.difficulty)) {
    errors.difficulty = 'Select a valid difficulty.'
  }

  if (!DSA_TOPICS.includes(input.topic)) {
    errors.topic = 'Select a valid topic.'
  }

  if (!DSA_STATUSES.includes(input.status)) {
    errors.status = 'Select a valid solving status.'
  }

  if (!url) {
    errors.url = 'Problem URL is required.'
  } else {
    try {
      const parsed = new URL(url)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.url = 'Problem URL must start with http:// or https://.'
      }
    } catch {
      errors.url = 'Enter a valid problem URL (e.g. https://leetcode.com/problems/...).'
    }
  }

  if (input.status === 'Solved' && !solvingDate) {
    errors.solvingDate = 'Solving date is required when status is Solved.'
  } else if (solvingDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(solvingDate)) {
      errors.solvingDate = 'Enter a valid date in YYYY-MM-DD format.'
    } else if (solvingDate > todayStr) {
      errors.solvingDate = 'Solving date cannot be in the future.'
    }
  }

  if (!errors.title && !errors.url) {
    const dup = findDuplicateDsaProblem(existingProblems, input, editingId)
    if (dup) {
      errors.duplicate = `A matching problem ("${dup.title}" on ${dup.platform}) is already in your tracker.`
    }
  }

  return errors
}

function getMondayStart(dateObj) {
  const d = new Date(dateObj)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

function toLocalYmd(dateObj) {
  const y = dateObj.getFullYear()
  const m = String(dateObj.getMonth() + 1).padStart(2, '0')
  const d = String(dateObj.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function calculateStreak(solvedDateSet) {
  if (solvedDateSet.size === 0) return 0

  const cursor = new Date()
  cursor.setHours(12, 0, 0, 0)

  const todayYmd = toLocalYmd(cursor)
  if (!solvedDateSet.has(todayYmd)) {
    cursor.setDate(cursor.getDate() - 1)
    if (!solvedDateSet.has(toLocalYmd(cursor))) {
      return 0
    }
  }

  let streak = 0
  while (solvedDateSet.has(toLocalYmd(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function computeDsaAnalytics(problems) {
  const total = problems.length
  const solvedProblems = problems.filter((p) => p.status === 'Solved')
  const solvedCount = solvedProblems.length
  const inProgressCount = problems.filter((p) => p.status === 'In Progress').length
  const notStartedCount = problems.filter((p) => p.status === 'Not Started').length

  const difficultyCounts = {
    Easy: { difficulty: 'Easy', total: 0, solved: 0 },
    Medium: { difficulty: 'Medium', total: 0, solved: 0 },
    Hard: { difficulty: 'Hard', total: 0, solved: 0 },
  }

  const platformMap = new Map(
    DSA_PLATFORMS.map((platform) => [platform, { platform, total: 0, solved: 0 }]),
  )

  const topicMap = new Map(
    DSA_TOPICS.map((topic) => [topic, { topic, total: 0, solved: 0, progress: 0 }]),
  )

  const solvedDateSet = new Set()
  const now = new Date()
  now.setHours(23, 59, 59, 999)
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
  sevenDaysAgo.setHours(0, 0, 0, 0)
  const sevenDaysAgoYmd = toLocalYmd(sevenDaysAgo)
  const todayYmd = toLocalYmd(now)

  let solvedThisWeek = 0

  for (const p of problems) {
    if (difficultyCounts[p.difficulty]) {
      difficultyCounts[p.difficulty].total += 1
      if (p.status === 'Solved') {
        difficultyCounts[p.difficulty].solved += 1
      }
    }

    if (!platformMap.has(p.platform)) {
      platformMap.set(p.platform, { platform: p.platform, total: 0, solved: 0 })
    }
    const platEntry = platformMap.get(p.platform)
    platEntry.total += 1
    if (p.status === 'Solved') platEntry.solved += 1

    if (!topicMap.has(p.topic)) {
      topicMap.set(p.topic, { topic: p.topic, total: 0, solved: 0, progress: 0 })
    }
    const topicEntry = topicMap.get(p.topic)
    topicEntry.total += 1
    if (p.status === 'Solved') topicEntry.solved += 1

    if (p.status === 'Solved' && p.solvingDate) {
      solvedDateSet.add(p.solvingDate)
      if (p.solvingDate >= sevenDaysAgoYmd && p.solvingDate <= todayYmd) {
        solvedThisWeek += 1
      }
    }
  }

  const topicDistribution = Array.from(topicMap.values())
    .filter((entry) => entry.total > 0)
    .map((entry) => ({
      ...entry,
      progress: entry.total > 0 ? Math.round((entry.solved / entry.total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total || a.topic.localeCompare(b.topic))

  // Weekly solving activity (last 8 weeks)
  const currentMonday = getMondayStart(new Date())
  const weeklyBuckets = []
  for (let i = 7; i >= 0; i -= 1) {
    const start = new Date(currentMonday)
    start.setDate(start.getDate() - i * 7)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    const startYmd = toLocalYmd(start)
    const endYmd = toLocalYmd(end)
    const label = start.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
    const solved = solvedProblems.filter(
      (p) => p.solvingDate && p.solvingDate >= startYmd && p.solvingDate <= endYmd,
    ).length

    weeklyBuckets.push({
      week: i === 0 ? 'This Wk' : label,
      solved,
    })
  }

  // Monthly solving activity (last 6 months)
  const monthlyBuckets = []
  const baseMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(baseMonth.getFullYear(), baseMonth.getMonth() - i, 1)
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    const solved = solvedProblems.filter(
      (p) => p.solvingDate && p.solvingDate.startsWith(ym),
    ).length

    monthlyBuckets.push({
      month: label,
      solved,
    })
  }

  const recentlySolved = [...solvedProblems]
    .sort((a, b) => {
      const dateCmp = (b.solvingDate || '').localeCompare(a.solvingDate || '')
      if (dateCmp !== 0) return dateCmp
      return (b.updatedAt || '').localeCompare(a.updatedAt || '')
    })
    .slice(0, 6)

  const sampleCount = problems.filter((p) => p.isSample).length

  return {
    overview: {
      total,
      solved: solvedCount,
      inProgress: inProgressCount,
      notStarted: notStartedCount,
      easyTotal: difficultyCounts.Easy.total,
      easySolved: difficultyCounts.Easy.solved,
      mediumTotal: difficultyCounts.Medium.total,
      mediumSolved: difficultyCounts.Medium.solved,
      hardTotal: difficultyCounts.Hard.total,
      hardSolved: difficultyCounts.Hard.solved,
      currentStreak: calculateStreak(solvedDateSet),
      solvedThisWeek,
      sampleCount,
    },
    difficultyDistribution: Object.values(difficultyCounts),
    platformDistribution: Array.from(platformMap.values()),
    topicDistribution,
    weeklyActivity: weeklyBuckets,
    monthlyActivity: monthlyBuckets,
    recentlySolved,
  }
}
