import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertTriangle, FolderKanban, Trash2, UserPlus, Zap } from 'lucide-react'
import {
  createTeamMember,
  deleteTeamMember,
  fetchTeam,
  rebalanceTeamWorkload,
  type TeamMember,
  type TeamPayload,
} from '../lib/api'
import { Badge } from '../components/ui/Badge'

const accentBar: Record<string, string> = {
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
  sky: 'bg-sky-500',
}

const roleText: Record<string, string> = {
  blue: 'text-blue-600 dark:text-blue-400',
  violet: 'text-violet-600 dark:text-violet-400',
  amber: 'text-amber-600 dark:text-amber-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  rose: 'text-rose-600 dark:text-rose-400',
  sky: 'text-sky-600 dark:text-sky-400',
}

type Filter = 'all' | 'available' | 'busy'

function workloadTone(workload: number) {
  if (workload >= 80) return 'danger'
  if (workload >= 65) return 'amber'
  return 'success'
}

function workloadLabel(workload: number) {
  if (workload >= 80) return 'High load'
  if (workload >= 65) return 'Balanced'
  return 'Available'
}

function SummaryCard({ label, value }: { label: string; value: string | number }) {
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

function MemberCard({ member, onDelete }: { member: TeamMember; onDelete: (member: TeamMember) => void }) {
  const bar = accentBar[member.accent] ?? 'bg-neutral-500'
  const roleClass = roleText[member.roleColor] ?? 'text-[var(--muted)]'

  return (
    <article
      className="flex flex-col rounded-[var(--radius-card)] border p-6"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={member.avatar}
              alt=""
              className="h-16 w-16 rounded-full border-4 object-cover"
              style={{ borderColor: 'var(--surface-muted)' }}
            />
            {member.badge != null ? (
              <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--text)] text-xs font-bold text-[var(--pill-active-fg)]">
                {member.badge}
              </span>
            ) : null}
          </div>
          <div>
            <h3 className="text-lg font-bold">{member.name}</h3>
            <p className={`mt-1 text-sm font-semibold ${roleClass}`}>{member.role}</p>
            <p className="text-sm text-[var(--muted)]">{member.department}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(member)}
          className="rounded-full bg-[var(--surface-muted)] p-2 text-red-500"
          title="Remove team member"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Badge tone={workloadTone(member.workload)}>{workloadLabel(member.workload)}</Badge>
        <Badge tone="muted">{member.activeProjects} projects</Badge>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 text-left">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Projects</p>
          <p className="text-xl font-bold tabular-nums">{String(member.activeProjects).padStart(2, '0')}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Load</p>
          <p className="text-xl font-bold tabular-nums">{member.workload}%</p>
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${member.workload}%` }} />
      </div>

      <div className="mt-5">
        <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Assigned projects</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {member.projectNames.length > 0 ? (
            member.projectNames.map((projectName) => (
              <span
                key={projectName}
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{ background: 'var(--surface-muted)', color: 'var(--text)' }}
              >
                {projectName}
              </span>
            ))
          ) : (
            <span className="text-sm text-[var(--muted)]">Not assigned to a project yet.</span>
          )}
        </div>
      </div>
    </article>
  )
}

export function TeamPage() {
  const [data, setData] = useState<TeamPayload | null>(null)
  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [draft, setDraft] = useState({
    name: '',
    role: 'Contributor',
    department: 'Delivery',
  })

  const load = () => fetchTeam().then(setData)

  useEffect(() => {
    void fetchTeam().then(setData)
  }, [])

  const visibleMembers = useMemo(() => {
    if (!data) return []
    if (filter === 'available') return data.members.filter((member) => member.workload < 70)
    if (filter === 'busy') return data.members.filter((member) => member.workload >= 70)
    return data.members
  }, [data, filter])

  if (!data) {
    return <div className="text-[var(--muted)]">Loading...</div>
  }

  const averageLoad = Math.round(
    data.members.reduce((sum, member) => sum + member.workload, 0) / Math.max(1, data.members.length)
  )

  const onAddMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.name.trim()) return

    setBusy(true)
    try {
      await createTeamMember({
        name: draft.name.trim(),
        role: draft.role.trim(),
        department: draft.department.trim(),
      })
      setDraft({
        name: '',
        role: 'Contributor',
        department: 'Delivery',
      })
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onDeleteMember = async (member: TeamMember) => {
    if (!window.confirm(`Remove ${member.name}?`)) return

    setBusy(true)
    try {
      await deleteTeamMember(member.id)
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onRebalance = async () => {
    setBusy(true)
    try {
      await rebalanceTeamWorkload()
      await load()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Team members" value={data.members.length} />
        <SummaryCard label="Active contributors" value={data.summary.activeContributors} />
        <SummaryCard label="Average workload" value={`${averageLoad}%`} />
        <SummaryCard label="Overloaded" value={data.systemHealth.overloaded} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_360px]">
        <section
          className="rounded-[var(--radius-card)] border p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Team workspace</h1>
              <p className="mt-2 text-[var(--muted)]">
                {data.summary.activeContributors} contributors are supporting delivery across {data.summary.phases} active project phases.
              </p>
            </div>

            <div
              className="flex rounded-full border p-1"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
            >
              {[
                { key: 'all' as const, label: 'All' },
                { key: 'available' as const, label: 'Available' },
                { key: 'busy' as const, label: 'Busy' },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setFilter(option.key)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${
                    filter === option.key ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {visibleMembers.length > 0 ? (
              visibleMembers.map((member) => <MemberCard key={member.id} member={member} onDelete={onDeleteMember} />)
            ) : (
              <div
                className="rounded-[var(--radius-card)] border border-dashed p-6 text-sm text-[var(--muted)] lg:col-span-2"
                style={{ borderColor: 'var(--border)' }}
              >
                No team members match this view right now.
              </div>
            )}
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <section
            className="rounded-[var(--radius-card)] border p-6"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Add team member</h2>
              <UserPlus className="h-5 w-5 text-[var(--muted)]" />
            </div>

            <form onSubmit={onAddMember} className="space-y-3">
              <input
                value={draft.name}
                onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                placeholder="Full name"
                className="w-full rounded-2xl border px-4 py-3 text-sm outline-none"
                style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
              />
              <input
                value={draft.role}
                onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value }))}
                placeholder="Role"
                className="w-full rounded-2xl border px-4 py-3 text-sm outline-none"
                style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
              />
              <input
                value={draft.department}
                onChange={(event) => setDraft((current) => ({ ...current, department: event.target.value }))}
                placeholder="Department"
                className="w-full rounded-2xl border px-4 py-3 text-sm outline-none"
                style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pill-active-bg)] px-4 py-3 text-sm font-semibold text-[var(--pill-active-fg)]"
              >
                <UserPlus className="h-4 w-4" />
                Add member
              </button>
            </form>
          </section>

          <section
            className="rounded-[var(--radius-card)] bg-gradient-to-br from-neutral-900 to-neutral-950 p-6 text-white"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">System health</p>
            <h2 className="mt-2 text-2xl font-bold">Team capacity</h2>
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3">
                <Zap className="h-5 w-5 text-amber-400" />
                <div>
                  <p className="text-3xl font-bold tabular-nums">{data.systemHealth.efficiency}%</p>
                  <p className="text-sm text-neutral-400">Efficiency rating</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                <div>
                  <p className="text-3xl font-bold tabular-nums">
                    {String(data.systemHealth.overloaded).padStart(2, '0')}
                  </p>
                  <p className="text-sm text-neutral-400">People above 80% load</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FolderKanban className="h-5 w-5 text-sky-400" />
                <div>
                  <p className="text-3xl font-bold tabular-nums">{data.summary.phases}</p>
                  <p className="text-sm text-neutral-400">Tracked delivery phases</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={onRebalance}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/30 py-3 text-sm font-semibold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Zap className="h-4 w-4" />
              Balance workload
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
