import axios from 'axios'

const TOKEN_STORAGE_KEY = 'cadence_access_token'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

/**
 * Isolated integration notes for contract fields that are referenced in
 * `Instructions,API cantracts.md` but await finalized schema definitions in `API_CONTRACT.md`.
 */
export const AUTH_CONTRACT_NOTES = {
  endpoints: {
    register: 'POST /api/auth/register',
    login: 'POST /api/auth/login',
    me: 'GET /api/auth/me',
    logout: 'POST /api/auth/logout',
  },
  pendingContractFields: [
    'Exact JWT field name in /api/auth/login response (e.g., data.access_token)',
    'Exact boolean field name for first-login profile completion in /api/auth/login or /api/auth/me (e.g., data.user.is_profile_completed)',
  ],
}

let unauthorizedHandler = null

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null
    }
  }
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Storage may be unavailable in restricted browser contexts
  }
}

export function clearStoredToken() {
  setStoredToken(null)
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => {
    if (typeof response.data !== 'object' || response.data === null) {
      const err = new Error(
        `Unexpected non-JSON response from ${response.config?.url || 'API'}. Verify VITE_API_BASE_URL (${API_BASE_URL}) points to the Flask backend.`,
      )
      err.isContractMismatch = true
      return Promise.reject(err)
    }
    return response
  },
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthAttempt =
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/register')

    if (status === 401 && !isAuthAttempt && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler(error)
    }
    return Promise.reject(error)
  },
)

/**
 * Isolated response envelope adapter.
 * Expected standard envelope from Instructions,API cantracts.md:
 *   Success: { success: true, message: string, data: object }
 *   Error:   { success: false, message: string, errors?: object }
 */
export function unwrapEnvelope(responseData) {
  if (!responseData || typeof responseData !== 'object') {
    const err = new Error('Server returned an empty or invalid JSON payload.')
    err.isContractMismatch = true
    throw err
  }

  if (responseData.success === false) {
    const err = new Error(responseData.message || 'Request failed.')
    err.fieldErrors = normalizeFieldErrors(responseData.errors)
    throw err
  }

  return responseData.data !== undefined ? responseData.data : responseData
}

/**
 * Isolated JWT extraction adapter.
 * Candidate snake_case keys are isolated here so they can be pinned to a single
 * field once API_CONTRACT.md is finalized.
 */
function extractAuthToken(responseData) {
  const payload = unwrapEnvelope(responseData)
  const candidates = [
    payload?.access_token,
    payload?.token,
    payload?.jwt,
    responseData?.access_token,
    responseData?.token,
  ]

  const token = candidates.find(
    (value) => typeof value === 'string' && value.trim().length > 0,
  )

  if (!token) {
    const err = new Error(
      'Authentication response did not include a valid JWT token. Confirm the finalized login response field in API_CONTRACT.md.',
    )
    err.isContractMismatch = true
    throw err
  }

  return token.trim()
}

/**
 * Isolated user & profile-completion adapter.
 * Checks explicit boolean flags only; returns `null` when the backend
 * has not yet exposed profile completion status in the contract.
 */
function extractUserAndProfileStatus(responseData) {
  const payload = unwrapEnvelope(responseData)
  const userObj =
    payload?.user ||
    payload?.student ||
    payload?.profile ||
    (payload && typeof payload === 'object' ? payload : null)

  const flagSources = [payload, userObj, responseData]
  const flagKeys = [
    'is_profile_completed',
    'profile_completed',
    'profile_setup_completed',
    'is_profile_setup',
    'has_completed_profile',
  ]

  let profileCompleted = null
  for (const source of flagSources) {
    if (!source || typeof source !== 'object') continue
    for (const key of flagKeys) {
      if (typeof source[key] === 'boolean') {
        profileCompleted = source[key]
        break
      }
    }
    if (profileCompleted !== null) break
  }

  return {
    user: userObj,
    profileCompleted,
  }
}

export function normalizeFieldErrors(rawErrors) {
  if (!rawErrors || typeof rawErrors !== 'object' || Array.isArray(rawErrors)) {
    return {}
  }

  const normalized = {}
  for (const [key, value] of Object.entries(rawErrors)) {
    if (typeof value === 'string' && value.trim()) {
      normalized[key] = value
    } else if (Array.isArray(value) && typeof value[0] === 'string') {
      normalized[key] = value[0]
    }
  }
  return normalized
}

export function normalizeApiError(error, context = 'general') {
  if (error?.isContractMismatch) {
    return {
      message: error.message,
      fieldErrors: {},
      status: null,
      isNetworkError: false,
      isContractMismatch: true,
    }
  }

  if (!error?.response) {
    return {
      message: `Unable to reach the backend server at ${API_BASE_URL}. Ensure the Flask API server is running and VITE_API_BASE_URL is configured.`,
      fieldErrors: {},
      status: null,
      isNetworkError: true,
      isContractMismatch: false,
    }
  }

  const { status, data } = error.response
  const fieldErrors = normalizeFieldErrors(data?.errors)

  let fallbackMessage = 'An unexpected server error occurred. Please try again.'
  if (status === 401) {
    fallbackMessage =
      context === 'login'
        ? 'Invalid username or password.'
        : 'Your session is invalid or has expired. Please sign in again.'
  } else if (status === 409) {
    fallbackMessage = 'That username is already registered.'
  } else if (status === 400 || status === 422) {
    fallbackMessage = 'Please check the highlighted fields and try again.'
  }

  return {
    message:
      typeof data?.message === 'string' && data.message.trim()
        ? data.message
        : fallbackMessage,
    fieldErrors,
    status,
    isNetworkError: false,
    isContractMismatch: false,
  }
}

/**
 * POST /api/auth/register
 * Strictly sends only `username` and `password` per Instructions,API cantracts.md.
 */
export async function registerUser({ username, password }) {
  const response = await apiClient.post('/api/auth/register', {
    username,
    password,
  })
  const data = unwrapEnvelope(response.data)
  return {
    message:
      response.data?.message ||
      'Account created successfully. Please sign in to continue.',
    data,
  }
}

/**
 * POST /api/auth/login
 * Sends `username` and `password`, then extracts JWT and any user/profile status.
 */
export async function loginUser({ username, password }) {
  const response = await apiClient.post('/api/auth/login', {
    username,
    password,
  })
  const token = extractAuthToken(response.data)
  const { user, profileCompleted } = extractUserAndProfileStatus(response.data)
  return {
    token,
    user,
    profileCompleted,
    message: response.data?.message || 'Signed in successfully.',
  }
}

/**
 * GET /api/auth/me
 * Retrieves the authenticated student identity from the JWT.
 */
export async function fetchCurrentUser() {
  const response = await apiClient.get('/api/auth/me')
  return extractUserAndProfileStatus(response.data)
}

/**
 * POST /api/auth/logout
 * Invalidates or closes the current authenticated session on the backend.
 */
export async function logoutUser() {
  const response = await apiClient.post('/api/auth/logout')
  return unwrapEnvelope(response.data)
}
