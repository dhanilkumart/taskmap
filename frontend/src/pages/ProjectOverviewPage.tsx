import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, Check, ClipboardList, List, Mail, MapPin, User, Users } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import {
  createMeeting,
  fetchProjectDetail,
  toMeetingDayLabel,
  updateProject,
  type ProjectDetail,
} from '../lib/api'
import { Badge } from '../components/ui/Badge'

const iconMap = {
  list: List,
  clipboard: ClipboardList,
  check: Check,
  users: Users,
}

const statBar: Record<string, string> = {
  neutral: 'bg-neutral-800 dark:bg-neutral-200',
  danger: 'bg-red-500',
  success: 'bg-emerald-500',
  info: 'bg-blue-500',
}

function toInputDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function toDisplayDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function ProjectOverviewPage() {
  const { projectId = '' } = useParams()
  const location = useLocation()
  const [detail, setDetail] = useState<ProjectDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [projectForm, setProjectForm] = useState({
    name: '',
    client: '',
    category: 'PRODUCT',
    status: 'ON TRACK',
    progress: 0,
    phase: '',
    phaseLabel: '',
    priority: 'Medium',
    startDate: '',
    deadline: '',
    leadMemberId: '',
    description: '',
    sprintGoal: '',
    clientTagline: '',
    clientContactName: '',
    clientEmail: '',
    clientHq: '',
  })
  const [meetingForm, setMeetingForm] = useState({
    date: '',
    title: '',
    time: '',
  })

  const load = async () => {
    const payload = await fetchProjectDetail(projectId)
    setDetail(payload)
    setLoading(false)
    return payload
  }

  useEffect(() => {
    setLoading(true)
    void fetchProjectDetail(projectId).then((payload) => {
      setDetail(payload)
      setLoading(false)
    })
  }, [projectId])

  useEffect(() => {
    if (!detail) return

    const leadMemberId =
      detail.teamMembers.find((member) => member.name === detail.lead)?.id ?? detail.availableMembers[0]?.id ?? ''

    setProjectForm({
      name: detail.title,
      client: detail.client.name,
      category: detail.project.category,
      status: detail.project.status,
      progress: detail.phaseProgress,
      phase: detail.project.phase ?? '',
      phaseLabel: detail.phaseLabel,
      priority: detail.project.priority ?? 'Medium',
      startDate: toInputDate(detail.startDate),
      deadline: toInputDate(detail.deadline),
      leadMemberId,
      description: detail.description,
      sprintGoal: detail.sprintGoal,
      clientTagline: detail.client.tagline,
      clientContactName: detail.client.contactName,
      clientEmail: detail.client.email,
      clientHq: detail.client.hq,
    })
  }, [detail])

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.replace('#', '')
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [location.hash])

  if (loading) {
    return <div className="text-[var(--muted)]">Loading...</div>
  }

  if (!detail) {
    return (
      <section
        className="rounded-[var(--radius-card)] border border-dashed p-8 text-sm text-[var(--muted)]"
        style={{ borderColor: 'var(--border)' }}
      >
        This project is no longer available. Open the <Link to="/projects" className="font-semibold text-blue-600 dark:text-blue-400">Projects</Link> page to choose another workspace.
      </section>
    )
  }

  const donut = [
    { name: 'done', value: detail.phaseProgress },
    { name: 'rest', value: 100 - detail.phaseProgress },
  ]

  const scrumPath = `/project/${projectId}/scrum`

  const onSaveProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setBusy(true)
    try {
      await updateProject(projectId, {
        name: projectForm.name,
        client: projectForm.client,
        category: projectForm.category,
        status: projectForm.status as 'ON TRACK' | 'AT RISK' | 'PAUSED' | 'DONE',
        progress: Number(projectForm.progress),
        phase: projectForm.phase,
        phaseLabel: projectForm.phaseLabel,
        priority: projectForm.priority,
        startDate: toDisplayDate(projectForm.startDate),
        start: toDisplayDate(projectForm.startDate),
        deadline: toDisplayDate(projectForm.deadline),
        leadMemberId: projectForm.leadMemberId,
        description: projectForm.description,
        sprintGoal: projectForm.sprintGoal,
        clientTagline: projectForm.clientTagline,
        clientContactName: projectForm.clientContactName,
        clientEmail: projectForm.clientEmail,
        clientHq: projectForm.clientHq,
      })
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onCreateMeeting = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!meetingForm.date || !meetingForm.title.trim() || !meetingForm.time.trim()) return

    setBusy(true)
    try {
      await createMeeting(projectId, {
        day: toMeetingDayLabel(meetingForm.date),
        title: meetingForm.title.trim(),
        time: meetingForm.time.trim(),
      })
      setMeetingForm({ date: '', title: '', time: '' })
      await load()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1320px] space-y-6 pb-24">
      <section
        id="overview"
        className="grid gap-8 rounded-[var(--radius-card)] border p-8 lg:grid-cols-[1fr_320px]"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            {detail.badges.map((badge) => (
              <Badge key={badge.label} tone={badge.tone}>
                {badge.label}
              </Badge>
            ))}
          </div>

          <h1 className="text-3xl font-bold tracking-tight lg:text-4xl">{detail.title}</h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-[var(--muted)]">{detail.description}</p>

          <div
            className="mt-6 rounded-[var(--radius-card)] border p-4"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Sprint goal</p>
            <p className="mt-2 font-semibold">{detail.sprintGoal}</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-8 text-sm">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Start date</p>
              <p className="mt-1 font-semibold">{detail.startDate}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Deadline</p>
              <p className="mt-1 font-semibold">{detail.deadline}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Lead</p>
              <p className="mt-1 font-semibold">{detail.lead}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="relative h-44 w-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donut}
                  cx="50%"
                  cy="50%"
                  innerRadius="68%"
                  outerRadius="92%"
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill="var(--text)" />
                  <Cell fill="var(--surface-muted)" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tabular-nums">{detail.phaseProgress}%</span>
              <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                {detail.phaseLabel}
              </span>
            </div>
          </div>
          <Link
            to={scrumPath}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--pill-active-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--pill-active-fg)]"
          >
            Open scrum board
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section
        className="rounded-[var(--radius-card)] border p-6"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Project settings</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Update scope, ownership, timeline, and client details here.</p>
        </div>

        <form onSubmit={onSaveProject} className="grid gap-4 lg:grid-cols-2">
          <input
            value={projectForm.name}
            onChange={(event) => setProjectForm((current) => ({ ...current, name: event.target.value }))}
            placeholder="Project name"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={projectForm.client}
            onChange={(event) => setProjectForm((current) => ({ ...current, client: event.target.value }))}
            placeholder="Client"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <select
            value={projectForm.category}
            onChange={(event) => setProjectForm((current) => ({ ...current, category: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <option value="PRODUCT">Product</option>
            <option value="PLATFORM">Platform</option>
            <option value="MOBILE">Mobile</option>
            <option value="CONTENT">Content</option>
          </select>
          <select
            value={projectForm.status}
            onChange={(event) => setProjectForm((current) => ({ ...current, status: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <option value="ON TRACK">On track</option>
            <option value="AT RISK">At risk</option>
            <option value="PAUSED">Paused</option>
            <option value="DONE">Done</option>
          </select>
          <input
            type="number"
            min={0}
            max={100}
            value={projectForm.progress}
            onChange={(event) => setProjectForm((current) => ({ ...current, progress: Number(event.target.value) }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={projectForm.phase}
            onChange={(event) => setProjectForm((current) => ({ ...current, phase: event.target.value }))}
            placeholder="Phase"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={projectForm.phaseLabel}
            onChange={(event) => setProjectForm((current) => ({ ...current, phaseLabel: event.target.value }))}
            placeholder="Phase label"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <select
            value={projectForm.priority}
            onChange={(event) => setProjectForm((current) => ({ ...current, priority: event.target.value }))}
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
            value={projectForm.startDate}
            onChange={(event) => setProjectForm((current) => ({ ...current, startDate: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            type="date"
            value={projectForm.deadline}
            onChange={(event) => setProjectForm((current) => ({ ...current, deadline: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <select
            value={projectForm.leadMemberId}
            onChange={(event) => setProjectForm((current) => ({ ...current, leadMemberId: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            {detail.availableMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          <input
            value={projectForm.clientTagline}
            onChange={(event) => setProjectForm((current) => ({ ...current, clientTagline: event.target.value }))}
            placeholder="Client tagline"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={projectForm.clientContactName}
            onChange={(event) => setProjectForm((current) => ({ ...current, clientContactName: event.target.value }))}
            placeholder="Client contact"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={projectForm.clientEmail}
            onChange={(event) => setProjectForm((current) => ({ ...current, clientEmail: event.target.value }))}
            placeholder="Client email"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={projectForm.clientHq}
            onChange={(event) => setProjectForm((current) => ({ ...current, clientHq: event.target.value }))}
            placeholder="Client HQ"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <textarea
            value={projectForm.description}
            onChange={(event) => setProjectForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Project description"
            className="min-h-[120px] rounded-2xl border px-4 py-3 text-sm outline-none lg:col-span-2"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <textarea
            value={projectForm.sprintGoal}
            onChange={(event) => setProjectForm((current) => ({ ...current, sprintGoal: event.target.value }))}
            placeholder="Sprint goal"
            className="min-h-[120px] rounded-2xl border px-4 py-3 text-sm outline-none lg:col-span-2"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-2xl bg-[var(--pill-active-bg)] px-5 py-3 text-sm font-semibold text-[var(--pill-active-fg)] lg:col-span-2"
          >
            Save project changes
          </button>
        </form>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          id="team"
          className="rounded-[var(--radius-card)] border p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Team ownership</h2>
            <Link to="/team" className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              Manage team
            </Link>
          </div>
          <ul className="space-y-4">
            {detail.teamMembers.map((member) => (
              <li key={member.id} className="flex items-center gap-4">
                <img src={member.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{member.name}</p>
                  <p className="text-sm text-[var(--muted)]">{member.role}</p>
                </div>
                <Badge tone={member.badgeTone}>{member.badge}</Badge>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="client"
          className="rounded-[var(--radius-card)] border p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h2 className="mb-6 text-lg font-semibold">Client context</h2>
          <div className="flex flex-col items-center text-center">
            <div
              className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-bold"
              style={{ background: 'var(--surface-muted)' }}
            >
              {detail.client.name.slice(0, 1)}
            </div>
            <p className="text-xl font-bold">{detail.client.name}</p>
            <p className="text-sm text-[var(--muted)]">{detail.client.tagline}</p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex gap-3 rounded-2xl p-4" style={{ background: 'var(--surface-muted)' }}>
              <User className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted)]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Primary contact</p>
                <p className="font-semibold">{detail.client.contactName}</p>
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl p-4" style={{ background: 'var(--surface-muted)' }}>
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted)]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Email address</p>
                <p className="font-semibold">{detail.client.email}</p>
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl p-4" style={{ background: 'var(--surface-muted)' }}>
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted)]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Headquarters</p>
                <p className="font-semibold">{detail.client.hq}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section
        id="meetings"
        className="rounded-[var(--radius-card)] border p-6"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Project meetings</h2>
          <span className="text-sm text-[var(--muted)]">{detail.meetings.length} scheduled</span>
        </div>

        <form onSubmit={onCreateMeeting} className="grid gap-4 lg:grid-cols-4">
          <input
            type="date"
            value={meetingForm.date}
            onChange={(event) => setMeetingForm((current) => ({ ...current, date: event.target.value }))}
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={meetingForm.title}
            onChange={(event) => setMeetingForm((current) => ({ ...current, title: event.target.value }))}
            placeholder="Meeting title"
            className="rounded-2xl border px-4 py-3 text-sm outline-none lg:col-span-2"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <input
            value={meetingForm.time}
            onChange={(event) => setMeetingForm((current) => ({ ...current, time: event.target.value }))}
            placeholder="Time window"
            className="rounded-2xl border px-4 py-3 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-2xl bg-[var(--pill-active-bg)] px-5 py-3 text-sm font-semibold text-[var(--pill-active-fg)] lg:col-span-4"
          >
            Add meeting
          </button>
        </form>

        <ul className="mt-6 space-y-4">
          {detail.meetings.length > 0 ? (
            detail.meetings.map((meeting) => (
              <li key={meeting.id} className="flex gap-3 rounded-[var(--radius-card)] border p-4" style={{ borderColor: 'var(--border)' }}>
                <span className="w-16 shrink-0 text-xs font-bold text-[var(--muted)]">{meeting.day}</span>
                <div>
                  <p className="font-semibold">{meeting.title}</p>
                  <p className="text-sm text-[var(--muted)]">{meeting.time}</p>
                </div>
              </li>
            ))
          ) : (
            <li className="rounded-[var(--radius-card)] border border-dashed p-4 text-sm text-[var(--muted)]" style={{ borderColor: 'var(--border)' }}>
              No project meetings scheduled yet.
            </li>
          )}
        </ul>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {detail.stats.map((stat) => {
          const Icon = iconMap[stat.icon as keyof typeof iconMap] ?? List
          const bar = statBar[stat.tone] ?? statBar.neutral
          return (
            <div
              key={stat.key}
              className="rounded-[var(--radius-card)] border p-5"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <Icon className="mb-4 h-5 w-5 text-[var(--muted)]" />
              <p className="text-3xl font-bold tabular-nums">{stat.value}</p>
              <p className="text-sm text-[var(--muted)]">{stat.label}</p>
              <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div className={`h-full w-3/4 rounded-full ${bar}`} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
