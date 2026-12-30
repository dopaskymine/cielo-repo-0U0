import type { Task } from '../lib/types'
import { TagBadge } from './TagBadge'

export function CompletedView({
  tasks,
  onReopen,
  onDelete,
}: {
  tasks: Task[]
  onReopen: (task: Task) => void
  onDelete: (id: string) => void
}) {
  const done = tasks
    .filter((t) => t.status === 'done')
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))

  return (
    <div className="mx-auto h-full w-full max-w-xl overflow-y-auto">
      <h1 className="mb-4 text-lg font-semibold">Completed</h1>
      {done.length === 0 && (
        <p className="py-8 text-center text-sm text-neutral-400">Nothing completed yet.</p>
      )}
      <ul className="space-y-1.5">
        {done.map((task) => (
          <li
            key={task.id}
            className="flex items-start gap-3 rounded-lg border border-neutral-200 px-3 py-2 dark:border-neutral-700"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium line-through opacity-70">{task.title}</p>
              {task.content && <p className="line-clamp-2 text-xs text-neutral-500">{task.content}</p>}
              <div className="flex flex-wrap items-center gap-x-2">
                {task.tags.map((tag) => (
                  <TagBadge key={tag} tag={tag} />
                ))}
                {task.completedAt && (
                  <span className="text-xs text-neutral-400">
                    done {new Date(task.completedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
            <button onClick={() => onReopen(task)} className="text-xs text-neutral-400 hover:text-indigo-600">
              Mark not done
            </button>
            <button onClick={() => onDelete(task.id)} className="text-xs text-neutral-400 hover:text-red-500">
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
