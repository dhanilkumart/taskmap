import { Fragment, useEffect, useState, type DragEvent, type FormEvent } from 'react'
import { ArrowRight, Calendar, GripVertical, ListTodo, Trash2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  createBoardTask,
  deleteBoardTask,
  fetchScrum,
  moveBoardTask,
  type ScrumColumn,
  type ScrumPayload,
  type ScrumTask,
} from '../lib/api'
import { Badge } from '../components/ui/Badge'

type DragState = {
  taskId: string
}

type DropState = {
  columnId: string
  index: number
}

function tagTone(tone: string) {
  if (tone === 'blue') return 'blue'
  if (tone === 'pink') return 'pink'
  if (tone === 'dark') return 'dark'
  if (tone === 'amber') return 'amber'
  if (tone === 'violet') return 'violet'
  if (tone === 'sky') return 'sky'
  return 'muted'
}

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

function DropZone({
  active,
  onDragOver,
  onDrop,
}: {
  active: boolean
  onDragOver: (event: DragEvent<HTMLDivElement>) => void
  onDrop: (event: DragEvent<HTMLDivElement>) => void
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`rounded-full transition-all ${active ? 'h-8 bg-blue-100/80 dark:bg-blue-950/40' : 'h-3 bg-transparent'}`}
    >
      <div
        className={`mx-auto h-full w-full rounded-full border-2 border-dashed ${
          active ? 'border-blue-500' : 'border-transparent'
        }`}
      />
    </div>
  )
}

function TaskCard({
  task,
  dragging,
  onDragStart,
  onDragEnd,
  onDelete,
}: {
  task: ScrumTask
  dragging: boolean
  onDragStart: (event: DragEvent<HTMLElement>) => void
  onDragEnd: () => void
  onDelete: (task: ScrumTask) => void
}) {
  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`rounded-2xl border p-4 transition ${dragging ? 'scale-[0.98] opacity-50' : 'cursor-grab active:cursor-grabbing'}`}
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ background: 'var(--surface-muted)' }}
            title="Drag to move"
          >
            <GripVertical className="h-4 w-4 text-[var(--muted)]" />
          </span>
          <Badge tone={tagTone(task.tagTone)}>{task.tag}</Badge>
        </div>
        {task.dot ? (
          <span className={`mt-1 h-2.5 w-2.5 rounded-full ${task.dot === 'red' ? 'bg-red-500' : 'bg-blue-500'}`} />
        ) : null}
      </div>

      <h3 className="text-sm font-semibold leading-snug">{task.title}</h3>

      <div className="mt-4 flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
          {task.footerIcon === 'calendar' ? (
            <Calendar className="h-3.5 w-3.5" />
          ) : (
            <ListTodo className="h-3.5 w-3.5" />
          )}
          {task.footer}
        </span>

        {task.assignees.length > 0 ? (
          <div className="flex -space-x-2">
            {task.assignees.map((src, index) => (
              <img
                key={index}
                src={src}
                alt=""
                className="h-7 w-7 rounded-full border-2 object-cover"
                style={{ borderColor: 'var(--surface)' }}
              />
            ))}
          </div>
        ) : (
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold"
            style={{ background: 'var(--surface-muted)', color: 'var(--muted)' }}
            title="Unassigned"
          >
            U
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-end">
        <button
          type="button"
          onClick={() => onDelete(task)}
          className="rounded-full bg-[var(--surface-muted)] p-1.5 text-red-500 hover:text-red-600"
          title="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}

export function ScrumBoardPage() {
  const { projectId = '' } = useParams()
  const [data, setData] = useState<ScrumPayload | null>(null)
  const [columns, setColumns] = useState<ScrumColumn[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [dropState, setDropState] = useState<DropState | null>(null)
  const [draft, setDraft] = useState({
    title: '',
    tag: 'TASK',
    columnId: 'backlog',
    footer: '',
  })

  const load = async () => {
    const payload = await fetchScrum(projectId)
    setData(payload)
    setColumns(payload?.columns ?? [])
    if (payload?.columns.length) {
      setDraft((current) => ({
        ...current,
        columnId: payload.columns.some((column) => column.id === current.columnId)
          ? current.columnId
          : payload.columns[0].id,
      }))
    }
    return payload
  }

  useEffect(() => {
    setLoading(true)
    void fetchScrum(projectId).then((payload) => {
      setData(payload)
      setColumns(payload?.columns ?? [])
      if (payload?.columns.length) {
        setDraft((current) => ({
          ...current,
          columnId: payload.columns.some((column) => column.id === current.columnId)
            ? current.columnId
            : payload.columns[0].id,
        }))
      }
      setLoading(false)
    })
  }, [projectId])

  if (loading) {
    return <div className="text-[var(--muted)]">Loading...</div>
  }

  if (!data) {
    return (
      <section
        className="rounded-[var(--radius-card)] border border-dashed p-8 text-sm text-[var(--muted)]"
        style={{ borderColor: 'var(--border)' }}
      >
        This board is no longer available. Open the <Link to="/projects" className="font-semibold text-blue-600 dark:text-blue-400">Projects</Link> page to choose another project.
      </section>
    )
  }

  const onCreateTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.title.trim()) return

    setBusy(true)
    try {
      await createBoardTask(projectId, {
        title: draft.title.trim(),
        columnId: draft.columnId,
        tag: draft.tag.trim().toUpperCase() || 'TASK',
        tagTone: 'blue',
        footer: draft.footer.trim() || 'No due date set',
      })
      setDraft((current) => ({ ...current, title: '', footer: '' }))
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onDelete = async (task: ScrumTask) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return

    setBusy(true)
    try {
      await deleteBoardTask(task.id)
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onDropAt = async (columnId: string, index: number) => {
    if (!dragState) return

    setBusy(true)
    try {
      const next = await moveBoardTask(projectId, dragState.taskId, columnId, index)
      if (next) {
        setData(next)
        setColumns(next.columns)
      }
    } finally {
      setBusy(false)
      setDragState(null)
      setDropState(null)
    }
  }

  return (
    <div className="mx-auto max-w-[1800px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">{data.project.client}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{data.project.name}</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {data.project.subtitle}. Drag tasks left or right across stages and reorder them top to bottom within any lane.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex -space-x-3">
            {data.project.team.slice(0, 5).map((src, index) => (
              <img
                key={index}
                src={src}
                alt=""
                className="h-10 w-10 rounded-full border-2 object-cover"
                style={{ borderColor: 'var(--bg)' }}
              />
            ))}
          </div>
          <Link
            to={`/project/${projectId}/overview`}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--pill-active-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--pill-active-fg)]"
          >
            Open overview
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <SummaryCard label="All tasks" value={data.summary.total} />
        <SummaryCard label="Backlog" value={data.summary.backlog} />
        <SummaryCard label="Ready" value={data.summary.ready} />
        <SummaryCard label="In progress" value={data.summary.inProgress} />
        <SummaryCard label="Review" value={data.summary.review} />
        <SummaryCard label="Done" value={data.summary.done} />
      </div>

      <section
        className="rounded-[var(--radius-card)] border p-6"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Add a board task</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Create work items here, then drag them between lanes as the sprint moves forward.</p>
        </div>

        <form onSubmit={onCreateTask} className="grid gap-4 lg:grid-cols-[1.1fr_2fr_1.4fr_auto]">
          <select
            value={draft.columnId}
            onChange={(event) => setDraft((current) => ({ ...current, columnId: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            {columns.map((column) => (
              <option key={column.id} value={column.id}>
                {column.title}
              </option>
            ))}
          </select>
          <input
            value={draft.title}
            onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
            placeholder="Task title"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <div className="grid gap-4 sm:grid-cols-2">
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
              className="rounded-2xl border px-4 py-3 text-sm outline-none"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-2xl bg-[var(--pill-active-bg)] px-5 py-3 text-sm font-semibold text-[var(--pill-active-fg)]"
          >
            Add task
          </button>
        </form>
      </section>

      <div className="flex gap-5 overflow-x-auto pb-4">
        {columns.map((column) => (
          <section key={column.id} className="w-[300px] shrink-0">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold">{column.title}</h2>
                <span
                  className="flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold"
                  style={{ background: 'var(--surface-muted)', color: 'var(--muted)' }}
                >
                  {column.tasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDraft((current) => ({ ...current, columnId: column.id }))}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  draft.columnId === column.id
                    ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                    : 'bg-[var(--surface-muted)] text-[var(--muted)]'
                }`}
              >
                {draft.columnId === column.id ? 'Default stage' : 'Use for new task'}
              </button>
            </div>

            <div
              className="rounded-[var(--radius-card)] border p-3"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            >
              <DropZone
                active={dropState?.columnId === column.id && dropState.index === 0}
                onDragOver={(event) => {
                  event.preventDefault()
                  if (!dragState) return
                  setDropState({ columnId: column.id, index: 0 })
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  void onDropAt(column.id, 0)
                }}
              />

              <div className="space-y-3">
                {column.tasks.map((task, index) => (
                  <Fragment key={task.id}>
                    <TaskCard
                      task={task}
                      dragging={dragState?.taskId === task.id}
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = 'move'
                        event.dataTransfer.setData('text/plain', task.id)
                        setDragState({ taskId: task.id })
                        setDropState({ columnId: column.id, index })
                      }}
                      onDragEnd={() => {
                        setDragState(null)
                        setDropState(null)
                      }}
                      onDelete={onDelete}
                    />

                    <DropZone
                      active={dropState?.columnId === column.id && dropState.index === index + 1}
                      onDragOver={(event) => {
                        event.preventDefault()
                        if (!dragState) return
                        setDropState({ columnId: column.id, index: index + 1 })
                      }}
                      onDrop={(event) => {
                        event.preventDefault()
                        void onDropAt(column.id, index + 1)
                      }}
                    />
                  </Fragment>
                ))}
              </div>

              {column.tasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--muted)]">
                  Drop a task here or add one using the board composer above.
                </p>
              ) : null}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
