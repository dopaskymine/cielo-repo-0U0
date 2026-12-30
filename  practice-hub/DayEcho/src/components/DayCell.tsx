import { useDroppable } from '@dnd-kit/core'
import { toISODate, todayISO } from '../lib/date'
import type { Task } from '../lib/types'
import { TaskCard } from './TaskCard'

export function DayCell({
  date,
  inCurrentMonth,
  selected,
  tasks,
  onSelect,
  onCycleStatus,
  onDelete,
}: {
  date: Date
  inCurrentMonth: boolean
  selected: boolean
  tasks: Task[]
  onSelect: (iso: string) => void
  onCycleStatus: (task: Task) => void
  onDelete: (id: string) => void
}) {
  const iso = toISODate(date)
  const isToday = iso === todayISO()
  const { setNodeRef, isOver } = useDroppable({ id: `day-${iso}` })
  const doneCount = tasks.filter((t) => t.status === 'done').length

  return (
    <div
      ref={setNodeRef}
      onClick={() => onSelect(iso)}
      className={`relative flex min-h-0 cursor-pointer flex-col gap-1 border p-1 transition-colors ${
        selected
          ? 'z-10 border-indigo-500 ring-1 ring-inset ring-indigo-500'
          : 'border-neutral-100 dark:border-neutral-800'
      } ${
        isOver
          ? 'bg-indigo-50 dark:bg-indigo-950/30'
          : inCurrentMonth
            ? 'bg-white dark:bg-neutral-950'
            : 'bg-neutral-50 dark:bg-neutral-900/40'
      }`}
    >
      <div className="flex items-center justify-between px-0.5">
        <span
          className={`text-xs ${
            isToday
              ? 'flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white'
              : inCurrentMonth
                ? 'text-neutral-600 dark:text-neutral-300'
                : 'text-neutral-300 dark:text-neutral-600'
          }`}
        >
          {date.getDate()}
        </span>
        {tasks.length > 0 && (
          <span className="text-[10px] text-neutral-400">
            {doneCount}/{tasks.length}
          </span>
        )}
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onCycleStatus={() => onCycleStatus(task)}
            onDelete={() => onDelete(task.id)}
            compact
          />
        ))}
      </div>
    </div>
  )
}
