import { apiClient, unwrapEnvelope } from './api'
import { INTERVIEW_TYPES } from '../data/interviewPreviewData'

export function getTodayYmd() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function mapInterviewFromApi(row) {
  return {
    id: row.interview_id,
    interview_id: row.interview_id,
    companyName: row.company_name || '',
    company_name: row.company_name || '',
    interviewDate: row.interview_date || '',
    interview_date: row.interview_date || '',
    type: row.interview_type || 'Technical',
    interview_type: row.interview_type || 'Technical',
    technicalScore: Number(row.technical_score ?? 0),
    problemSolvingScore: Number(row.problem_solving_score ?? 0),
    communicationScore: Number(row.communication_score ?? 0),
    hrScore: Number(row.hr_score ?? 0),
    overallScore: Number(row.overall_score ?? 0),
    feedback: row.feedback || '',
    improvementNotes: row.improvement_notes || '',
    createdAt: row.created_at || '',
    updatedAt: row.updated_at || '',
  }
}

export function mapInterviewFormToPayload(form) {
  return {
    company_name: (form.companyName || '').trim(),
    interview_date: form.interviewDate,
    interview_type: form.type,
    technical_score: Number.parseFloat(form.technicalScore),
    problem_solving_score: Number.parseFloat(form.problemSolvingScore),
    communication_score: Number.parseFloat(form.communicationScore),
    hr_score: Number.parseFloat(form.hrScore),
    feedback: (form.feedback || '').trim() || null,
    improvement_notes: (form.improvementNotes || '').trim() || null,
  }
}

function validateScoreField(rawValue, label) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return `${label} is required.`
  }
  const num = Number(rawValue)
  if (!Number.isFinite(num) || num < 0 || num > 10) {
    return `${label} must be between 0 and 10.`
  }
  return ''
}

export function validateInterviewFormInput(form) {
  const errors = {}
  const company = (form.companyName || '').trim()
  if (!company || company.length < 2) {
    errors.companyName = 'Company name is required (at least 2 characters).'
  } else if (company.length > 150) {
    errors.companyName = 'Company name must be 150 characters or less.'
  }

  if (!form.type || !INTERVIEW_TYPES.includes(form.type)) {
    errors.type = 'Select a valid interview type.'
  }

  if (!form.interviewDate) {
    errors.interviewDate = 'Interview date is required.'
  }

  const techErr = validateScoreField(form.technicalScore, 'Technical score')
  if (techErr) errors.technicalScore = techErr

  const psErr = validateScoreField(
    form.problemSolvingScore,
    'Problem-solving score',
  )
  if (psErr) errors.problemSolvingScore = psErr

  const commErr = validateScoreField(
    form.communicationScore,
    'Communication score',
  )
  if (commErr) errors.communicationScore = commErr

  const hrErr = validateScoreField(form.hrScore, 'HR score')
  if (hrErr) errors.hrScore = hrErr

  return errors
}

export function mapInterviewAnalyticsFromApi(raw) {
  const avg = raw?.average_scores || {}
  const total = Number(raw?.total_interviews ?? 0)
  const highestScore =
    total > 0 && raw?.highest_overall_score != null
      ? Number(raw.highest_overall_score)
      : null

  const byType = Array.isArray(raw?.by_type) ? raw.by_type : []
  const byCompany = Array.isArray(raw?.by_company) ? raw.by_company : []
  const recentTrendRaw = Array.isArray(raw?.recent_trend)
    ? raw.recent_trend
    : []
  const recentRaw = Array.isArray(raw?.recent_interviews)
    ? raw.recent_interviews
    : []
  const areas = raw?.areas_requiring_improvement || {}

  const dimensionBreakdown = [
    {
      dimension: 'Technical',
      score: Number(avg.technical_score ?? 0),
    },
    {
      dimension: 'Problem Solving',
      score: Number(avg.problem_solving_score ?? 0),
    },
    {
      dimension: 'Communication',
      score: Number(avg.communication_score ?? 0),
    },
    {
      dimension: 'HR / Culture',
      score: Number(avg.hr_score ?? 0),
    },
  ]

  const scoreTrend = recentTrendRaw.map((entry, idx) => ({
    label: entry.interview_date || `#${idx + 1}`,
    date: entry.interview_date || '',
    overallScore: Number(entry.overall_score ?? 0),
  }))

  const typeDistribution = byType.map((entry) => ({
    type: entry.interview_type,
    count: Number(entry.count ?? 0),
    averageScore: Number(entry.average_overall_score ?? 0),
  }))

  const companyDistribution = byCompany.slice(0, 8).map((entry) => ({
    company: entry.company_name,
    count: Number(entry.count ?? 0),
    averageScore: Number(entry.average_overall_score ?? 0),
  }))

  return {
    overview: {
      total,
      averageTechnical: total > 0 ? Number(avg.technical_score ?? 0) : null,
      averageProblemSolving:
        total > 0 ? Number(avg.problem_solving_score ?? 0) : null,
      averageCommunication:
        total > 0 ? Number(avg.communication_score ?? 0) : null,
      averageHr: total > 0 ? Number(avg.hr_score ?? 0) : null,
      averageOverall: total > 0 ? Number(avg.overall_score ?? 0) : null,
      highestScore,
    },
    dimensionBreakdown,
    scoreTrend,
    typeDistribution,
    companyDistribution,
    recentInterviews: recentRaw.map(mapInterviewFromApi),
    areasRequiringImprovement: {
      lowestDimension: areas.lowest_scoring_dimension || null,
      lowDimensions: Array.isArray(areas.low_scoring_dimensions)
        ? areas.low_scoring_dimensions
        : [],
      notesHighlights: Array.isArray(areas.improvement_notes_highlights)
        ? areas.improvement_notes_highlights
        : [],
    },
  }
}

export async function listInterviews(params = {}) {
  const queryParams = {
    page: params.page || 1,
    per_page: params.per_page || 6,
    sort_by: params.sort_by || 'interview_date',
    sort_order: params.sort_order || 'desc',
  }
  if (params.company_name?.trim()) {
    queryParams.company_name = params.company_name.trim()
  }
  if (params.interview_type && params.interview_type !== 'ALL') {
    queryParams.interview_type = params.interview_type
  }
  if (params.start_date) queryParams.start_date = params.start_date
  if (params.end_date) queryParams.end_date = params.end_date

  const response = await apiClient.get('/api/interviews', {
    params: queryParams,
  })
  const data = unwrapEnvelope(response.data)
  const items = Array.isArray(data?.items)
    ? data.items.map(mapInterviewFromApi)
    : Array.isArray(data)
      ? data.map(mapInterviewFromApi)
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

export async function getInterviewAnalytics() {
  const response = await apiClient.get('/api/interviews/analytics')
  const raw = unwrapEnvelope(response.data)
  return mapInterviewAnalyticsFromApi(raw)
}

export async function createInterview(form) {
  const payload = mapInterviewFormToPayload(form)
  const response = await apiClient.post('/api/interviews', payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Mock interview saved.',
    interview: mapInterviewFromApi(raw),
  }
}

export async function updateInterview(interviewId, form) {
  const payload = mapInterviewFormToPayload(form)
  const response = await apiClient.put(`/api/interviews/${interviewId}`, payload)
  const raw = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Mock interview updated.',
    interview: mapInterviewFromApi(raw),
  }
}

export async function deleteInterview(interviewId) {
  const response = await apiClient.delete(`/api/interviews/${interviewId}`)
  return {
    message: response.data?.message || 'Mock interview deleted.',
  }
}
