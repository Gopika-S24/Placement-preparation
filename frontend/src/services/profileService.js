import {
  apiClient,
  normalizeApiError,
  unwrapEnvelope,
} from './api'

/**
 * Isolated API contract notes for Profile Setup & Resume Upload.
 * Exact snake_case field names, required/optional rules, and multipart field names
 * are marked as pending backend confirmation until API_CONTRACT.md is finalized.
 */
export const PROFILE_CONTRACT_NOTES = {
  endpoints: {
    getProfile: 'GET /api/profile',
    setupProfile: 'POST /api/profile/setup',
    uploadResume: 'POST /api/profile/resume',
  },
  pendingBackendConfirmation: [
    'Exact snake_case keys for personal, academic, skills, and coding profile fields on POST /api/profile/setup',
    'Whether skills are sent as a string array (e.g. ["React", "SQL"]) or comma-separated string',
    'Exact multipart form field name (currently isolated as "resume"), allowed MIME types, and max file size for POST /api/profile/resume',
    'Exact response JSON schema returned by GET /api/profile and POST /api/profile/setup',
  ],
}

export const RESUME_ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx']
export const RESUME_ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
export const RESUME_MAX_BYTES = 5 * 1024 * 1024 // 5 MB (pending backend confirmation)

// Isolated multipart field name for POST /api/profile/resume (pending backend confirmation)
const RESUME_UPLOAD_FIELD = 'resume'

export function validateResumeFile(file) {
  if (!file) {
    return { valid: true, error: '' }
  }

  const fileName = (file.name || '').toLowerCase()
  const hasAllowedExt = RESUME_ALLOWED_EXTENSIONS.some((ext) =>
    fileName.endsWith(ext),
  )
  const hasAllowedMime =
    !file.type || RESUME_ALLOWED_MIME_TYPES.includes(file.type)

  if (!hasAllowedExt || !hasAllowedMime) {
    return {
      valid: false,
      error: 'Only PDF, DOC, or DOCX resume files are supported.',
    }
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected file appears to be empty.',
    }
  }

  if (file.size > RESUME_MAX_BYTES) {
    return {
      valid: false,
      error: 'Resume file size must be 5 MB or less.',
    }
  }

  return { valid: true, error: '' }
}

/**
 * Isolated outbound payload mapper for POST /api/profile/setup.
 * All keys below are snake_case candidates awaiting final confirmation in API_CONTRACT.md.
 * Never includes student_id (derived strictly from JWT on the Flask backend).
 */
export function mapProfileFormToSetupPayload(form) {
  const graduationYearNum = Number.parseInt(form.graduationYear, 10)
  const cgpaNum = Number.parseFloat(form.cgpa)

  return {
    // Personal details (pending backend confirmation)
    full_name: form.fullName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim() || null,
    location: form.location.trim() || null,

    // Academic details (pending backend confirmation)
    college_name: form.collegeName.trim(),
    degree: form.degree.trim(),
    branch: form.branch.trim(),
    graduation_year: Number.isNaN(graduationYearNum) ? null : graduationYearNum,
    cgpa: Number.isNaN(cgpaNum) ? null : cgpaNum,

    // Technical skills (pending backend confirmation)
    target_role: form.targetRole.trim(),
    technical_skills: form.skills.map((skill) => skill.trim()).filter(Boolean),

    // Programming profiles (pending backend confirmation)
    leetcode_username: form.leetcodeUsername.trim(),
    github_url: form.githubUrl.trim(),
  }
}

/**
 * Isolated inbound response mapper for GET /api/profile.
 * Maps snake_case profile fields (pending backend confirmation) into UI form state.
 */
export function mapProfileResponseToForm(responseData) {
  const data = unwrapEnvelope(responseData)
  const profile = data?.profile || data?.student || data || {}

  const rawSkills = profile.technical_skills ?? profile.skills
  let skills = []
  if (Array.isArray(rawSkills)) {
    skills = rawSkills
      .map((item) => (typeof item === 'string' ? item : item?.skill_name || item?.name || ''))
      .map((s) => s.trim())
      .filter(Boolean)
  } else if (typeof rawSkills === 'string') {
    skills = rawSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }

  return {
    fullName: profile.full_name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    location: profile.location || '',
    collegeName: profile.college_name || '',
    degree: profile.degree || '',
    branch: profile.branch || '',
    graduationYear:
      profile.graduation_year != null ? String(profile.graduation_year) : '',
    cgpa: profile.cgpa != null ? String(profile.cgpa) : '',
    targetRole: profile.target_role || '',
    skills,
    leetcodeUsername: profile.leetcode_username || '',
    githubUrl: profile.github_url || '',
    existingResumeName:
      profile.resume_filename || profile.resume_name || profile.resume_url || '',
  }
}

/**
 * Maps backend snake_case validation field errors to ProfileSetupPage form keys.
 * Isolated here so UI components remain decoupled from unfinalized backend field names.
 */
const BACKEND_TO_FORM_FIELD_MAP = {
  full_name: 'fullName',
  email: 'email',
  phone: 'phone',
  location: 'location',
  college_name: 'collegeName',
  degree: 'degree',
  branch: 'branch',
  graduation_year: 'graduationYear',
  cgpa: 'cgpa',
  target_role: 'targetRole',
  technical_skills: 'skills',
  skills: 'skills',
  leetcode_username: 'leetcodeUsername',
  github_url: 'githubUrl',
  resume: 'resume',
  file: 'resume',
}

export function normalizeProfileError(error) {
  if (error?.isLocalValidation) {
    return {
      message: error.message,
      fieldErrors: error.fieldErrors || {},
      status: 400,
      isNetworkError: false,
      isContractMismatch: false,
    }
  }

  const normalized = normalizeApiError(error)
  const mappedFieldErrors = {}

  for (const [backendKey, message] of Object.entries(normalized.fieldErrors)) {
    const formKey = BACKEND_TO_FORM_FIELD_MAP[backendKey] || backendKey
    mappedFieldErrors[formKey] = message
  }

  return {
    ...normalized,
    fieldErrors: mappedFieldErrors,
  }
}

/**
 * GET /api/profile
 * Fetches any existing profile record for the authenticated student.
 */
export async function getProfile() {
  const response = await apiClient.get('/api/profile')
  return {
    formValues: mapProfileResponseToForm(response.data),
    raw: unwrapEnvelope(response.data),
  }
}

/**
 * POST /api/profile/setup
 * Submits initial student profile data using the JWT Authorization header.
 */
export async function submitProfileSetup(formValues) {
  const payload = mapProfileFormToSetupPayload(formValues)
  const response = await apiClient.post('/api/profile/setup', payload)
  const data = unwrapEnvelope(response.data)
  return {
    message:
      response.data?.message || 'Student profile setup saved successfully.',
    data,
  }
}

/**
 * POST /api/profile/resume
 * Uploads the validated resume file via multipart/form-data.
 */
export async function uploadResume(file) {
  const validation = validateResumeFile(file)
  if (!validation.valid) {
    const err = new Error(validation.error)
    err.isLocalValidation = true
    err.fieldErrors = { resume: validation.error }
    throw err
  }

  const formData = new FormData()
  formData.append(RESUME_UPLOAD_FIELD, file)

  const response = await apiClient.post('/api/profile/resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  const data = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Resume uploaded successfully.',
    data,
  }
}
