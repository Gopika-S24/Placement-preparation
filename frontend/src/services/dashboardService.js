import { apiClient, unwrapEnvelope } from './api'

export async function getDashboardLiveBundle() {
  const [dashRes, overviewRes, improvementsRes, projectsRes] = await Promise.all(
    [
      apiClient.get('/api/dashboard'),
      apiClient.get('/api/analytics/overview'),
      apiClient.get('/api/analytics/improvements'),
      apiClient.get('/api/projects', { params: { page: 1, per_page: 3 } }),
    ],
  )

  const dashboard = unwrapEnvelope(dashRes.data) || {}
  const overview = unwrapEnvelope(overviewRes.data) || {}
  const improvements = unwrapEnvelope(improvementsRes.data) || {}
  const projectsRaw = unwrapEnvelope(projectsRes.data)
  const featuredProjects = Array.isArray(projectsRaw?.items)
    ? projectsRaw.items
    : Array.isArray(projectsRaw)
      ? projectsRaw
      : []

  return {
    dashboard,
    overview,
    improvements,
    featuredProjects,
  }
}

export async function getDashboardData() {
  const response = await apiClient.get('/api/dashboard')
  return unwrapEnvelope(response.data)
}
