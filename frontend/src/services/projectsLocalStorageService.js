import {
  createInitialSampleProjects,
  PROJECT_STATUSES,
} from '../data/projectsSeedData'
import {
  generateLocalId,
  isValidHttpUrl,
  loadLocalRecords,
  normalizeText,
  normalizeUrl,
  saveLocalRecords,
} from '../utils/localStorageHelpers'

const PROJECTS_STORAGE_KEY = 'cadence_projects_v1'

export function loadProjects() {
  return loadLocalRecords(PROJECTS_STORAGE_KEY, createInitialSampleProjects)
}

export function resetSampleProjects() {
  const seed = createInitialSampleProjects()
  return saveLocalRecords(PROJECTS_STORAGE_KEY, seed)
}

export function findDuplicateProject(projects, candidate, excludeId = null) {
  const targetTitle = normalizeText(candidate.title)
  const targetGithub = normalizeUrl(candidate.githubUrl)

  return (
    projects.find((item) => {
      if (excludeId && item.id === excludeId) return false
      const sameTitle = targetTitle && normalizeText(item.title) === targetTitle
      const sameGithub =
        targetGithub && normalizeUrl(item.githubUrl) === targetGithub
      return sameTitle || sameGithub
    }) || null
  )
}

export function validateProjectInput(input, existingProjects = [], editingId = null) {
  const errors = {}
  const title = (input.title || '').trim()
  const description = (input.description || '').trim()
  const technologies = Array.isArray(input.technologies)
    ? input.technologies.map((t) => t.trim()).filter(Boolean)
    : []
  const githubUrl = (input.githubUrl || '').trim()
  const deploymentUrl = (input.deploymentUrl || '').trim()
  const startDate = (input.startDate || '').trim()
  const completionDate = (input.completionDate || '').trim()

  if (!title) {
    errors.title = 'Project title is required.'
  } else if (title.length < 2 || title.length > 120) {
    errors.title = 'Project title must be between 2 and 120 characters.'
  }

  if (!description) {
    errors.description = 'Project description is required.'
  } else if (description.length < 10 || description.length > 1200) {
    errors.description =
      'Description must be between 10 and 1200 characters.'
  }

  if (technologies.length === 0) {
    errors.technologies = 'Add at least one technology used.'
  }

  if (!PROJECT_STATUSES.includes(input.status)) {
    errors.status = 'Select a valid project status.'
  }

  if (githubUrl && !isValidHttpUrl(githubUrl)) {
    errors.githubUrl =
      'Enter a valid GitHub URL starting with http:// or https://.'
  }

  if (deploymentUrl && !isValidHttpUrl(deploymentUrl)) {
    errors.deploymentUrl =
      'Enter a valid deployment URL starting with http:// or https://.'
  }

  if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    errors.startDate = 'Enter a valid start date.'
  }

  if (input.status === 'Completed' && !completionDate) {
    errors.completionDate =
      'Completion date is required when status is Completed.'
  } else if (completionDate && !/^\d{4}-\d{2}-\d{2}$/.test(completionDate)) {
    errors.completionDate = 'Enter a valid completion date.'
  } else if (startDate && completionDate && completionDate < startDate) {
    errors.completionDate =
      'Completion date cannot be earlier than start date.'
  }

  if (!errors.title && !errors.githubUrl) {
    const dup = findDuplicateProject(existingProjects, input, editingId)
    if (dup) {
      errors.duplicate = `A project matching "${dup.title}" is already saved in your portfolio.`
    }
  }

  return errors
}

export function createProject(currentProjects, input) {
  const nowIso = new Date().toISOString()
  const newRecord = {
    id: generateLocalId('proj'),
    title: input.title.trim(),
    description: input.description.trim(),
    technologies: input.technologies.map((t) => t.trim()).filter(Boolean),
    githubUrl: (input.githubUrl || '').trim(),
    deploymentUrl: (input.deploymentUrl || '').trim(),
    status: input.status,
    startDate: (input.startDate || '').trim(),
    completionDate: (input.completionDate || '').trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
    isSample: false,
  }
  const next = [newRecord, ...currentProjects]
  saveLocalRecords(PROJECTS_STORAGE_KEY, next)
  return { record: newRecord, projects: next }
}

export function updateProject(currentProjects, id, input) {
  const nowIso = new Date().toISOString()
  let updatedRecord = null
  const next = currentProjects.map((item) => {
    if (item.id !== id) return item
    updatedRecord = {
      ...item,
      title: input.title.trim(),
      description: input.description.trim(),
      technologies: input.technologies.map((t) => t.trim()).filter(Boolean),
      githubUrl: (input.githubUrl || '').trim(),
      deploymentUrl: (input.deploymentUrl || '').trim(),
      status: input.status,
      startDate: (input.startDate || '').trim(),
      completionDate: (input.completionDate || '').trim(),
      updatedAt: nowIso,
    }
    return updatedRecord
  })
  saveLocalRecords(PROJECTS_STORAGE_KEY, next)
  return { record: updatedRecord, projects: next }
}

export function deleteProject(currentProjects, id) {
  const next = currentProjects.filter((item) => item.id !== id)
  saveLocalRecords(PROJECTS_STORAGE_KEY, next)
  return next
}

export function computeProjectsOverview(projects) {
  const total = projects.length
  const planned = projects.filter((p) => p.status === 'Planned').length
  const inProgress = projects.filter((p) => p.status === 'In Progress').length
  const completed = projects.filter((p) => p.status === 'Completed').length
  const onHold = projects.filter((p) => p.status === 'On Hold').length
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
  const sampleCount = projects.filter((p) => p.isSample).length

  return {
    total,
    planned,
    inProgress,
    completed,
    onHold,
    completionRate,
    sampleCount,
  }
}
