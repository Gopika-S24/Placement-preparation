import { apiClient, unwrapEnvelope } from './api'
import {
  SKILL_CATEGORIES,
  SKILL_PROFICIENCY_LEVELS,
} from '../data/skillsSeedData'

function shortCategoryLabel(category) {
  if (category.startsWith('Programming')) return 'Languages'
  if (category.startsWith('Frontend')) return 'Frontend'
  if (category.startsWith('Backend')) return 'Backend'
  if (category.startsWith('Tools')) return 'Tools'
  if (category === 'Data Science & ML') return 'Data/ML'
  if (category === 'DevOps & Cloud') return 'DevOps'
  if (category === 'CS Fundamentals') return 'CS Core'
  return category
}

const PROFICIENCY_COLORS = {
  Expert: '#10B981',
  Advanced: '#14B8A6',
  Intermediate: '#3B82F6',
  Beginner: '#64748B',
}

export function mapSkillFromApi(row) {
  return {
    id: row.skill_id,
    skill_id: row.skill_id,
    name: row.skill_name || '',
    skill_name: row.skill_name || '',
    category: row.skill_category || 'Programming Languages',
    skill_category: row.skill_category || 'Programming Languages',
    proficiency: row.proficiency_level || 'Intermediate',
    proficiency_level: row.proficiency_level || 'Intermediate',
    createdAt: row.created_at || '',
    updatedAt: row.updated_at || '',
  }
}

export function mapSkillFormToPayload(form) {
  return {
    skill_name: (form.name || '').trim(),
    skill_category: form.category,
    proficiency_level: form.proficiency,
  }
}

export function validateSkillFormInput(form) {
  const errors = {}
  const name = (form.name || '').trim()
  if (!name) {
    errors.name = 'Skill name is required.'
  } else if (name.length > 100) {
    errors.name = 'Skill name must be 100 characters or less.'
  }
  if (!form.category) {
    errors.category = 'Select a skill category.'
  }
  if (!form.proficiency) {
    errors.proficiency = 'Select a proficiency level.'
  }
  return errors
}

export function computeSkillsAnalytics(skills) {
  const total = skills.length
  const countsByLevel = Object.fromEntries(
    SKILL_PROFICIENCY_LEVELS.map((lvl) => [lvl, 0]),
  )
  const categoryMap = new Map()

  for (const cat of SKILL_CATEGORIES) {
    categoryMap.set(cat, {
      category: cat,
      shortLabel: shortCategoryLabel(cat),
      total: 0,
      Expert: 0,
      Advanced: 0,
      Intermediate: 0,
      Beginner: 0,
    })
  }

  for (const skill of skills) {
    if (countsByLevel[skill.proficiency] != null) {
      countsByLevel[skill.proficiency] += 1
    }
    if (!categoryMap.has(skill.category)) {
      categoryMap.set(skill.category, {
        category: skill.category,
        shortLabel: shortCategoryLabel(skill.category),
        total: 0,
        Expert: 0,
        Advanced: 0,
        Intermediate: 0,
        Beginner: 0,
      })
    }
    const catRow = categoryMap.get(skill.category)
    catRow.total += 1
    if (catRow[skill.proficiency] != null) {
      catRow[skill.proficiency] += 1
    }
  }

  const categoryDistribution = Array.from(categoryMap.values()).filter(
    (row) => row.total > 0,
  )

  const proficiencyDistribution = SKILL_PROFICIENCY_LEVELS.map((level) => ({
    level,
    count: countsByLevel[level] || 0,
    color: PROFICIENCY_COLORS[level] || '#64748B',
  }))

  return {
    overview: {
      total,
      expert: countsByLevel.Expert || 0,
      advanced: (countsByLevel.Advanced || 0) + (countsByLevel.Expert || 0),
      intermediate: countsByLevel.Intermediate || 0,
      beginner: countsByLevel.Beginner || 0,
      categoriesCovered: categoryDistribution.length,
      sampleCount: 0,
    },
    categoryDistribution,
    proficiencyDistribution,
  }
}

export async function listSkills(params = {}) {
  const queryParams = {}
  if (params.category && params.category !== 'ALL') {
    queryParams.skill_category = params.category
  }
  if (params.proficiency && params.proficiency !== 'ALL') {
    queryParams.proficiency_level = params.proficiency
  }
  if (params.search?.trim()) {
    queryParams.search = params.search.trim()
  }

  const response = await apiClient.get('/api/skills', { params: queryParams })
  const data = unwrapEnvelope(response.data)
  const items = Array.isArray(data?.items)
    ? data.items.map(mapSkillFromApi)
    : Array.isArray(data)
      ? data.map(mapSkillFromApi)
      : []

  return items
}

export async function createSkill(form) {
  const payload = mapSkillFormToPayload(form)
  const response = await apiClient.post('/api/skills', payload)
  const data = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Technical skill added.',
    skill: mapSkillFromApi(data),
  }
}

export async function updateSkill(skillId, form) {
  const payload = mapSkillFormToPayload(form)
  const response = await apiClient.put(`/api/skills/${skillId}`, payload)
  const data = unwrapEnvelope(response.data)
  return {
    message: response.data?.message || 'Technical skill updated.',
    skill: mapSkillFromApi(data),
  }
}

export async function deleteSkill(skillId) {
  const response = await apiClient.delete(`/api/skills/${skillId}`)
  return {
    message: response.data?.message || 'Technical skill deleted.',
  }
}
