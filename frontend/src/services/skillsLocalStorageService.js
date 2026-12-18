import {
  createInitialSampleSkills,
  SKILL_CATEGORIES,
  SKILL_PROFICIENCY_LEVELS,
} from '../data/skillsSeedData'
import {
  generateLocalId,
  loadLocalRecords,
  normalizeText,
  saveLocalRecords,
} from '../utils/localStorageHelpers'

const SKILLS_STORAGE_KEY = 'cadence_skills_v1'

export function loadSkills() {
  return loadLocalRecords(SKILLS_STORAGE_KEY, createInitialSampleSkills)
}

export function resetSampleSkills() {
  const seed = createInitialSampleSkills()
  return saveLocalRecords(SKILLS_STORAGE_KEY, seed)
}

export function findDuplicateSkill(skills, candidateName, excludeId = null) {
  const target = normalizeText(candidateName)
  if (!target) return null
  return (
    skills.find((item) => {
      if (excludeId && item.id === excludeId) return false
      return normalizeText(item.name) === target
    }) || null
  )
}

export function validateSkillInput(input, existingSkills = [], editingId = null) {
  const errors = {}
  const name = (input.name || '').trim()

  if (!name) {
    errors.name = 'Skill name is required.'
  } else if (name.length > 60) {
    errors.name = 'Skill name must be 60 characters or less.'
  }

  if (!SKILL_CATEGORIES.includes(input.category)) {
    errors.category = 'Select a valid skill category.'
  }

  if (!SKILL_PROFICIENCY_LEVELS.includes(input.proficiency)) {
    errors.proficiency = 'Select a valid proficiency level.'
  }

  if (!errors.name) {
    const dup = findDuplicateSkill(existingSkills, name, editingId)
    if (dup) {
      errors.duplicate = `"${dup.name}" is already listed in your skills (${dup.category}).`
    }
  }

  return errors
}

export function createSkill(currentSkills, input) {
  const nowIso = new Date().toISOString()
  const newRecord = {
    id: generateLocalId('skill'),
    name: input.name.trim(),
    category: input.category,
    proficiency: input.proficiency,
    createdAt: nowIso,
    updatedAt: nowIso,
    isSample: false,
  }
  const next = [newRecord, ...currentSkills]
  saveLocalRecords(SKILLS_STORAGE_KEY, next)
  return { record: newRecord, skills: next }
}

export function updateSkill(currentSkills, id, input) {
  const nowIso = new Date().toISOString()
  let updatedRecord = null
  const next = currentSkills.map((item) => {
    if (item.id !== id) return item
    updatedRecord = {
      ...item,
      name: input.name.trim(),
      category: input.category,
      proficiency: input.proficiency,
      updatedAt: nowIso,
    }
    return updatedRecord
  })
  saveLocalRecords(SKILLS_STORAGE_KEY, next)
  return { record: updatedRecord, skills: next }
}

export function deleteSkill(currentSkills, id) {
  const next = currentSkills.filter((item) => item.id !== id)
  saveLocalRecords(SKILLS_STORAGE_KEY, next)
  return next
}

export function computeSkillsAnalytics(skills) {
  const total = skills.length
  const beginner = skills.filter((s) => s.proficiency === 'Beginner').length
  const intermediate = skills.filter(
    (s) => s.proficiency === 'Intermediate',
  ).length
  const advanced = skills.filter((s) => s.proficiency === 'Advanced').length
  const sampleCount = skills.filter((s) => s.isSample).length

  const categoryMap = new Map(
    SKILL_CATEGORIES.map((category) => [
      category,
      {
        category,
        shortLabel: category
          .replace('Programming Languages', 'Languages')
          .replace('Frontend Development', 'Frontend')
          .replace('Backend Development', 'Backend')
          .replace('Tools and Platforms', 'Tools'),
        total: 0,
        Beginner: 0,
        Intermediate: 0,
        Advanced: 0,
      },
    ]),
  )

  for (const s of skills) {
    const entry = categoryMap.get(s.category) || categoryMap.get('Other')
    entry.total += 1
    if (SKILL_PROFICIENCY_LEVELS.includes(s.proficiency)) {
      entry[s.proficiency] += 1
    }
  }

  const categoryDistribution = Array.from(categoryMap.values())
  const categoriesCovered = categoryDistribution.filter((c) => c.total > 0).length

  const proficiencyDistribution = [
    { level: 'Beginner', count: beginner, color: '#94A3B8' },
    { level: 'Intermediate', count: intermediate, color: '#3B82F6' },
    { level: 'Advanced', count: advanced, color: '#14B8A6' },
  ]

  return {
    overview: {
      total,
      beginner,
      intermediate,
      advanced,
      categoriesCovered,
      sampleCount,
    },
    categoryDistribution,
    proficiencyDistribution,
  }
}
