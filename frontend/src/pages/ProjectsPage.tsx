import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
  type ProjectCard,
} from '../lib/api'
import { Badge } from '../components/ui/Badge'

type Filter = 'All' | 'Active' | 'At Risk' | 'Done'

function toDisplayDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return ''

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectCard[]>([])
  const [filter, setFilter] = useState<Filter>('All')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState({
    name: '',
    client: '',
    category: 'PRODUCT',
    priority: 'Medium',
    deadline: '',
    description: '',
  })

  const load = () => fetchProjects().then(setProjects)

  useEffect(() => {
    void fetchProjects().then(setProjects)
  }, [])

  const filteredProjects = useMemo(() => {
    if (filter === 'All') return projects
    if (filter === 'Active') return projects.filter((project) => project.status === 'ON TRACK' || project.status === 'PAUSED')
    if (filter === 'At Risk') return projects.filter((project) => project.status === 'AT RISK')
    return projects.filter((project) => project.status === 'DONE')
  }, [filter, projects])

  const onCreateProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.name.trim() || !draft.client.trim() || !draft.deadline) return

    setBusy(true)
    try {
      await createProject({
        name: draft.name.trim(),
        client: draft.client.trim(),
        category: draft.category,
        priority: draft.priority,
        deadline: toDisplayDate(draft.deadline),
        description: draft.description.trim(),
      })
      setDraft({
        name: '',
        client: '',
        category: 'PRODUCT',
        priority: 'Medium',
        deadline: '',
        description: '',
      })
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onDeleteProject = async (project: ProjectCard) => {
    if (!window.confirm(`Delete "${project.name}"?`)) return

    setBusy(true)
    try {
      await deleteProject(project.id)
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onAdvanceProject = async (project: ProjectCard) => {
    setBusy(true)
    try {
      await updateProject(project.id, { progress: Math.min(project.progress + 10, 100) })
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onStatusChange = async (project: ProjectCard, status: string) => {
    setBusy(true)
    try {
      await updateProject(project.id, { status: status as 'ON TRACK' | 'AT RISK' | 'PAUSED' | 'DONE' })
      await load()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <section
        className="rounded-[var(--radius-card)] border p-6"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Create a project</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Add a new project with a client, category, priority, and target deadline.
            </p>
          </div>
          <span className="rounded-full bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold text-[var(--muted)]">
            {projects.length} projects
          </span>
        </div>

        <form onSubmit={onCreateProject} className="grid gap-4 lg:grid-cols-6">
          <input
            value={draft.name}
            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
            placeholder="Project name"
            className="rounded-2xl border px-4 py-3 text-sm outline-none lg:col-span-2"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={draft.client}
            onChange={(event) => setDraft((current) => ({ ...current, client: event.target.value }))}
            placeholder="Client"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <select
            value={draft.category}
            onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <option value="PRODUCT">Product</option>
            <option value="PLATFORM">Platform</option>
            <option value="MOBILE">Mobile</option>
            <option value="CONTENT">Content</option>
          </select>
          <select
            value={draft.priority}
            onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
          <input
            type="date"
            value={draft.deadline}
            onChange={(event) => setDraft((current) => ({ ...current, deadline: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <textarea
            value={draft.description}
            onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
            placeholder="Short project description"
            className="min-h-[110px] rounded-2xl border px-4 py-3 text-sm outline-none lg:col-span-5"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--pill-active-bg)] px-5 py-3 text-sm font-semibold text-[var(--pill-active-fg)]"
          >
            <Plus className="h-4 w-4" />
            Add project
          </button>
        </form>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        {(['All', 'Active', 'At Risk', 'Done'] as Filter[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              filter === item
                ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                : 'bg-[var(--surface-muted)] text-[var(--muted)]'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project) => (
            <article
              key={project.id}
              className="rounded-[var(--radius-card)] border p-5"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={project.categoryColor}>{project.category}</Badge>
                    <Badge tone={project.statusTone}>{project.status}</Badge>
                    {project.priority ? <Badge tone={project.priorityTone}>{project.priority}</Badge> : null}
                  </div>
                  <h2 className="mt-4 text-2xl font-bold">{project.name}</h2>
                  <p className="mt-1 text-[var(--muted)]">{project.client}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteProject(project)}
                  className="rounded-full bg-[var(--surface-muted)] p-2 text-red-500"
                  title="Delete project"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Phase</p>
                  <p className="mt-1 font-semibold">{project.phase || 'Planning'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Deadline</p>
                  <p className="mt-1 font-semibold">{project.deadline || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Priority</p>
                  <p className="mt-1 font-semibold">{project.priority || 'Medium'}</p>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Progress</span>
                  <span className="font-semibold">{project.progress}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${project.progress}%` }} />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <select
                  value={project.status}
                  onChange={(event) => void onStatusChange(project, event.target.value)}
                  className="rounded-full border px-4 py-2 text-sm font-semibold outline-none"
                  style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
                >
                  <option value="ON TRACK">On track</option>
                  <option value="AT RISK">At risk</option>
                  <option value="PAUSED">Paused</option>
                  <option value="DONE">Done</option>
                </select>
                <button
                  type="button"
                  onClick={() => void onAdvanceProject(project)}
                  className="rounded-full border px-4 py-2 text-sm font-semibold"
                  style={{ borderColor: 'var(--border)' }}
                >
                  +10% progress
                </button>
                <Link
                  to={`/project/${project.id}/overview`}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--pill-active-bg)] px-4 py-2 text-sm font-semibold text-[var(--pill-active-fg)]"
                >
                  Open
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={`/project/${project.id}/scrum`}
                  className="inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold"
                  style={{ borderColor: 'var(--border)' }}
                >
                  Board
                </Link>
              </div>
            </article>
          ))
        ) : (
          <div
            className="rounded-[var(--radius-card)] border border-dashed p-6 text-sm text-[var(--muted)] xl:col-span-2"
            style={{ borderColor: 'var(--border)' }}
          >
            No projects match this view yet.
          </div>
        )}
      </div>
    </div>
  )
}
