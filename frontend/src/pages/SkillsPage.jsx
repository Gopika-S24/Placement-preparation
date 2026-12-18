import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FilterX,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import {
  SKILL_CATEGORIES,
  SKILL_PROFICIENCY_LEVELS,
} from '../data/skillsSeedData'
import { normalizeApiError } from '../services/api'
import {
  computeSkillsAnalytics,
  createSkill,
  deleteSkill,
  listSkills,
  updateSkill,
} from '../services/skillService'
import { SkillsOverviewSection } from '../components/skills/SkillsOverviewSection'
import { SkillsVisualizationSection } from '../components/skills/SkillsVisualizationSection'
import { SkillFormModal } from '../components/skills/SkillFormModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'

const PROFICIENCY_RANK = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
}

function proficiencyBadgeClass(level) {
  if (level === 'Expert') {
    return 'border-emerald-400/35 bg-emerald-400/15 text-emerald-300'
  }
  if (level === 'Advanced') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (level === 'Intermediate') {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  return 'border-white/[0.12] bg-white/[0.05] text-slate-300'
}

function ProficiencySegments({ level }) {
  const activeCount = PROFICIENCY_RANK[level] || 1
  const fillClass =
    level === 'Expert'
      ? 'bg-emerald-400'
      : level === 'Advanced'
        ? 'bg-[#14B8A6]'
        : level === 'Intermediate'
          ? 'bg-[#3B82F6]'
          : 'bg-slate-400'

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Proficiency tier ${activeCount} of 4 (${level})`}
    >
      {[1, 2, 3, 4].map((step) => (
        <span
          key={step}
          className={`h-1.5 w-5 rounded-full ${
            step <= activeCount ? fillClass : 'bg-white/[0.08]'
          }`}
        />
      ))}
    </div>
  )
}

export function SkillsPage() {
  const [skills, setSkills] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [modalApiError, setModalApiError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [proficiencyFilter, setProficiencyFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('alpha')

  const [formModalState, setFormModalState] = useState(null)
  const [deletingSkill, setDeletingSkill] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  const fetchSkills = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const items = await listSkills()
      setSkills(items)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Unable to load skills from server.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSkills()
  }, [fetchSkills])

  const analytics = useMemo(() => computeSkillsAnalytics(skills), [skills])

  const filteredSkills = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const matches = skills.filter((item) => {
      if (query && !item.name.toLowerCase().includes(query)) return false
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false
      }
      if (
        proficiencyFilter !== 'ALL' &&
        item.proficiency !== proficiencyFilter
      ) {
        return false
      }
      return true
    })

    return [...matches].sort((a, b) => {
      if (sortBy === 'prof_desc') {
        const diff =
          (PROFICIENCY_RANK[b.proficiency] || 0) -
          (PROFICIENCY_RANK[a.proficiency] || 0)
        return diff !== 0 ? diff : a.name.localeCompare(b.name)
      }
      if (sortBy === 'prof_asc') {
        const diff =
          (PROFICIENCY_RANK[a.proficiency] || 0) -
          (PROFICIENCY_RANK[b.proficiency] || 0)
        return diff !== 0 ? diff : a.name.localeCompare(b.name)
      }
      if (sortBy === 'newest') {
        return (b.createdAt || '').localeCompare(a.createdAt || '')
      }
      return a.name.localeCompare(b.name)
    })
  }, [skills, searchQuery, categoryFilter, proficiencyFilter, sortBy])

  const groupedByCategory = useMemo(() => {
    const groups = []
    for (const category of SKILL_CATEGORIES) {
      const items = filteredSkills.filter((s) => s.category === category)
      if (items.length > 0) {
        groups.push({ category, items })
      }
    }
    return groups
  }, [filteredSkills])

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      categoryFilter !== 'ALL' ||
      proficiencyFilter !== 'ALL',
  )

  const clearFilters = () => {
    setSearchQuery('')
    setCategoryFilter('ALL')
    setProficiencyFilter('ALL')
  }

  const handleSaveSkill = async (formValues) => {
    setIsSaving(true)
    setModalApiError('')
    try {
      if (formModalState?.mode === 'edit' && formModalState.skill) {
        const res = await updateSkill(formModalState.skill.id, formValues)
        setFeedbackBanner(res.message || `Updated "${formValues.name.trim()}".`)
      } else {
        const res = await createSkill(formValues)
        setFeedbackBanner(res.message || `Added "${formValues.name.trim()}".`)
      }
      setFormModalState(null)
      await fetchSkills()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setModalApiError(normalized.message || 'Failed to save skill.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingSkill) return
    const targetName = deletingSkill.name
    const targetId = deletingSkill.id
    try {
      const res = await deleteSkill(targetId)
      setDeletingSkill(null)
      setFeedbackBanner(res.message || `Deleted "${targetName}".`)
      await fetchSkills()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Failed to delete skill.')
      setDeletingSkill(null)
    }
  }

  return (
    <WorkspaceLayout
      title="Skills"
      subtitle="Organize technical skills by category and self-assessed proficiency"
    >
      <div className="space-y-6">
        {loadError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={fetchSkills}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 font-medium text-rose-100 hover:bg-rose-500/25 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}
        {feedbackBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-4 py-3 text-xs text-teal-100"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner('')}
              className="font-mono text-[11px] text-teal-200 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <SkillsOverviewSection
          overview={analytics.overview}
          isLoading={isLoading}
          onAddSkill={() => {
            setModalApiError('')
            setFormModalState({ mode: 'add' })
          }}
          onRefresh={fetchSkills}
        />

        <SkillsVisualizationSection
          categoryDistribution={analytics.categoryDistribution}
          proficiencyDistribution={analytics.proficiencyDistribution}
          totalSkills={analytics.overview.total}
        />

        {/* Search, Filter & Grouped Skill Cards */}
        <section
          aria-labelledby="skills-catalog-heading"
          className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Categorized Stack
              </p>
              <h2
                id="skills-catalog-heading"
                className="mt-1 text-lg font-semibold text-white"
              >
                Skills by Category
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {filteredSkills.length} of {skills.length}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Search, Filter & Sort Controls */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <label htmlFor="skills-search" className="sr-only">
                Search by skill name
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="skills-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by skill name..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="skills-filter-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="skills-filter-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                {SKILL_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="skills-filter-proficiency" className="sr-only">
                Filter by proficiency
              </label>
              <select
                id="skills-filter-proficiency"
                value={proficiencyFilter}
                onChange={(e) => setProficiencyFilter(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Proficiencies</option>
                {SKILL_PROFICIENCY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="skills-sort-by" className="sr-only">
                Sort skills
              </label>
              <select
                id="skills-sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="alpha">Alphabetical (A–Z)</option>
                <option value="prof_desc">Proficiency (Advanced first)</option>
                <option value="prof_asc">Proficiency (Beginner first)</option>
                <option value="newest">Recently Added</option>
              </select>
            </div>
          </div>

          {/* Empty States vs Grouped Category Sections */}
          {isLoading && skills.length === 0 ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C15] p-10 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
              <span>Loading technical skills from MySQL...</span>
            </div>
          ) : skills.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No technical skills added yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add your core technologies to populate your skills matrix in
                MySQL.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setModalApiError('')
                    setFormModalState({ mode: 'add' })
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Skill</span>
                </button>
              </div>
            </div>
          ) : groupedByCategory.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No skills match your active filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Clear or widen your search query, category, or proficiency
                filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B101C] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white cursor-pointer"
              >
                <FilterX className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {groupedByCategory.map((group) => (
                <div key={group.category} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-slate-300">
                      {group.category}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {group.items.length}{' '}
                      {group.items.length === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((skill) => (
                      <article
                        key={skill.id}
                        className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#080C15] p-4 transition-colors hover:border-white/[0.16]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold text-white">
                              {skill.name}
                            </h4>
                            <div className="flex items-center gap-1.5">
                              {skill.isSample && (
                                <span className="rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                                  Sample
                                </span>
                              )}
                              <span
                                className={`rounded border px-2 py-0.5 font-mono text-[10px] ${proficiencyBadgeClass(
                                  skill.proficiency,
                                )}`}
                              >
                                {skill.proficiency}
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <ProficiencySegments level={skill.proficiency} />
                            <span className="font-mono text-[10px] text-slate-500">
                              Self-assessed
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                          <span className="font-mono text-[10px] text-slate-500">
                            {skill.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setFormModalState({ mode: 'edit', skill })
                              }
                              aria-label={`Edit ${skill.name}`}
                              className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingSkill(skill)}
                              aria-label={`Delete ${skill.name}`}
                              className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {formModalState && (
        <SkillFormModal
          key={formModalState.skill?.id || formModalState.mode}
          mode={formModalState.mode}
          skill={formModalState.skill}
          isSubmitting={isSaving}
          apiError={modalApiError}
          onSave={handleSaveSkill}
          onClose={() => {
            setModalApiError('')
            setFormModalState(null)
          }}
        />
      )}

      {deletingSkill && (
        <DeleteConfirmModal
          title="Delete skill?"
          itemLabel={deletingSkill.name}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingSkill(null)}
        />
      )}
    </WorkspaceLayout>
  )
}
