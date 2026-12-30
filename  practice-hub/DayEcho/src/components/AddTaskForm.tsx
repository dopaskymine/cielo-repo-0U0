import { useState, type FormEvent, type KeyboardEvent } from 'react'
import type { NewTaskInput } from '../lib/types'
import { TagBadge } from './TagBadge'

const inputClass =
  'w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm outline-none focus:border-indigo-500 dark:border-neutral-600 dark:bg-neutral-900'

export function AddTaskForm({
  selectedDate,
  onClearDate,
  onAdd,
}: {
  selectedDate: string | null
  onClearDate: () => void
  onAdd: (input: NewTaskInput) => void
}) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagDraft, setTagDraft] = useState('')

  function commitTag() {
    const tag = tagDraft.trim().replace(/^#/, '')
    if (tag && !tags.includes(tag)) setTags([...tags, tag])
    setTagDraft('')
  }

  function handleTagKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commitTag()
    } else if (e.key === 'Backspace' && !tagDraft && tags.length) {
      setTags(tags.slice(0, -1))
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    const draft = tagDraft.trim().replace(/^#/, '')
    const finalTags = draft && !tags.includes(draft) ? [...tags, draft] : tags
    onAdd({
      title: trimmed,
      content: content.trim() || undefined,
      tags: finalTags,
      scheduledDate: selectedDate ?? undefined,
    })
    setTitle('')
    setContent('')
    setTags([])
    setTagDraft('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-700 dark:bg-neutral-800/50">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className={inputClass}
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Content (optional)"
        rows={2}
        className={`${inputClass} resize-none`}
      />
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {tags.map((tag) => (
          <TagBadge key={tag} tag={tag} onRemove={() => setTags(tags.filter((t) => t !== tag))} />
        ))}
        <input
          value={tagDraft}
          onChange={(e) => setTagDraft(e.target.value)}
          onKeyDown={handleTagKey}
          onBlur={commitTag}
          placeholder={tags.length ? '' : 'Tags — Enter to add'}
          className="min-w-20 flex-1 bg-transparent text-sm outline-none"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        {selectedDate ? (
          <button
            type="button"
            onClick={onClearDate}
            title="Add to the pool instead"
            className="truncate rounded-md bg-indigo-50 px-2 py-1 text-xs text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300"
          >
            On {selectedDate} ×
          </button>
        ) : (
          <span className="text-xs text-neutral-400">Goes to the pool</span>
        )}
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-3 py-1 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Add
        </button>
      </div>
    </form>
  )
}
