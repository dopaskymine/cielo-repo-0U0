import type { Task } from '../lib/types'
import { TagBadge } from './TagBadge'

export function ArchiveView({
  tasks,
  onRestore,
  onPurge,
  onEmpty,
}: {
  tasks: Task[]
  onRestore: (id: string) => void
  onPurge: (id: string) => void
  onEmpty: () => void
}) {
  return (
    <div className="mx-auto h-full w-full max-w-xl overflow-y-auto">
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Archive</h1>
        {tasks.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm(`Permanently delete ${tasks.length} archived task(s)?`)) onEmpty()
            }}
            className="text-xs text-neutral-400 hover:text-red-500"
          >
            Empty archive
          </button>
        )}
      </div>
      <p className="mb-4 text-xs text-neutral-400">
        Deleted tasks are kept here for 30 days, then removed for good.
      </p>
      {tasks.length === 0 && (
        <p className="py-8 text-center text-sm text-neutral-400">The archive is empty.</p>
      )}
      <ul className="space-y-1.5">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-start gap-3 rounded-lg border border-neutral-200 px-3 py-2 dark:border-neutral-700"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{task.title}</p>
              {task.content && <p className="line-clamp-2 text-xs text-neutral-500">{task.content}</p>}
              <div className="flex flex-wrap items-center gap-x-2">
                {task.tags.map((tag) => (
                  <TagBadge key={tag} tag={tag} />
                ))}
                <span className="text-xs text-neutral-400">
                  deleted {new Date(task.deletedAt!).toLocaleDateString()}
                </span>
              </div>
            </div>
            <button onClick={() => onRestore(task.id)} className="text-xs text-neutral-400 hover:text-indigo-600">
              Restore
            </button>
            <button onClick={() => onPurge(task.id)} className="text-xs text-neutral-400 hover:text-red-500">
              Delete forever
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
