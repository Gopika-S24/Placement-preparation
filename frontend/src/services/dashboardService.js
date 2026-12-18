import { apiClient, normalizeApiError, unwrapEnvelope } from './api'

/**
 * Isolated API contract notes for Dashboard & Readiness.
 * Exact JSON response field names await finalization in API_CONTRACT.md.
 */
export const DASHBOARD_CONTRACT_NOTES = {
  endpoints: {
    dashboard: 'GET /api/dashboard',
    readiness: 'GET /api/analytics/readiness',
  },
  pendingBackendConfirmation: [
    'Exact snake_case response keys for GET /api/dashboard summary counters, recent activity, and goals',
    'Exact snake_case response keys and score breakdown schema for GET /api/analytics/readiness',
  ],
}

/**
 * Isolated mapper for GET /api/dashboard.
 * Only binds explicitly recognized contract data when present; never invents
 * missing values or simulates a successful response when the backend is offline.
 */
export function mapDashboardResponse(responseData) {
  const payload = unwrapEnvelope(responseData)
  return {
    raw: payload,
    isContractFinalized: false,
  }
}

/**
 * Fetches live dashboard telemetry from GET /api/dashboard using the JWT
 * attached by apiClient. Returns { connected: true, data } on real backend
 * response or throws a real Axios/contract error when unavailable.
 */
export async function fetchDashboardOverview() {
  const [dashboardRes, readinessRes] = await Promise.allSettled([
    apiClient.get('/api/dashboard'),
    apiClient.get('/api/analytics/readiness'),
  ])

  if (dashboardRes.status === 'rejected') {
    throw dashboardRes.reason
  }

  const mappedDashboard = mapDashboardResponse(dashboardRes.value.data)
  const readinessPayload =
    readinessRes.status === 'fulfilled'
      ? unwrapEnvelope(readinessRes.value.data)
      : null

  return {
    connected: true,
    dashboard: mappedDashboard.raw,
    readiness: readinessPayload,
  }
}

export function normalizeDashboardError(error) {
  return normalizeApiError(error)
}
