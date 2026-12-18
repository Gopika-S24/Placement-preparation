import { Award, Code2, FileText, GraduationCap, User } from 'lucide-react'
import { validateResumeFile } from '../services/profileService'

export const PROFILE_STEPS = [
  { id: 'personal', number: '01', label: 'Personal', icon: User },
  { id: 'academic', number: '02', label: 'Academic', icon: GraduationCap },
  { id: 'skills', number: '03', label: 'Skills', icon: Award },
  { id: 'profiles', number: '04', label: 'Coding Profiles', icon: Code2 },
  { id: 'resume', number: '05', label: 'Resume', icon: FileText },
]

export const DEGREE_OPTIONS = [
  'B.Tech / B.E.',
  'M.Tech / M.E.',
  'MCA',
  'BCA / B.Sc (CS / IT)',
  'Other',
]

export const TARGET_ROLE_OPTIONS = [
  'SDE-1 / Product Engineering',
  'Full-Stack Engineer',
  'Backend & Distributed Systems',
  'Frontend Systems Engineer',
  'Data / ML Engineer',
]

export const SUGGESTED_PROFILE_SKILLS = [
  'DSA',
  'C++',
  'Java',
  'Python',
  'JavaScript',
  'React',
  'Node.js',
  'SQL',
  'Flask',
  'System Design',
]

export const INITIAL_PROFILE_FORM = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  collegeName: '',
  degree: 'B.Tech / B.E.',
  branch: '',
  graduationYear: '',
  cgpa: '',
  targetRole: 'SDE-1 / Product Engineering',
  skills: [],
  leetcodeUsername: '',
  githubUrl: '',
  existingResumeName: '',
  existingResumeSize: 0,
  existingResumeUpdatedAt: '',
}

export const PROFILE_STEP_FIELD_MAP = {
  personal: ['fullName', 'email', 'phone', 'location'],
  academic: ['collegeName', 'degree', 'branch', 'graduationYear', 'cgpa'],
  skills: ['targetRole', 'skills'],
  profiles: ['leetcodeUsername', 'githubUrl'],
  resume: ['resume'],
}

export function validateProfileSection(stepId, form, resumeFile = null) {
  const errors = {}

  if (stepId === 'personal') {
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errors.fullName = 'Full name is required (at least 2 characters).'
    }
    const emailTrimmed = form.email.trim()
    if (!emailTrimmed) {
      errors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      errors.email = 'Enter a valid email address.'
    }
    const phoneTrimmed = form.phone.trim()
    if (phoneTrimmed && !/^[+\d][\d\s-]{8,16}$/.test(phoneTrimmed)) {
      errors.phone =
        'Enter a valid phone number (10–15 digits) or leave blank.'
    }
  }

  if (stepId === 'academic') {
    if (!form.collegeName.trim()) {
      errors.collegeName = 'College or university name is required.'
    }
    if (!form.degree.trim()) {
      errors.degree = 'Degree is required.'
    }
    if (!form.branch.trim()) {
      errors.branch = 'Branch or specialization is required.'
    }
    const yearTrimmed = form.graduationYear.trim()
    const yearNum = Number.parseInt(yearTrimmed, 10)
    if (!yearTrimmed) {
      errors.graduationYear = 'Graduation year is required.'
    } else if (
      !/^\d{4}$/.test(yearTrimmed) ||
      Number.isNaN(yearNum) ||
      yearNum < 2020 ||
      yearNum > 2032
    ) {
      errors.graduationYear =
        'Enter a valid 4-digit year between 2020 and 2032.'
    }

    const cgpaTrimmed = form.cgpa.trim()
    const cgpaNum = Number.parseFloat(cgpaTrimmed)
    if (!cgpaTrimmed) {
      errors.cgpa = 'CGPA or percentage is required.'
    } else if (Number.isNaN(cgpaNum) || cgpaNum <= 0 || cgpaNum > 100) {
      errors.cgpa = 'Enter a valid CGPA (0–10) or percentage (0–100).'
    }
  }

  if (stepId === 'skills') {
    if (!form.targetRole.trim()) {
      errors.targetRole = 'Select a target engineering role.'
    }
    if (!Array.isArray(form.skills) || form.skills.length === 0) {
      errors.skills = 'Add at least one technical skill.'
    }
  }

  if (stepId === 'profiles') {
    const lcTrimmed = form.leetcodeUsername.trim()
    if (!lcTrimmed) {
      errors.leetcodeUsername = 'LeetCode username is required.'
    } else if (!/^[a-zA-Z0-9_-]{2,40}$/.test(lcTrimmed)) {
      errors.leetcodeUsername =
        'Enter your LeetCode handle only (letters, numbers, _ or -, no spaces or URL).'
    }

    const ghTrimmed = form.githubUrl.trim()
    if (!ghTrimmed) {
      errors.githubUrl = 'GitHub profile URL is required.'
    } else if (
      !/^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9-]{1,39}\/?$/i.test(
        ghTrimmed,
      )
    ) {
      errors.githubUrl =
        'Enter a valid GitHub profile URL (e.g. https://github.com/username).'
    }
  }

  if (stepId === 'resume' && resumeFile) {
    const fileValidation = validateResumeFile(resumeFile)
    if (!fileValidation.valid) {
      errors.resume = fileValidation.error
    }
  }

  return errors
}

export function validateAllProfileSections(form, resumeFile = null) {
  const combined = {}
  let firstInvalidStepIndex = -1

  PROFILE_STEPS.forEach((step, idx) => {
    const stepErrors = validateProfileSection(step.id, form, resumeFile)
    if (Object.keys(stepErrors).length > 0) {
      Object.assign(combined, stepErrors)
      if (firstInvalidStepIndex === -1) {
        firstInvalidStepIndex = idx
      }
    }
  })

  return { errors: combined, firstInvalidStepIndex }
}

export function isProfileSectionComplete(stepId, form, resumeFile = null) {
  const errors = validateProfileSection(stepId, form, resumeFile)
  if (Object.keys(errors).length > 0) return false
  if (stepId === 'resume') {
    return Boolean(resumeFile || form.existingResumeName)
  }
  return true
}

export function computeProfileCompletion(form, resumeFile = null) {
  const bySection = {}
  let completedCount = 0

  for (const step of PROFILE_STEPS) {
    const complete = isProfileSectionComplete(step.id, form, resumeFile)
    bySection[step.id] = complete
    if (complete) completedCount += 1
  }

  return {
    bySection,
    completedCount,
    totalCount: PROFILE_STEPS.length,
    percentage: Math.round((completedCount / PROFILE_STEPS.length) * 100),
  }
}

export function formatFileBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB'
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
