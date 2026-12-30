import { tagColor } from '../lib/date'

export function TagBadge({ tag, onRemove }: { tag: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: tagColor(tag) }}
      />
      {tag}
      {onRemove && (
        <button type="button" onClick={onRemove} className="text-neutral-400 hover:text-red-500">
          ×
        </button>
      )}
    </span>
  )
}
