import type { TaskStatus } from '../lib/types'

const STYLES: Record<TaskStatus, string> = {
  'not-started': 'border-neutral-300 dark:border-neutral-600',
  'in-progress': 'border-amber-500 bg-amber-500/20',
  done: 'border-emerald-500 bg-emerald-500 text-white',
}

export function StatusToggle({
  status,
  onClick,
}: {
  status: TaskStatus
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      title={`Status: ${status} — click to advance`}
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 text-[10px] leading-none ${STYLES[status]}`}
    >
      {status === 'done' ? '✓' : ''}
    </button>
  )
}
