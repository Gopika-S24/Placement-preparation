import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FilterX,
  FolderGit2,
  Globe,
  LayoutGrid,
  List,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { WorkspaceLayout } from '../layouts/WorkspaceLayout'
import { PROJECT_STATUSES } from '../data/projectsSeedData'
import { normalizeApiError } from '../services/api'
import {
  computeProjectsOverview,
  createProject,
  deleteProject,
  listProjects,
  updateProject,
} from '../services/projectService'
import { ProjectOverviewSection } from '../components/projects/ProjectOverviewSection'
import { ProjectFormModal } from '../components/projects/ProjectFormModal'
import { ProjectDetailModal } from '../components/projects/ProjectDetailModal'
import { DeleteConfirmModal } from '../components/ui/DeleteConfirmModal'

function statusBadgeClass(status) {
  if (status === 'Completed') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (status === 'In Progress') {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  if (status === 'On Hold') {
    return 'border-amber-400/35 bg-amber-400/10 text-amber-300'
  }
  return 'border-white/[0.12] bg-white/[0.04] text-slate-300'
}

export function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [modalApiError, setModalApiError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [techFilter, setTechFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('newest')
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'list'

  const [formModalState, setFormModalState] = useState(null)
  const [viewingProject, setViewingProject] = useState(null)
  const [deletingProject, setDeletingProject] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')

  const fetchProjects = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const res = await listProjects()
      setProjects(res.items)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Unable to load projects from server.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const overview = useMemo(
    () => computeProjectsOverview(projects),
    [projects],
  )

  const availableTechnologies = useMemo(() => {
    const set = new Set()
    for (const project of projects) {
      for (const tech of project.technologies || []) {
        if (tech.trim()) set.add(tech.trim())
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [projects])

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const matches = projects.filter((project) => {
      if (query) {
        const titleHit = project.title.toLowerCase().includes(query)
        const descHit = project.description.toLowerCase().includes(query)
        const techHit = (project.technologies || []).some((t) =>
          t.toLowerCase().includes(query),
        )
        if (!titleHit && !descHit && !techHit) return false
      }

      if (statusFilter !== 'ALL' && project.status !== statusFilter) {
        return false
      }

      if (
        techFilter !== 'ALL' &&
        !(project.technologies || []).some(
          (t) => t.toLowerCase() === techFilter.toLowerCase(),
        )
      ) {
        return false
      }

      return true
    })

    return [...matches].sort((a, b) => {
      if (sortBy === 'oldest') {
        return (a.createdAt || '').localeCompare(b.createdAt || '')
      }
      if (sortBy === 'alpha') {
        return a.title.localeCompare(b.title)
      }
      return (b.createdAt || '').localeCompare(a.createdAt || '')
    })
  }, [projects, searchQuery, statusFilter, techFilter, sortBy])

  const hasActiveFilters = Boolean(
    searchQuery.trim() || statusFilter !== 'ALL' || techFilter !== 'ALL',
  )

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('ALL')
    setTechFilter('ALL')
  }

  const handleSaveProject = async (formValues) => {
    setIsSaving(true)
    setModalApiError('')
    try {
      if (formModalState?.mode === 'edit' && formModalState.project) {
        const res = await updateProject(formModalState.project.id, formValues)
        setFeedbackBanner(res.message || `Updated "${formValues.title.trim()}" in MySQL.`)
      } else {
        const res = await createProject(formValues)
        setFeedbackBanner(res.message || `Added "${formValues.title.trim()}" to MySQL.`)
      }
      setFormModalState(null)
      await fetchProjects()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setModalApiError(normalized.message || 'Failed to save project.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingProject) return
    const targetTitle = deletingProject.title
    const targetId = deletingProject.id
    try {
      const res = await deleteProject(targetId)
      if (viewingProject?.id === targetId) {
        setViewingProject(null)
      }
      setDeletingProject(null)
      setFeedbackBanner(res.message || `Deleted "${targetTitle}".`)
      await fetchProjects()
    } catch (err) {
      const normalized = normalizeApiError(err)
      setLoadError(normalized.message || 'Failed to delete project.')
      setDeletingProject(null)
    }
  }

  return (
    <WorkspaceLayout
      title="Projects"
      subtitle="Build and showcase your engineering portfolio backed by Flask and MySQL"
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
              onClick={fetchProjects}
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

        <ProjectOverviewSection
          overview={overview}
          isLoading={isLoading}
          onAddProject={() => {
            setModalApiError('')
            setFormModalState({ mode: 'add' })
          }}
          onRefresh={fetchProjects}
        />

        {/* Controls & Portfolio Cards */}
        <section
          aria-labelledby="projects-portfolio-heading"
          className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                Engineering Showcase
              </p>
              <h2
                id="projects-portfolio-heading"
                className="mt-1 text-lg font-semibold text-white"
              >
                Project Portfolio
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Showing {filteredProjects.length} of {projects.length}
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

              {/* Grid / List View Switcher */}
              <div
                role="group"
                aria-label="Project layout view"
                className="inline-flex rounded-lg border border-white/[0.1] bg-[#080C15] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Search, Filter & Sort Toolbar */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative sm:col-span-2 lg:col-span-5">
              <label htmlFor="projects-search" className="sr-only">
                Search projects by title, description, or technology
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="projects-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, description, or technology..."
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="projects-filter-status" className="sr-only">
                Filter by project status
              </label>
              <select
                id="projects-filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="projects-filter-tech" className="sr-only">
                Filter by technology
              </label>
              <select
                id="projects-filter-tech"
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="ALL">All Technologies</option>
                {availableTechnologies.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="projects-sort-by" className="sr-only">
                Sort projects
              </label>
              <select
                id="projects-sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-md border border-white/[0.12] bg-[#070A10] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="alpha">Alphabetical (A–Z)</option>
              </select>
            </div>
          </div>

          {/* Empty States vs Cards */}
          {isLoading && projects.length === 0 ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C15] p-10 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
              <span>Loading projects from MySQL...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No projects added yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add your first engineering project to showcase your technical
                work in MySQL.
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
                  <span>Add Project</span>
                </button>
              </div>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.12] bg-[#080C15] p-10 text-center">
              <p className="text-sm font-medium text-white">
                No projects match your current filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try adjusting your search query, status, or technology filter.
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
            <div
              className={`mt-6 ${
                viewMode === 'grid'
                  ? 'grid gap-4 md:grid-cols-2 xl:grid-cols-3'
                  : 'space-y-3'
              }`}
            >
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className={`flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#080C15] p-5 transition-colors hover:border-white/[0.16] ${
                    viewMode === 'list' ? 'sm:flex-row sm:items-center sm:gap-6' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] ${statusBadgeClass(
                            project.status,
                          )}`}
                        >
                          {project.status}
                        </span>
                        {project.isSample && (
                          <span className="rounded border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                            Sample
                          </span>
                        )}
                      </div>
                      {(project.startDate || project.completionDate) && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 tabular-nums">
                          <Calendar className="h-3 w-3" />
                          {project.completionDate
                            ? `Done ${project.completionDate}`
                            : `Started ${project.startDate}`}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-base font-semibold tracking-tight text-white">
                      <button
                        type="button"
                        onClick={() => setViewingProject(project)}
                        className="text-left hover:text-[#60A5FA] cursor-pointer"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {project.description}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {(project.technologies || []).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5 ${
                      viewMode === 'list'
                        ? 'sm:mt-0 sm:shrink-0 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 text-[11px]">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-slate-300 hover:text-[#60A5FA]"
                        >
                          <FolderGit2 className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                          <ExternalLink className="h-3 w-3 opacity-70" />
                        </a>
                      )}
                      {project.deploymentUrl && (
                        <a
                          href={project.deploymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#14B8A6] hover:text-teal-300"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          <span>Live</span>
                          <ExternalLink className="h-3 w-3 opacity-70" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingProject(project)}
                        aria-label={`View ${project.title}`}
                        className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFormModalState({ mode: 'edit', project })
                        }
                        aria-label={`Edit ${project.title}`}
                        className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:border-[#3B82F6]/50 hover:text-white cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProject(project)}
                        aria-label={`Delete ${project.title}`}
                        className="rounded-md border border-white/[0.1] bg-[#0B101C] p-1.5 text-slate-300 hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {formModalState && (
        <ProjectFormModal
          key={formModalState.project?.id || formModalState.mode}
          mode={formModalState.mode}
          project={formModalState.project}
          isSubmitting={isSaving}
          apiError={modalApiError}
          onSave={handleSaveProject}
          onClose={() => {
            setModalApiError('')
            setFormModalState(null)
          }}
        />
      )}

      {viewingProject && (
        <ProjectDetailModal
          project={viewingProject}
          onClose={() => setViewingProject(null)}
          onEdit={(proj) => {
            setViewingProject(null)
            setModalApiError('')
            setFormModalState({ mode: 'edit', project: proj })
          }}
          onDelete={(proj) => setDeletingProject(proj)}
        />
      )}

      {deletingProject && (
        <DeleteConfirmModal
          title="Delete project?"
          itemLabel={deletingProject.title}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingProject(null)}
        />
      )}
    </WorkspaceLayout>
  )
}
