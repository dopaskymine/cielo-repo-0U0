export type View = 'calendar' | 'tags' | 'completed' | 'archive'

const ITEMS: { view: View; label: string; glyph: string }[] = [
  { view: 'calendar', label: 'Calendar', glyph: '▦' },
  { view: 'tags', label: 'Tags', glyph: '#' },
  { view: 'completed', label: 'Completed', glyph: '✓' },
  { view: 'archive', label: 'Archive', glyph: '▤' },
]

export function Sidebar({
  view,
  counts,
  collapsed,
  onToggle,
  onSelect,
}: {
  view: View
  counts: Record<View, number>
  collapsed: boolean
  onToggle: () => void
  onSelect: (view: View) => void
}) {
  return (
    <nav
      className={`flex shrink-0 flex-col gap-1 border-r border-neutral-200 p-2 dark:border-neutral-800 ${
        collapsed ? 'w-12' : 'w-44'
      }`}
    >
      <div className="mb-2 flex items-center justify-between px-1">
        {!collapsed && <span className="text-sm font-semibold">DayEcho</span>}
        <button
          onClick={onToggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-md px-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          {collapsed ? '»' : '«'}
        </button>
      </div>
      {ITEMS.map((item) => (
        <button
          key={item.view}
          onClick={() => onSelect(item.view)}
          title={item.label}
          className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
            view === item.view
              ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300'
              : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
          }`}
        >
          <span className="w-4 text-center">{item.glyph}</span>
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {item.view !== 'calendar' && counts[item.view] > 0 && (
                <span className="text-xs text-neutral-400">{counts[item.view]}</span>
              )}
            </>
          )}
        </button>
      ))}
    </nav>
  )
}
