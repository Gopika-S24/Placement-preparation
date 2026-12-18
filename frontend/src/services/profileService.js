import {
  apiClient,
  normalizeApiError,
  unwrapEnvelope,
} from './api'

export const PROFILE_ENDPOINTS = {
  getProfile: 'GET /api/profile',
  setupProfile: 'POST /api/profile/setup',
  updateProfile: 'PUT /api/profile',
  uploadResume: 'POST /api/profile/resume',
  downloadResume: 'GET /api/profile/resume',
}

export const RESUME_ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx']
export const RESUME_ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
export const RESUME_MAX_BYTES = 5 * 1024 * 1024 // 5 MB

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
 * Outbound payload mapper aligned strictly with API_CONTRACT.md (student_profiles).
 * Never includes student_id (derived strictly from JWT on the Flask backend).
 */
export function mapProfileFormToSetupPayload(form) {
  const graduationYearNum = Number.parseInt(form.graduationYear, 10)
  const cgpaNum = Number.parseFloat(form.cgpa)

  return {
    full_name: (form.fullName || '').trim(),
    email: (form.email || '').trim(),
    phone: (form.phone || '').trim() || null,
    college_name: (form.collegeName || '').trim(),
    degree: (form.degree || '').trim(),
    branch: (form.branch || '').trim(),
    graduation_year: Number.isNaN(graduationYearNum) ? null : graduationYearNum,
    cgpa: Number.isNaN(cgpaNum) ? null : cgpaNum,
    target_role: (form.targetRole || '').trim() || null,
    preferred_language: (form.preferredLanguage || '').trim() || null,
    bio: (form.bio || '').trim() || null,
    leetcode_username: (form.leetcodeUsername || '').trim() || null,
    github_url: (form.githubUrl || '').trim() || null,
    linkedin_url: (form.linkedinUrl || '').trim() || null,
    portfolio_url: (form.portfolioUrl || '').trim() || null,
  }
}

/**
 * Inbound response mapper for GET /api/profile.
 */
export function mapProfileResponseToForm(responseData, skillsList = null) {
  const data = unwrapEnvelope(responseData)
  const profile = data?.profile || data?.student || data || {}

  let skills = []
  if (Array.isArray(skillsList)) {
    skills = skillsList
      .map((item) =>
        typeof item === 'string' ? item : item?.skill_name || item?.name || '',
      )
      .map((s) => s.trim())
      .filter(Boolean)
  } else {
    const rawSkills = profile.technical_skills ?? profile.skills
    if (Array.isArray(rawSkills)) {
      skills = rawSkills
        .map((item) =>
          typeof item === 'string' ? item : item?.skill_name || item?.name || '',
        )
        .map((s) => s.trim())
        .filter(Boolean)
    }
  }

  return {
    fullName: profile.full_name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    location: '',
    collegeName: profile.college_name || '',
    degree: profile.degree || '',
    branch: profile.branch || '',
    graduationYear:
      profile.graduation_year != null ? String(profile.graduation_year) : '',
    cgpa: profile.cgpa != null ? String(profile.cgpa) : '',
    targetRole: profile.target_role || '',
    preferredLanguage: profile.preferred_language || '',
    bio: profile.bio || '',
    skills,
    leetcodeUsername: profile.leetcode_username || '',
    githubUrl: profile.github_url || '',
    linkedinUrl: profile.linkedin_url || '',
    portfolioUrl: profile.portfolio_url || '',
    existingResumeName:
      profile.resume_filename || profile.resume_name || '',
    existingResumeSize: 0,
    existingResumeUpdatedAt: profile.updated_at || '',
  }
}

const BACKEND_TO_FORM_FIELD_MAP = {
  full_name: 'fullName',
  email: 'email',
  phone: 'phone',
  college_name: 'collegeName',
  degree: 'degree',
  branch: 'branch',
  graduation_year: 'graduationYear',
  cgpa: 'cgpa',
  target_role: 'targetRole',
  preferred_language: 'preferredLanguage',
  bio: 'bio',
  leetcode_username: 'leetcodeUsername',
  github_url: 'githubUrl',
  linkedin_url: 'linkedinUrl',
  portfolio_url: 'portfolioUrl',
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
 */
export async function getProfile() {
  const response = await apiClient.get('/api/profile')
  const raw = unwrapEnvelope(response.data)
  return {
    exists: true,
    formValues: mapProfileResponseToForm(response.data),
    raw,
  }
}

/**
 * POST /api/profile/setup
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
 * PUT /api/profile
 */
export async function updateProfile(formValues) {
  const payload = mapProfileFormToSetupPayload(formValues)
  const response = await apiClient.put('/api/profile', payload)
  const data = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Student profile updated successfully.',
    data,
  }
}

/**
 * Syncs onboarding/profile skill tags into /api/skills without creating duplicates.
 */
export async function syncProfileSkills(targetSkillNames, existingSkillRecords = null) {
  const desired = Array.from(
    new Set(
      (targetSkillNames || [])
        .map((s) => (typeof s === 'string' ? s.trim() : ''))
        .filter(Boolean),
    ),
  )

  let currentRecords = existingSkillRecords
  if (!Array.isArray(currentRecords)) {
    try {
      const res = await apiClient.get('/api/skills')
      const data = unwrapEnvelope(res.data)
      currentRecords = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : []
    } catch {
      currentRecords = []
    }
  }

  const existingByLower = new Map(
    currentRecords.map((item) => [
      (item.skill_name || '').trim().toLowerCase(),
      item,
    ]),
  )

  for (const name of desired) {
    if (!existingByLower.has(name.toLowerCase())) {
      try {
        await apiClient.post('/api/skills', {
          skill_name: name,
          skill_category: 'Programming Language',
          proficiency_level: 'Intermediate',
        })
      } catch {
        // Ignore duplicate/409 conflicts safely
      }
    }
  }

  if (Array.isArray(existingSkillRecords)) {
    const desiredLower = new Set(desired.map((n) => n.toLowerCase()))
    for (const record of existingSkillRecords) {
      const key = (record.skill_name || '').trim().toLowerCase()
      if (record.skill_id && key && !desiredLower.has(key)) {
        try {
          await apiClient.delete(`/api/skills/${record.skill_id}`)
        } catch {
          // Ignore delete errors (e.g., race condition)
        }
      }
    }
  }
}

/**
 * POST /api/profile/resume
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

/**
 * GET /api/profile/resume
 */
export async function downloadResume(fallbackFilename = 'resume.pdf') {
  const response = await apiClient.get('/api/profile/resume', {
    responseType: 'blob',
  })

  const disposition = response.headers?.['content-disposition'] || ''
  const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i)
  const fileName = match?.[1] ? decodeURIComponent(match[1]) : fallbackFilename

  const blob = new Blob([response.data], {
    type: response.headers?.['content-type'] || 'application/octet-stream',
  })
  const blobUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = blobUrl
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(blobUrl)
}
