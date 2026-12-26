import { apiClient, unwrapEnvelope } from './api'

/**
 * POST /api/study-plans/generate
 * Generates a personalized weekly or monthly study plan via Gemini AI and stores it in MySQL.
 */
export async function generateStudyPlan(durationType = 'weekly') {
  const response = await apiClient.post(
    '/api/study-plans/generate',
    { duration_type: durationType },
    { timeout: 75000 },
  )
  const data = unwrapEnvelope(response.data)
  return data?.plan || null
}

/**
 * GET /api/study-plans
 * Lists previously generated study plans for the authenticated student.
 */
export async function listStudyPlans(durationType = null) {
  const params = {}
  if (durationType === 'weekly' || durationType === 'monthly') {
    params.duration_type = durationType
  }
  const response = await apiClient.get('/api/study-plans', { params })
  const data = unwrapEnvelope(response.data)
  return Array.isArray(data?.items) ? data.items : []
}

/**
 * GET /api/study-plans/:planId
 * Loads full details of a saved study plan owned by the authenticated student.
 */
export async function getStudyPlanById(planId) {
  const response = await apiClient.get(`/api/study-plans/${planId}`)
  const data = unwrapEnvelope(response.data)
  return data?.plan || null
}

/**
 * PATCH /api/study-plans/:planId/activities
 * Updates completion state of a single activity and persists progress in MySQL.
 */
export async function toggleStudyPlanActivity(planId, activityId, completed) {
  const response = await apiClient.patch(`/api/study-plans/${planId}/activities`, {
    activity_id: activityId,
    completed: Boolean(completed),
  })
  const data = unwrapEnvelope(response.data)
  return data?.plan || null
}

/**
 * DELETE /api/study-plans/:planId
 * Deletes a previously generated study plan owned by the authenticated student.
 */
export async function deleteStudyPlan(planId) {
  const response = await apiClient.delete(`/api/study-plans/${planId}`)
  return unwrapEnvelope(response.data)
}
