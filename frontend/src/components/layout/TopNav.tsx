import { Link, NavLink, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, Moon, RotateCcw, Sun } from 'lucide-react'
import clsx from 'clsx'
import { resetDemoData } from '../../lib/api'
import { useTheme } from '../../context/useTheme'

export function TopNav() {
  const { toggleTheme, theme } = useTheme()
  const params = useParams()
  const location = useLocation()
  const projectId = params.projectId ?? ''
  const overviewPath = `/project/${projectId}/overview`
  const scrumPath = `/project/${projectId}/scrum`
  const onProjectPage = location.pathname.includes('/project/')
  const onScrumPage = location.pathname.includes('/scrum')

  const pill = (active: boolean) =>
    clsx(
      'rounded-full px-4 py-2 text-sm font-medium transition-colors',
      active
        ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
        : 'text-[var(--muted)] hover:text-[var(--text)]'
    )

  const pageMeta = (() => {
    if (location.pathname === '/dashboard') {
      return {
        eyebrow: 'Workspace Pulse',
        title: 'Project management workspace',
        description: 'Track project health, task flow, meetings, and personal priorities in one place.',
      }
    }

    if (location.pathname === '/projects') {
      return {
        eyebrow: 'Projects',
        title: 'Project portfolio',
        description: 'Create projects, update status, and keep delivery dates and ownership current.',
      }
    }

    if (location.pathname === '/tasks') {
      return {
        eyebrow: 'Tasks',
        title: 'Task tracking',
        description: 'Review work across all projects, add new tasks, and move items between delivery stages.',
      }
    }

    if (location.pathname === '/team') {
      return {
        eyebrow: 'Team',
        title: 'Capacity and people',
        description: 'See who is active, overloaded, or available to take on the next task.',
      }
    }

    if (onScrumPage) {
      return {
        eyebrow: 'Scrum Board',
        title: 'Project board',
        description: 'Drag tasks left or right across stages and reorder them top to bottom inside any lane.',
      }
    }

    return {
      eyebrow: 'Project Overview',
      title: 'Project workspace',
      description: 'Update project details, monitor delivery progress, and keep client context nearby.',
    }
  })()

  const onReset = async () => {
    await resetDemoData()
    window.location.assign('/dashboard')
  }

  return (
    <header
      className="flex shrink-0 flex-wrap items-center gap-4 border-b px-6 py-4"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--muted)]">
          {pageMeta.eyebrow}
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight">{pageMeta.title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">{pageMeta.description}</p>
      </div>

      {onProjectPage ? (
        <nav className="hidden items-center gap-1 lg:flex">
          <NavLink to={overviewPath} className={() => pill(location.pathname.includes('/overview') && location.hash === '')}>
            Overview
          </NavLink>
          <NavLink to={`${overviewPath}#team`} className={() => pill(location.hash === '#team')}>
            Team
          </NavLink>
          <NavLink to={`${overviewPath}#client`} className={() => pill(location.hash === '#client')}>
            Client
          </NavLink>
          <NavLink to={`${overviewPath}#meetings`} className={() => pill(location.hash === '#meetings')}>
            Meetings
          </NavLink>
          <NavLink to={scrumPath} className={() => pill(onScrumPage)}>
            Scrum Board
          </NavLink>
        </nav>
      ) : null}

      <div className="ml-auto flex items-center gap-3">
        {onProjectPage ? (
          <Link
            to={onScrumPage ? overviewPath : scrumPath}
            className="hidden items-center gap-2 rounded-full bg-[var(--pill-active-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--pill-active-fg)] sm:flex"
          >
            {onScrumPage ? 'Open overview' : 'Open board'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
        >
          <RotateCcw className="h-4 w-4" />
          Reset workspace
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="flex h-10 w-10 items-center justify-center rounded-full border text-[var(--muted)] transition-colors hover:text-[var(--text)]"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <div
          className="hidden items-center gap-3 rounded-full border px-2 py-1.5 md:flex"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--text)] text-xs font-bold text-[var(--pill-active-fg)]">
            PM
          </div>
          <div className="pr-2">
            <p className="text-sm font-semibold">Workspace admin</p>
            <p className="text-[11px] text-[var(--muted)]">Local workspace data</p>
          </div>
        </div>
      </div>
    </header>
  )
}
