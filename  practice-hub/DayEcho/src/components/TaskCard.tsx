import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from '../lib/types'
import { StatusToggle } from './StatusToggle'
import { TagBadge } from './TagBadge'

export function TaskCard({
  task,
  onCycleStatus,
  onDelete,
  compact = false,
}: {
  task: Task
  onCycleStatus: () => void
  onDelete: () => void
  compact?: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  })

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={(e) => e.stopPropagation()}
      className={`group flex items-start gap-1.5 rounded-md border bg-white px-2 py-1.5 text-left shadow-sm transition-opacity dark:bg-neutral-800 dark:border-neutral-700 ${
        isDragging ? 'opacity-30' : ''
      } ${compact ? 'text-xs' : 'text-sm'} ${task.status === 'done' ? 'opacity-60' : ''} ${
        task.overdue && task.status !== 'done'
          ? 'border-red-400 ring-1 ring-inset ring-red-200 dark:ring-red-900'
          : ''
      } cursor-grab active:cursor-grabbing touch-none`}
    >
      <StatusToggle status={task.status} onClick={onCycleStatus} />
      <div className="min-w-0 flex-1">
        <p
          className={`flex items-center gap-1.5 truncate font-medium text-neutral-800 dark:text-neutral-100 ${
            task.status === 'done' ? 'line-through' : ''
          }`}
        >
          {task.overdue && task.status !== 'done' && (
            <span
              title="Scheduled in the past but not done"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500"
            />
          )}
          {task.title}
        </p>
        {task.content && !compact && (
          <p className="line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
            {task.content}
          </p>
        )}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2">
            {task.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDelete()
        }}
        title="Delete task"
        className="hidden shrink-0 text-neutral-300 hover:text-red-500 group-hover:block"
      >
        ×
      </button>
    </div>
  )
}
