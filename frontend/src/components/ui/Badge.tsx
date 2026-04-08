import clsx from 'clsx'
import type { ReactNode } from 'react'

const tones: Record<string, string> = {
  blue: 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-100',
  sky: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-950/50 dark:text-cyan-100',
  violet: 'bg-violet-100 text-violet-900 dark:bg-violet-950/50 dark:text-violet-100',
  red: 'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-100',
  rose: 'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-100',
  amber: 'bg-amber-100 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100',
  emerald: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100',
  muted: 'bg-neutral-200/80 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
  pink: 'bg-pink-100 text-pink-900 dark:bg-pink-950/50 dark:text-pink-100',
  dark: 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900',
  success: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100',
  danger: 'bg-red-100 text-red-900 dark:bg-red-950/50 dark:text-red-100',
  info: 'bg-blue-100 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100',
}

export function Badge({
  children,
  tone = 'muted',
  className,
}: {
  children: ReactNode
  tone?: string
  className?: string
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide',
        tones[tone] ?? tones.muted,
        className
      )}
    >
      {children}
    </span>
  )
}
