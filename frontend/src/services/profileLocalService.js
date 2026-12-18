import { INITIAL_PROFILE_FORM } from '../utils/profileValidation'

export const PROFILE_STORAGE_KEY = 'cadence_profile_v1'

export function createSamplePreviewProfile() {
  return {
    ...INITIAL_PROFILE_FORM,
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@university.edu',
    phone: '+91 98765 43210',
    location: 'Bengaluru, India',
    collegeName: 'National Institute of Technology',
    degree: 'B.Tech / B.E.',
    branch: 'Computer Science & Engineering',
    graduationYear: '2027',
    cgpa: '8.75',
    targetRole: 'SDE-1 / Product Engineering',
    skills: ['DSA', 'Python', 'JavaScript', 'React', 'Flask', 'SQL'],
    leetcodeUsername: 'aarav_codes',
    githubUrl: 'https://github.com/aaravsharma',
    existingResumeName: 'Aarav_Sharma_SDE_Resume.pdf',
    existingResumeSize: 248500,
    existingResumeUpdatedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isSample: true,
  }
}

function sanitizeStoredProfile(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ...INITIAL_PROFILE_FORM,
      updatedAt: '',
      isSample: false,
    }
  }

  return {
    fullName: typeof raw.fullName === 'string' ? raw.fullName : '',
    email: typeof raw.email === 'string' ? raw.email : '',
    phone: typeof raw.phone === 'string' ? raw.phone : '',
    location: typeof raw.location === 'string' ? raw.location : '',
    collegeName: typeof raw.collegeName === 'string' ? raw.collegeName : '',
    degree:
      typeof raw.degree === 'string' && raw.degree
        ? raw.degree
        : INITIAL_PROFILE_FORM.degree,
    branch: typeof raw.branch === 'string' ? raw.branch : '',
    graduationYear:
      raw.graduationYear != null ? String(raw.graduationYear) : '',
    cgpa: raw.cgpa != null ? String(raw.cgpa) : '',
    targetRole:
      typeof raw.targetRole === 'string' && raw.targetRole
        ? raw.targetRole
        : INITIAL_PROFILE_FORM.targetRole,
    skills: Array.isArray(raw.skills)
      ? raw.skills.map((s) => String(s).trim()).filter(Boolean)
      : [],
    leetcodeUsername:
      typeof raw.leetcodeUsername === 'string' ? raw.leetcodeUsername : '',
    githubUrl: typeof raw.githubUrl === 'string' ? raw.githubUrl : '',
    existingResumeName:
      typeof raw.existingResumeName === 'string' ? raw.existingResumeName : '',
    existingResumeSize:
      typeof raw.existingResumeSize === 'number' && raw.existingResumeSize > 0
        ? raw.existingResumeSize
        : 0,
    existingResumeUpdatedAt:
      typeof raw.existingResumeUpdatedAt === 'string'
        ? raw.existingResumeUpdatedAt
        : '',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
    isSample: Boolean(raw.isSample),
  }
}

export function loadLocalProfile() {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) {
      return {
        ...INITIAL_PROFILE_FORM,
        updatedAt: '',
        isSample: false,
      }
    }
    const parsed = JSON.parse(raw)
    return sanitizeStoredProfile(parsed)
  } catch {
    return {
      ...INITIAL_PROFILE_FORM,
      updatedAt: '',
      isSample: false,
    }
  }
}

export function saveLocalProfile(formValues, resumeFile = null) {
  const nowIso = new Date().toISOString()

  const record = {
    fullName: (formValues.fullName || '').trim(),
    email: (formValues.email || '').trim(),
    phone: (formValues.phone || '').trim(),
    location: (formValues.location || '').trim(),
    collegeName: (formValues.collegeName || '').trim(),
    degree: (formValues.degree || INITIAL_PROFILE_FORM.degree).trim(),
    branch: (formValues.branch || '').trim(),
    graduationYear: String(formValues.graduationYear || '').trim(),
    cgpa: String(formValues.cgpa || '').trim(),
    targetRole: (formValues.targetRole || INITIAL_PROFILE_FORM.targetRole).trim(),
    skills: Array.isArray(formValues.skills)
      ? formValues.skills.map((s) => s.trim()).filter(Boolean)
      : [],
    leetcodeUsername: (formValues.leetcodeUsername || '').trim(),
    githubUrl: (formValues.githubUrl || '').trim(),
    existingResumeName: resumeFile
      ? resumeFile.name
      : formValues.existingResumeName || '',
    existingResumeSize: resumeFile
      ? resumeFile.size
      : formValues.existingResumeSize || 0,
    existingResumeUpdatedAt: resumeFile
      ? nowIso
      : formValues.existingResumeUpdatedAt || '',
    updatedAt: nowIso,
    isSample: false,
  }

  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(record))
  } catch {
    // Storage may be unavailable in restricted contexts
  }

  return record
}

export function loadSamplePreviewProfile() {
  const sample = createSamplePreviewProfile()
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(sample))
  } catch {
    // Ignore storage restriction
  }
  return sample
}

export function clearLocalProfile() {
  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY)
  } catch {
    // Ignore storage restriction
  }
  return {
    ...INITIAL_PROFILE_FORM,
    updatedAt: '',
    isSample: false,
  }
}
