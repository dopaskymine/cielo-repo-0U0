import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import type { NewTaskInput, Task, TaskPatch } from '../lib/types'

export function useBoard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setTasks(await api.getTasks())
  }, [])

  useEffect(() => {
    reload()
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
  }, [reload])

  const addTask = useCallback(async (input: NewTaskInput) => {
    try {
      const created = await api.createTask(input)
      setTasks((prev) => [...prev, created])
    } catch (err) {
      setError(String(err))
    }
  }, [])

  const patchTask = useCallback(async (id: string, patch: TaskPatch) => {
    const prevTasks = tasks
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        const { scheduledDate, ...rest } = patch
        const next = { ...t, ...rest }
        if (scheduledDate === null) next.scheduledDate = undefined
        else if (scheduledDate !== undefined) next.scheduledDate = scheduledDate
        return next
      }),
    )
    try {
      const updated = await api.updateTask(id, patch)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setTasks(prevTasks)
      setError(String(err))
    }
  }, [tasks])

  /** Soft delete: the task moves to the archive and can be restored. */
  const deleteTask = useCallback(async (id: string) => {
    const deletedAt = new Date().toISOString()
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, deletedAt } : t)))
    try {
      await api.deleteTask(id)
    } catch (err) {
      await reload()
      setError(String(err))
    }
  }, [reload])

  const restoreTask = useCallback(async (id: string) => {
    try {
      const restored = await api.restoreTask(id)
      setTasks((prev) => prev.map((t) => (t.id === id ? restored : t)))
    } catch (err) {
      setError(String(err))
    }
  }, [])

  const purgeTask = useCallback(async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    try {
      await api.deleteTask(id, true)
    } catch (err) {
      await reload()
      setError(String(err))
    }
  }, [reload])

  const emptyArchive = useCallback(async () => {
    setTasks((prev) => prev.filter((t) => !t.deletedAt))
    try {
      await api.emptyArchive()
    } catch (err) {
      await reload()
      setError(String(err))
    }
  }, [reload])

  const renameTag = useCallback(async (name: string, to: string) => {
    try {
      await api.renameTag(name, to)
      await reload()
    } catch (err) {
      setError(String(err))
    }
  }, [reload])

  const deleteTag = useCallback(async (name: string) => {
    try {
      await api.deleteTag(name)
      await reload()
    } catch (err) {
      setError(String(err))
    }
  }, [reload])

  const scheduleTask = useCallback(
    (id: string, scheduledDate: string | null) => patchTask(id, { scheduledDate }),
    [patchTask],
  )

  const cycleStatus = useCallback(
    (task: Task) => {
      const next =
        task.status === 'not-started'
          ? 'in-progress'
          : task.status === 'in-progress'
            ? 'done'
            : 'not-started'
      return patchTask(task.id, { status: next })
    },
    [patchTask],
  )

  const activeTasks = useMemo(() => tasks.filter((t) => !t.deletedAt), [tasks])
  const archivedTasks = useMemo(
    () => tasks.filter((t) => t.deletedAt).sort((a, b) => b.deletedAt!.localeCompare(a.deletedAt!)),
    [tasks],
  )

  return {
    tasks: activeTasks,
    archivedTasks,
    loading,
    error,
    dismissError: () => setError(null),
    addTask,
    patchTask,
    deleteTask,
    restoreTask,
    purgeTask,
    emptyArchive,
    renameTag,
    deleteTag,
    scheduleTask,
    cycleStatus,
  }
}
