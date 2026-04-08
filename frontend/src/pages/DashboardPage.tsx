import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  TimerReset,
} from 'lucide-react'
import {
  addMyTask,
  fetchDashboard,
  toggleMyTask,
  type DashboardPayload,
  type ProjectCard,
  type TaskListItem,
} from '../lib/api'
import { Badge } from '../components/ui/Badge'

const statConfig = [
  { key: 'totalProjects' as const, label: 'Total projects', icon: FolderKanban },
  { key: 'activeProjects' as const, label: 'Active', icon: ClipboardList },
  { key: 'atRiskProjects' as const, label: 'At risk', icon: AlertCircle },
  { key: 'completedProjects' as const, label: 'Completed', icon: CheckCircle2 },
  { key: 'openTasks' as const, label: 'Open tasks', icon: TimerReset },
  { key: 'dueSoon' as const, label: 'Due soon', icon: Calendar },
]

function ProjectCardItem({ project }: { project: ProjectCard }) {
  return (
    <article
      className="flex flex-col rounded-[var(--radius-card)] border p-5"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="rounded-[var(--radius-card)] p-4" style={{ background: project.heroGradient }}>
        <div className="flex flex-wrap gap-2">
          <Badge tone={project.categoryColor}>{project.category}</Badge>
          <Badge tone={project.statusTone}>{project.status}</Badge>
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">{project.name}</h2>
        <p className="mt-1 text-sm text-slate-700">{project.client}</p>
      </div>

      <div className="mt-5 flex items-center justify-between text-sm">
        <span className="text-[var(--muted)]">Progress</span>
        <span className="font-semibold">{project.progress}%</span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
        <div className="h-full rounded-full bg-blue-500" style={{ width: `${project.progress}%` }} />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <div className="flex -space-x-2">
          {project.team.slice(0, 4).map((src, index) => (
            <img
              key={index}
              src={src}
              alt=""
              className="h-9 w-9 rounded-full border-2 object-cover"
              style={{ borderColor: 'var(--surface)' }}
            />
          ))}
        </div>
        <div className="text-right text-sm">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Deadline</p>
          <p className="font-semibold">{project.deadline}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          to={`/project/${project.id}/overview`}
          className="inline-flex items-center rounded-full bg-[var(--pill-active-bg)] px-4 py-2 text-sm font-semibold text-[var(--pill-active-fg)]"
        >
          Overview
        </Link>
        <Link
          to={`/project/${project.id}/scrum`}
          className="inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold"
          style={{ borderColor: 'var(--border)' }}
        >
          Open board
        </Link>
      </div>
    </article>
  )
}

function FocusTaskItem({ task }: { task: TaskListItem }) {
  return (
    <li className="rounded-[var(--radius-card)] border p-4" style={{ borderColor: 'var(--border)' }}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={task.tagTone}>{task.tag}</Badge>
        <span className="text-xs font-semibold text-[var(--muted)]">{task.projectName}</span>
      </div>
      <p className="mt-3 font-semibold">{task.title}</p>
      <p className="mt-1 text-sm text-[var(--muted)]">
        {task.columnTitle} / {task.footer}
      </p>
      <div className="mt-4 flex items-center justify-between">
        {task.assignees.length > 0 ? (
          <div className="flex -space-x-2">
            {task.assignees.slice(0, 3).map((assignee) => (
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
        <Link to={`/project/${task.projectId}/scrum`} className="text-sm font-semibold text-blue-600 dark:text-blue-400">
          Open
        </Link>
      </div>
    </li>
  )
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null)
  const [busy, setBusy] = useState(false)
  const [taskDraft, setTaskDraft] = useState('')

  const load = () => fetchDashboard().then(setData)

  useEffect(() => {
    void fetchDashboard().then(setData)
  }, [])

  if (!data) {
    return <div className="text-[var(--muted)]">Loading...</div>
  }

  const activePersonalTasks = data.myTasks.filter((task) => !task.done).length

  const onCreatePersonalTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!taskDraft.trim()) return

    setBusy(true)
    try {
      await addMyTask(taskDraft.trim())
      setTaskDraft('')
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onToggleTask = async (id: string, done: boolean) => {
    setBusy(true)
    try {
      await toggleMyTask(id, !done)
      await load()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {statConfig.map((stat) => {
          const Icon = stat.icon
          const value = data.stats[stat.key]
          return (
            <section
              key={stat.key}
              className="rounded-[var(--radius-card)] border p-4"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <Icon className="h-5 w-5 text-[var(--muted)]" />
                <span className="text-2xl font-bold tabular-nums">{value}</span>
              </div>
              <p className="text-sm font-medium text-[var(--muted)]">{stat.label}</p>
            </section>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Active projects</h2>
            <Link to="/projects" className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              Manage projects
            </Link>
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            {data.projects.length > 0 ? (
              data.projects.map((project) => <ProjectCardItem key={project.id} project={project} />)
            ) : (
              <div
                className="rounded-[var(--radius-card)] border border-dashed p-6 text-sm text-[var(--muted)] xl:col-span-2"
                style={{ borderColor: 'var(--border)' }}
              >
                No projects yet. Create one from the Projects page to start tracking delivery.
              </div>
            )}
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <section
            className="rounded-[var(--radius-card)] border p-5"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Upcoming meetings</h2>
              <span className="text-sm text-[var(--muted)]">{data.meetings.length} scheduled</span>
            </div>
            <ul className="space-y-4">
              {data.meetings.length > 0 ? (
                data.meetings.map((meeting) => (
                  <li key={meeting.id} className="flex gap-3">
                    <span className="w-14 shrink-0 text-xs font-bold text-[var(--muted)]">{meeting.day}</span>
                    <div>
                      <p className="font-medium leading-tight">{meeting.title}</p>
                      <p className="text-sm text-[var(--muted)]">
                        {meeting.projectName} / {meeting.time}
                      </p>
                    </div>
                  </li>
                ))
              ) : (
                <li className="text-sm text-[var(--muted)]">No upcoming meetings scheduled yet.</li>
              )}
            </ul>
          </section>

          <section
            className="rounded-[var(--radius-card)] border p-5"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">My follow-up list</h2>
              <span className="text-sm text-[var(--muted)]">{activePersonalTasks} active</span>
            </div>

            <form onSubmit={onCreatePersonalTask} className="mb-4 flex gap-2">
              <input
                value={taskDraft}
                onChange={(event) => setTaskDraft(event.target.value)}
                placeholder="Add a personal follow-up"
                className="min-w-0 flex-1 rounded-full border px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[var(--pill-active-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--pill-active-fg)]"
              >
                Add
              </button>
            </form>

            <ul className="space-y-3">
              {data.myTasks.length > 0 ? (
                data.myTasks.map((task) => (
                  <li key={task.id} className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id, task.done)}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        task.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-[var(--border)]'
                      }`}
                    >
                      {task.done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                    </button>
                    <span className={task.done ? 'text-[var(--muted)] line-through' : ''}>{task.label}</span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-[var(--muted)]">No personal follow-ups yet.</li>
              )}
            </ul>
          </section>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section
          className="rounded-[var(--radius-card)] border p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Task focus</h2>
            <Link to="/tasks" className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              Open task tracker
            </Link>
          </div>
          <ul className="grid gap-4 md:grid-cols-2">
            {data.focusTasks.length > 0 ? (
              data.focusTasks.map((task) => <FocusTaskItem key={task.id} task={task} />)
            ) : (
              <li
                className="rounded-[var(--radius-card)] border border-dashed p-6 text-sm text-[var(--muted)] md:col-span-2"
                style={{ borderColor: 'var(--border)' }}
              >
                No active board work yet. Add tasks from the task tracker or a project board.
              </li>
            )}
          </ul>
        </section>

        <section
          className="rounded-[var(--radius-card)] border p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h2 className="mb-5 text-lg font-semibold">Recent activity</h2>
          <ul className="relative space-y-6 pl-2">
            <div className="absolute bottom-2 left-[7px] top-2 w-px bg-[var(--border)]" aria-hidden />
            {data.recentActivity.length > 0 ? (
              data.recentActivity.map((item) => (
                <li key={item.id} className="relative flex gap-4 pl-6">
                  <span
                    className={`absolute left-0 top-1.5 h-3 w-3 rounded-full ring-4 ring-[var(--surface)] ${
                      item.dot === 'red'
                        ? 'bg-red-500'
                        : item.dot === 'sky'
                          ? 'bg-sky-400'
                          : 'bg-blue-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-semibold">{item.user}</span>{' '}
                      <span className="text-[var(--muted)]">{item.action}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">{item.time}</p>
                  </div>
                </li>
              ))
            ) : (
              <li className="relative pl-6 text-sm text-[var(--muted)]">No recent workspace updates yet.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  )
}
