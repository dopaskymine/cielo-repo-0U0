import { useDroppable } from '@dnd-kit/core'
import type { NewTaskInput, Task } from '../lib/types'
import { AddTaskForm } from './AddTaskForm'
import { TaskCard } from './TaskCard'

export function TaskPool({
  tasks,
  selectedDate,
  onClearDate,
  onAdd,
  onCycleStatus,
  onDelete,
}: {
  tasks: Task[]
  selectedDate: string | null
  onClearDate: () => void
  onAdd: (input: NewTaskInput) => void
  onCycleStatus: (task: Task) => void
  onDelete: (id: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: 'pool' })

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
          Task pool
        </h2>
        <span className="text-xs text-neutral-400">{tasks.length}</span>
      </div>

      <AddTaskForm selectedDate={selectedDate} onClearDate={onClearDate} onAdd={onAdd} />

      <div
        ref={setNodeRef}
        className={`flex-1 space-y-1.5 overflow-y-auto rounded-lg p-1.5 transition-colors ${
          isOver ? 'bg-indigo-50 dark:bg-indigo-950/30' : ''
        }`}
      >
        {tasks.length === 0 && (
          <p className="px-2 py-6 text-center text-xs text-neutral-400">
            Pool is empty — add a task above.
          </p>
        )}
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onCycleStatus={() => onCycleStatus(task)}
            onDelete={() => onDelete(task.id)}
          />
        ))}
      </div>
    </div>
  )
}
