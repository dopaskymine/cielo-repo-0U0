import { tagColor } from '../lib/date'
import type { Task } from '../lib/types'

export function TagProgress({ tasks }: { tasks: Task[] }) {
  const byTag = new Map<string, Task[]>()
  for (const task of tasks) {
    for (const tag of task.tags) {
      byTag.set(tag, [...(byTag.get(tag) ?? []), task])
    }
  }
  if (byTag.size === 0) return null

  return (
    <div className="max-h-48 space-y-3 overflow-y-auto rounded-lg border border-neutral-200 p-3 dark:border-neutral-700">
      {[...byTag].map(([tag, list]) => {
        const done = list.filter((t) => t.status === 'done').length
        const pct = Math.round((done / list.length) * 100)
        return (
          <div key={tag} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-200">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tagColor(tag) }} />
                {tag}
              </span>
              <span className="text-neutral-400">
                {done}/{list.length}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, backgroundColor: tagColor(tag) }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
