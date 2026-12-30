import {
  DndContext,
  DragOverlay,
  pointerWithin,
  rectIntersection,
  type CollisionDetection,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useCallback, useState } from 'react'
import { CalendarGrid } from './components/CalendarGrid'
import { TaskCard } from './components/TaskCard'
import { ArchiveView } from './components/ArchiveView'
import { CompletedView } from './components/CompletedView'
import { Sidebar, type View } from './components/Sidebar'
import { TagProgress } from './components/TagProgress'
import { TagsView } from './components/TagsView'
import { UndoToast } from './components/UndoToast'
import { TaskPool } from './components/TaskPool'
import { useBoard } from './hooks/useBoard'
import type { Task } from './lib/types'

// Prefer the cell under the pointer; fall back to rect overlap (e.g. keyboard drags).
const collisionDetection: CollisionDetection = (args) => {
  const hits = pointerWithin(args)
  return hits.length > 0 ? hits : rectIntersection(args)
}

function App() {
  const board = useBoard()
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [view, setView] = useState<View>('calendar')
  const [collapsed, setCollapsed] = useState(false)
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [undoId, setUndoId] = useState<string | null>(null)
  const dismissUndo = useCallback(() => setUndoId(null), [])

  function deleteWithUndo(id: string) {
    board.deleteTask(id)
    setUndoId(id)
  }

  function openTag(tag: string) {
    setTagFilter(tag)
    setView('calendar')
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  )

  function handleDragStart(event: DragStartEvent) {
    const task = event.active.data.current?.task as Task | undefined
    setActiveTask(task ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null)
    const { active, over } = event
    if (!over) return

    const taskId = active.id as string
    if (over.id === 'pool') {
      board.scheduleTask(taskId, null)
      return
    }
    if (typeof over.id === 'string' && over.id.startsWith('day-')) {
      const date = over.id.slice('day-'.length)
      board.scheduleTask(taskId, date)
    }
  }

  const visibleTasks = tagFilter ? board.tasks.filter((t) => t.tags.includes(tagFilter)) : board.tasks
  const poolTasks = visibleTasks.filter((t) => !t.scheduledDate)
  const counts: Record<View, number> = {
    calendar: 0,
    tags: new Set(board.tasks.flatMap((t) => t.tags)).size,
    completed: board.tasks.filter((t) => t.status === 'done').length,
    archive: board.archivedTasks.length,
  }

  if (board.loading) {
    return (
      <div className="flex h-dvh items-center justify-center text-sm text-neutral-400">
        Loading…
      </div>
    )
  }

  return (
    <DndContext collisionDetection={collisionDetection} sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex h-dvh flex-col bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        {board.error && (
          <div className="flex items-center justify-between bg-red-50 px-4 py-1.5 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">
            {board.error}
            <button onClick={board.dismissError} className="font-medium">
              dismiss
            </button>
          </div>
        )}
        <div className="flex min-h-0 flex-1">
          <Sidebar
            view={view}
            counts={counts}
            collapsed={collapsed}
            onToggle={() => setCollapsed((c) => !c)}
            onSelect={setView}
          />
          <div className="flex min-h-0 min-w-0 flex-1 gap-4 p-4">
            {view === 'calendar' && (
              <>
                <div className="flex min-w-0 flex-[2] flex-col">
                  {tagFilter && (
                    <div className="mb-2 flex items-center gap-2 text-xs">
                      <span className="text-neutral-400">Showing only</span>
                      <button
                        onClick={() => setTagFilter(null)}
                        title="Clear filter"
                        className="rounded-md bg-indigo-50 px-2 py-1 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300"
                      >
                        {tagFilter} ×
                      </button>
                    </div>
                  )}
                  <div className="min-h-0 flex-1">
                    <CalendarGrid
                      tasks={visibleTasks}
                      selectedDate={selectedDate}
                      onSelectDate={setSelectedDate}
                      onCycleStatus={board.cycleStatus}
                      onDelete={deleteWithUndo}
                    />
                  </div>
                </div>
                <div className="flex w-80 shrink-0 flex-col gap-4">
                  <TagProgress tasks={board.tasks} />
                  <div className="min-h-0 flex-1">
                    <TaskPool
                      tasks={poolTasks}
                      selectedDate={selectedDate}
                      onClearDate={() => setSelectedDate(null)}
                      onAdd={board.addTask}
                      onCycleStatus={board.cycleStatus}
                      onDelete={deleteWithUndo}
                    />
                  </div>
                </div>
              </>
            )}
            {view === 'tags' && (
              <TagsView
                tasks={board.tasks}
                onOpen={openTag}
                onRename={(tag, to) => {
                  if (tagFilter === tag) setTagFilter(to)
                  board.renameTag(tag, to)
                }}
                onDelete={(tag) => {
                  if (tagFilter === tag) setTagFilter(null)
                  board.deleteTag(tag)
                }}
              />
            )}
            {view === 'completed' && (
              <CompletedView
                tasks={board.tasks}
                onReopen={(task) => board.patchTask(task.id, { status: 'not-started' })}
                onDelete={deleteWithUndo}
              />
            )}
            {view === 'archive' && (
              <ArchiveView
                tasks={board.archivedTasks}
                onRestore={board.restoreTask}
                onPurge={board.purgeTask}
                onEmpty={board.emptyArchive}
              />
            )}
          </div>
        </div>
      </div>

      {undoId && (
        <UndoToast
          message="Task moved to archive"
          onUndo={() => {
            board.restoreTask(undoId)
            setUndoId(null)
          }}
          onDismiss={dismissUndo}
        />
      )}

      <DragOverlay>
        {activeTask ? (
          <TaskCard
            task={activeTask}
            onCycleStatus={() => {}}
            onDelete={() => {}}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default App
