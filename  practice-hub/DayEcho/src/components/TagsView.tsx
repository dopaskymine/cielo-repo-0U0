import { useState } from 'react'
import { tagColor } from '../lib/date'
import type { Task } from '../lib/types'

export function TagsView({
  tasks,
  onOpen,
  onRename,
  onDelete,
}: {
  tasks: Task[]
  onOpen: (tag: string) => void
  onRename: (tag: string, to: string) => void
  onDelete: (tag: string) => void
}) {
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const stats = new Map<string, { total: number; done: number }>()
  for (const task of tasks) {
    for (const tag of task.tags) {
      const s = stats.get(tag) ?? { total: 0, done: 0 }
      s.total++
      if (task.status === 'done') s.done++
      stats.set(tag, s)
    }
  }
  const tags = [...stats].sort((a, b) => a[0].localeCompare(b[0]))

  function commit(tag: string) {
    const next = draft.trim().replace(/^#/, '')
    setEditing(null)
    if (next && next !== tag) onRename(tag, next)
  }

  return (
    <div className="mx-auto h-full w-full max-w-xl overflow-y-auto">
      <h1 className="mb-1 text-lg font-semibold">Tags</h1>
      <p className="mb-4 text-xs text-neutral-400">
        Click a tag to see only its tasks. Renaming to an existing tag merges them.
      </p>
      {tags.length === 0 && (
        <p className="py-8 text-center text-sm text-neutral-400">
          No tags yet — add some when creating a task.
        </p>
      )}
      <ul className="space-y-1">
        {tags.map(([tag, { total, done }]) => (
          <li
            key={tag}
            className="group flex items-center gap-3 rounded-lg border border-neutral-200 px-3 py-2 dark:border-neutral-700"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: tagColor(tag) }} />
            {editing === tag ? (
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => commit(tag)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commit(tag)
                  if (e.key === 'Escape') setEditing(null)
                }}
                className="min-w-0 flex-1 rounded-md border border-neutral-300 bg-white px-2 py-0.5 text-sm outline-none focus:border-indigo-500 dark:border-neutral-600 dark:bg-neutral-900"
              />
            ) : (
              <button onClick={() => onOpen(tag)} className="min-w-0 flex-1 truncate text-left text-sm font-medium">
                {tag}
              </button>
            )}
            <span className="text-xs text-neutral-400">
              {done}/{total}
            </span>
            <button
              onClick={() => {
                setDraft(tag)
                setEditing(tag)
              }}
              className="text-xs text-neutral-400 hover:text-indigo-600"
            >
              Rename
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Remove tag "${tag}" from ${total} task(s)? The tasks themselves are kept.`)) {
                  onDelete(tag)
                }
              }}
              className="text-xs text-neutral-400 hover:text-red-500"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
