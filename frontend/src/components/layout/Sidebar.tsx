import { NavLink } from 'react-router-dom'
import { LayoutGrid, FolderKanban, Users, ClipboardList, Layers } from 'lucide-react'
import clsx from 'clsx'

const main: {
  key: string
  to: string
  icon: typeof LayoutGrid
  title: string
}[] = [
  { key: 'dash', to: '/dashboard', icon: LayoutGrid, title: 'Dashboard' },
  { key: 'projects', to: '/projects', icon: FolderKanban, title: 'Projects' },
  { key: 'tasks', to: '/tasks', icon: ClipboardList, title: 'Tasks' },
  { key: 'team', to: '/team', icon: Users, title: 'Team' },
]

export function Sidebar() {
  return (
    <aside
      className="flex w-[4.25rem] shrink-0 flex-col items-center border-r py-5"
      style={{
        background: 'var(--sidebar-bg)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mb-8 flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--text)] text-[var(--pill-active-fg)]">
        <Layers className="h-5 w-5" strokeWidth={2} />
      </div>
      <nav className="flex flex-1 flex-col items-center gap-3">
        {main.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.key}
              to={item.to}
              title={item.title}
              className={({ isActive }) =>
                clsx(
                  'flex h-11 w-11 items-center justify-center rounded-full transition-colors',
                  isActive
                    ? 'bg-[var(--text)] text-[var(--pill-active-fg)]'
                    : 'text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
                )
              }
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </NavLink>
          )
        })}
      </nav>
      <div className="mt-auto rounded-2xl bg-[var(--surface)] px-2 py-2 text-center shadow-sm">
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">PM</p>
        <p className="mt-1 text-xs font-semibold">Workspace</p>
      </div>
    </aside>
  )
}
