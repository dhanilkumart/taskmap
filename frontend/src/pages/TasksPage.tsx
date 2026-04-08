import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import {
  createBoardTask,
  deleteBoardTask,
  fetchTasks,
  moveBoardTask,
  type TaskIndexPayload,
  type TaskListItem,
} from '../lib/api'
import { Badge } from '../components/ui/Badge'

const stageOptions = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'todo', label: 'Ready' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
]

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="rounded-[var(--radius-card)] border p-4"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-[var(--muted)]">{label}</p>
    </div>
  )
}

function TaskRow({
  task,
  onMove,
  onDelete,
}: {
  task: TaskListItem
  onMove: (task: TaskListItem, columnId: string) => void
  onDelete: (task: TaskListItem) => void
}) {
  return (
    <article
      className="rounded-[var(--radius-card)] border p-4"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone={task.tagTone}>{task.tag}</Badge>
            <Badge tone={task.columnId === 'done' ? 'success' : task.columnId === 'review' ? 'info' : 'muted'}>
              {task.columnTitle}
            </Badge>
          </div>
          <h2 className="mt-3 font-semibold">{task.title}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {task.projectName} / {task.footer}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(task)}
          className="rounded-full bg-[var(--surface-muted)] p-2 text-red-500"
          title="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        {task.assignees.length > 0 ? (
          <div className="flex -space-x-2">
            {task.assignees.map((assignee) => (
              <img
                key={assignee.id}
                src={assignee.avatar}
                alt=""
                className="h-8 w-8 rounded-full border-2 object-cover"
                style={{ borderColor: 'var(--surface)' }}
              />
            ))}
          </div>
        ) : (
          <span className="text-xs font-semibold text-[var(--muted)]">Unassigned</span>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={task.columnId}
            onChange={(event) => onMove(task, event.target.value)}
            className="rounded-full border px-4 py-2 text-sm font-semibold outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            {stageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Link to={`/project/${task.projectId}/scrum`} className="text-sm font-semibold text-blue-600 dark:text-blue-400">
            Open board
          </Link>
        </div>
      </div>
    </article>
  )
}

export function TasksPage() {
  const [payload, setPayload] = useState<TaskIndexPayload | null>(null)
  const [busy, setBusy] = useState(false)
  const [projectFilter, setProjectFilter] = useState('all')
  const [columnFilter, setColumnFilter] = useState('all')
  const [draft, setDraft] = useState({
    projectId: '',
    title: '',
    columnId: 'todo',
    tag: 'TASK',
    footer: '',
  })

  const load = () =>
    fetchTasks().then((nextPayload) => {
      setPayload(nextPayload)
      if (!draft.projectId && nextPayload.projects[0]) {
        setDraft((current) => ({ ...current, projectId: nextPayload.projects[0].id }))
      }
    })

  useEffect(() => {
    void fetchTasks().then((nextPayload) => {
      setPayload(nextPayload)
      if (nextPayload.projects[0]) {
        setDraft((current) => ({
          ...current,
          projectId: current.projectId || nextPayload.projects[0].id,
        }))
      }
    })
  }, [])

  const filteredTasks = useMemo(() => {
    if (!payload) return []
    return payload.tasks.filter((task) => {
      if (projectFilter !== 'all' && task.projectId !== projectFilter) return false
      if (columnFilter !== 'all' && task.columnId !== columnFilter) return false
      return true
    })
  }, [columnFilter, payload, projectFilter])

  if (!payload) {
    return <div className="text-[var(--muted)]">Loading...</div>
  }

  const hasProjects = payload.projects.length > 0

  const onCreateTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.projectId || !draft.title.trim()) return

    setBusy(true)
    try {
      await createBoardTask(draft.projectId, {
        title: draft.title.trim(),
        columnId: draft.columnId,
        tag: draft.tag.trim().toUpperCase() || 'TASK',
        footer: draft.footer.trim() || 'No due date set',
      })
      setDraft((current) => ({ ...current, title: '', footer: '' }))
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onMoveTask = async (task: TaskListItem, columnId: string) => {
    setBusy(true)
    try {
      await moveBoardTask(task.projectId, task.id, columnId, Number.MAX_SAFE_INTEGER)
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onDeleteTask = async (task: TaskListItem) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return

    setBusy(true)
    try {
      await deleteBoardTask(task.id)
      await load()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <SummaryCard label="All tasks" value={payload.summary.total} />
        <SummaryCard label="Backlog" value={payload.summary.backlog} />
        <SummaryCard label="Ready" value={payload.summary.ready} />
        <SummaryCard label="In progress" value={payload.summary.inProgress} />
        <SummaryCard label="Review" value={payload.summary.review} />
        <SummaryCard label="Done" value={payload.summary.done} />
      </div>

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
            <h2 className="text-xl font-semibold">Add a task</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Create a task directly into the right project and stage.</p>
          </div>
        </div>

        {hasProjects ? (
          <form onSubmit={onCreateTask} className="grid gap-4 lg:grid-cols-5">
            <select
              value={draft.projectId}
              onChange={(event) => setDraft((current) => ({ ...current, projectId: event.target.value }))}
              className="rounded-2xl border px-4 py-3 text-sm outline-none"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            >
              {payload.projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <input
              value={draft.title}
              onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
              placeholder="Task title"
              className="rounded-2xl border px-4 py-3 text-sm outline-none lg:col-span-2"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            />
            <select
              value={draft.columnId}
              onChange={(event) => setDraft((current) => ({ ...current, columnId: event.target.value }))}
              className="rounded-2xl border px-4 py-3 text-sm outline-none"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            >
              {stageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <input
              value={draft.tag}
              onChange={(event) => setDraft((current) => ({ ...current, tag: event.target.value }))}
              placeholder="Tag"
              className="rounded-2xl border px-4 py-3 text-sm outline-none"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            />
            <input
              value={draft.footer}
              onChange={(event) => setDraft((current) => ({ ...current, footer: event.target.value }))}
              placeholder="Due date or note"
              className="rounded-2xl border px-4 py-3 text-sm outline-none lg:col-span-4"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--pill-active-bg)] px-5 py-3 text-sm font-semibold text-[var(--pill-active-fg)]"
            >
              <Plus className="h-4 w-4" />
              Add task
            </button>
          </form>
        ) : (
          <div
            className="rounded-[var(--radius-card)] border border-dashed p-6 text-sm text-[var(--muted)]"
            style={{ borderColor: 'var(--border)' }}
          >
            Create a project first before adding tasks to the workspace.
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          className="rounded-full border px-4 py-2 text-sm font-semibold outline-none"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
        >
          <option value="all">All projects</option>
          {payload.projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <select
          value={columnFilter}
          onChange={(event) => setColumnFilter(event.target.value)}
          className="rounded-full border px-4 py-2 text-sm font-semibold outline-none"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
        >
          <option value="all">All stages</option>
          {stageOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => <TaskRow key={task.id} task={task} onMove={onMoveTask} onDelete={onDeleteTask} />)
        ) : (
          <div
            className="rounded-[var(--radius-card)] border border-dashed p-6 text-sm text-[var(--muted)]"
            style={{ borderColor: 'var(--border)' }}
          >
            No tasks match the current filters.
          </div>
        )}
      </div>

      {!hasProjects ? (
        <div className="text-sm text-[var(--muted)]">
          Need a starting point? Use the <Link to="/projects" className="font-semibold text-blue-600 dark:text-blue-400">Projects</Link> page to create your first project.
        </div>
      ) : null}
    </div>
  )
}
