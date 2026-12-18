import { apiClient, unwrapEnvelope } from './api'

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function mapProjectFromApi(row) {
  return {
    id: row.project_id,
    project_id: row.project_id,
    title: row.title || '',
    description: row.description || '',
    technologies: Array.isArray(row.technologies_used)
      ? row.technologies_used
      : [],
    technologies_used: Array.isArray(row.technologies_used)
      ? row.technologies_used
      : [],
    githubUrl: row.github_url || '',
    github_url: row.github_url || '',
    deploymentUrl: row.deployment_url || '',
    deployment_url: row.deployment_url || '',
    status: row.project_status || 'In Progress',
    project_status: row.project_status || 'In Progress',
    startDate: row.start_date || '',
    start_date: row.start_date || '',
    completionDate: row.completion_date || '',
    completion_date: row.completion_date || '',
    linkedSkills: Array.isArray(row.linked_skills) ? row.linked_skills : [],
    createdAt: row.created_at || '',
    updatedAt: row.updated_at || '',
  }
}

export function mapProjectFormToPayload(form) {
  return {
    title: (form.title || '').trim(),
    description: (form.description || '').trim(),
    technologies_used: Array.isArray(form.technologies)
      ? form.technologies.map((t) => String(t).trim()).filter(Boolean)
      : [],
    github_url: (form.githubUrl || '').trim() || null,
    deployment_url: (form.deploymentUrl || '').trim() || null,
    project_status: form.status || 'Planned',
    start_date: form.startDate ? form.startDate.trim() : null,
    completion_date: form.completionDate ? form.completionDate.trim() : null,
  }
}

export function validateProjectFormInput(form) {
  const errors = {}
  const title = (form.title || '').trim()
  if (!title || title.length < 2) {
    errors.title = 'Project title is required (at least 2 characters).'
  }

  const desc = (form.description || '').trim()
  if (!desc || desc.length < 5) {
    errors.description = 'Description must be at least 5 characters.'
  }

  if (!Array.isArray(form.technologies) || form.technologies.length === 0) {
    errors.technologies = 'Add at least one technology tag.'
  }

  if ((form.githubUrl || '').trim() && !isValidHttpUrl(form.githubUrl.trim())) {
    errors.githubUrl = 'Enter a valid http:// or https:// GitHub URL.'
  }

  if (
    (form.deploymentUrl || '').trim() &&
    !isValidHttpUrl(form.deploymentUrl.trim())
  ) {
    errors.deploymentUrl = 'Enter a valid http:// or https:// deployment URL.'
  }

  if (!form.startDate) {
    errors.startDate = 'Start date is required.'
  }

  if (form.status === 'Completed' && !form.completionDate) {
    errors.completionDate = 'Completion date is required when marked Completed.'
  } else if (
    form.startDate &&
    form.completionDate &&
    form.completionDate < form.startDate
  ) {
    errors.completionDate = 'Completion date cannot be earlier than start date.'
  }

  return errors
}

export function computeProjectsOverview(projects) {
  const total = projects.length
  const completed = projects.filter((p) => p.status === 'Completed').length
  const inProgress = projects.filter((p) => p.status === 'In Progress').length
  const planned = projects.filter((p) => p.status === 'Planned').length
  const onHold = projects.filter((p) => p.status === 'On Hold').length
  const deployed = projects.filter((p) => Boolean(p.deploymentUrl?.trim())).length

  const techSet = new Set()
  for (const project of projects) {
    for (const tech of project.technologies || []) {
      const cleaned = tech.trim()
      if (cleaned) techSet.add(cleaned.toLowerCase())
    }
  }

  return {
    total,
    completed,
    inProgress,
    planned,
    onHold,
    deployed,
    uniqueTechnologies: techSet.size,
    completionPct: total > 0 ? Math.round((completed / total) * 100) : 0,
    sampleCount: 0,
  }
}

export async function listProjects(params = {}) {
  const queryParams = {
    page: params.page || 1,
    per_page: params.per_page || 100,
  }
  if (params.status && params.status !== 'ALL') {
    queryParams.project_status = params.status
  }
  if (params.technology && params.technology !== 'ALL') {
    queryParams.technology = params.technology
  }
  if (params.search?.trim()) {
    queryParams.search = params.search.trim()
  }

  const response = await apiClient.get('/api/projects', { params: queryParams })
  const data = unwrapEnvelope(response.data)
  const items = Array.isArray(data?.items)
    ? data.items.map(mapProjectFromApi)
    : Array.isArray(data)
      ? data.map(mapProjectFromApi)
      : []

  return {
    items,
    meta: response.data?.meta || null,
  }
}

export async function createProject(form) {
  const payload = mapProjectFormToPayload(form)
  const response = await apiClient.post('/api/projects', payload)
  const data = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Project added successfully.',
    project: mapProjectFromApi(data),
  }
}

export async function updateProject(projectId, form) {
  const payload = mapProjectFormToPayload(form)
  const response = await apiClient.put(`/api/projects/${projectId}`, payload)
  const data = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Project updated successfully.',
    project: mapProjectFromApi(data),
  }
}

export async function deleteProject(projectId) {
  const response = await apiClient.delete(`/api/projects/${projectId}`)
  return {
    message: response.data?.message || 'Project deleted successfully.',
  }
}
