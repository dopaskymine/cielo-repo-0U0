import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { Database, NewTaskInput, Task, TaskPatch } from '../src/lib/types.ts'

const DB_PATH = new URL('../data/db.json', import.meta.url).pathname

function todayISO(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

const ARCHIVE_DAYS = 30
/** Scheduled days older than this fall back into the pool; the rest just get flagged. */
const OVERDUE_GRACE_DAYS = 7

function daysAgoISO(days: number): string {
  const d = new Date(Date.now() - days * 86_400_000)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function emptyDatabase(): Database {
  return { tasks: [] }
}

type LegacyTask = Partial<Task> & { notes?: string; projectId?: string; estimatedMinutes?: number; actualMinutes?: number }

/** Older files had projects and minutes; fold projects into tags and drop minutes. */
function normalize(parsed: { projects?: { id: string; name: string }[]; tasks?: LegacyTask[] }): Database {
  const projectNames = new Map((parsed.projects ?? []).map((p) => [p.id, p.name]))
  const tasks = (parsed.tasks ?? []).map((t) => {
    const { projectId, notes, estimatedMinutes: _e, actualMinutes: _a, ...rest } = t
    const tags = [...(t.tags ?? [])]
    const legacyTag = projectId ? projectNames.get(projectId) : undefined
    if (legacyTag && !tags.includes(legacyTag)) tags.push(legacyTag)
    return { ...rest, content: t.content ?? notes, tags } as Task
  })
  return { tasks }
}

async function readRaw(): Promise<Database> {
  try {
    const raw = await readFile(DB_PATH, 'utf-8')
    return normalize(JSON.parse(raw))
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return emptyDatabase()
    }
    throw err
  }
}

async function writeRaw(db: Database): Promise<void> {
  await mkdir(dirname(DB_PATH), { recursive: true })
  const tmpPath = `${DB_PATH}.tmp-${process.pid}-${Date.now()}`
  await writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf-8')
  await rename(tmpPath, DB_PATH)
}

/**
 * Tasks scheduled in the past that were never marked done get handled by age:
 * - within the grace window (OVERDUE_GRACE_DAYS): kept in place, flagged `overdue`
 * - older than that: dropped back into the pool
 * Runs on every read so it fires on every app load/API call with no cron,
 * and persists immediately so the sweep itself is durable.
 */
function sweepOverdueTasks(db: Database): { db: Database; changed: boolean } {
  const today = todayISO()
  const purgeBefore = new Date(Date.now() - ARCHIVE_DAYS * 86_400_000).toISOString()
  const graceCutoff = daysAgoISO(OVERDUE_GRACE_DAYS)
  let changed = false
  const kept = db.tasks.filter((task) => {
    const expired = task.deletedAt !== undefined && task.deletedAt < purgeBefore
    if (expired) changed = true
    return !expired
  })
  const tasks = kept.map((task): Task => {
    if (task.deletedAt || !task.scheduledDate || task.status === 'done') {
      if (task.overdue !== undefined) {
        changed = true
        return { ...task, overdue: undefined }
      }
      return task
    }
    if (task.scheduledDate < today) {
      // Past-due: flag it, or after the grace window, bump it back to the pool.
      if (task.scheduledDate < graceCutoff || task.overdue === undefined) {
        changed = true
        if (task.scheduledDate < graceCutoff) {
          const { scheduledDate: _drop, overdue: _overdue, ...rest } = task
          return rest as Task
        }
        return { ...task, overdue: true }
      }
      return task
    }
    if (task.overdue !== undefined) {
      // Rescheduled to today/future: the flag is stale.
      changed = true
      return { ...task, overdue: undefined }
    }
    return task
  })
  return { db: { ...db, tasks }, changed }
}

async function readAll(): Promise<Database> {
  const raw = await readRaw()
  const { db, changed } = sweepOverdueTasks(raw)
  if (changed) {
    await writeRaw(db)
  }
  return db
}

export async function getTasks(): Promise<Task[]> {
  const db = await readAll()
  return db.tasks
}

export async function createTask(input: NewTaskInput): Promise<Task> {
  const db = await readAll()
  const task: Task = {
    id: randomUUID(),
    title: input.title,
    content: input.content,
    tags: input.tags,
    scheduledDate: input.scheduledDate,
    status: 'not-started',
    createdAt: new Date().toISOString(),
  }
  db.tasks.push(task)
  await writeRaw(db)
  return task
}

export async function updateTask(id: string, patch: TaskPatch): Promise<Task | undefined> {
  const db = await readAll()
  let updated: Task | undefined
  db.tasks = db.tasks.map((task) => {
    if (task.id !== id) return task

    const next: Task = { ...task }

    if (patch.title !== undefined) next.title = patch.title
    if (patch.content !== undefined) next.content = patch.content
    if (patch.tags !== undefined) next.tags = patch.tags

    if (patch.scheduledDate !== undefined) {
      next.scheduledDate = patch.scheduledDate === null ? undefined : patch.scheduledDate
      if (next.scheduledDate === undefined || next.scheduledDate >= todayISO()) {
        next.overdue = undefined
      }
    }

    if (patch.status !== undefined) {
      next.status = patch.status
      if (patch.status === 'done') {
        next.completedAt = new Date().toISOString()
        next.overdue = undefined
      } else {
        next.completedAt = undefined
      }
    }

    updated = next
    return next
  })
  await writeRaw(db)
  return updated
}

/** Soft delete moves the task to the archive; `permanent` removes it for good. */
export async function deleteTask(id: string, permanent = false): Promise<void> {
  const db = await readAll()
  db.tasks = permanent
    ? db.tasks.filter((t) => t.id !== id)
    : db.tasks.map((t) => (t.id === id ? { ...t, deletedAt: new Date().toISOString() } : t))
  await writeRaw(db)
}

export async function restoreTask(id: string): Promise<Task | undefined> {
  const db = await readAll()
  let restored: Task | undefined
  db.tasks = db.tasks.map((t) => {
    if (t.id !== id) return t
    const { deletedAt: _drop, ...rest } = t
    // A restored task whose day has long passed goes back to the pool; a
    // recently missed one stays scheduled and just gets flagged, like the sweep.
    if (rest.scheduledDate && rest.scheduledDate < todayISO() && rest.status !== 'done') {
      if (rest.scheduledDate < daysAgoISO(OVERDUE_GRACE_DAYS)) {
        delete rest.scheduledDate
      } else {
        rest.overdue = true
      }
    }
    restored = rest
    return rest
  })
  await writeRaw(db)
  return restored
}

export async function emptyArchive(): Promise<void> {
  const db = await readAll()
  db.tasks = db.tasks.filter((t) => !t.deletedAt)
  await writeRaw(db)
}

/** Renaming onto an existing tag merges the two. */
export async function renameTag(from: string, to: string): Promise<void> {
  const db = await readAll()
  db.tasks = db.tasks.map((t) =>
    t.tags.includes(from) ? { ...t, tags: [...new Set(t.tags.map((x) => (x === from ? to : x)))] } : t,
  )
  await writeRaw(db)
}

export async function deleteTag(name: string): Promise<void> {
  const db = await readAll()
  db.tasks = db.tasks.map((t) => (t.tags.includes(name) ? { ...t, tags: t.tags.filter((x) => x !== name) } : t))
  await writeRaw(db)
}
