import type { NewTaskInput, Task, TaskPatch } from './types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export const api = {
  getTasks: () => request<Task[]>('/api/tasks'),
  createTask: (input: NewTaskInput) =>
    request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(input) }),
  updateTask: (id: string, patch: TaskPatch) =>
    request<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteTask: (id: string, permanent = false) =>
    request<void>(`/api/tasks/${id}${permanent ? '?permanent=1' : ''}`, { method: 'DELETE' }),
  restoreTask: (id: string) => request<Task>(`/api/tasks/${id}/restore`, { method: 'POST' }),
  emptyArchive: () => request<void>('/api/archive', { method: 'DELETE' }),
  renameTag: (name: string, to: string) =>
    request<void>(`/api/tags/${encodeURIComponent(name)}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: to }),
    }),
  deleteTag: (name: string) =>
    request<void>(`/api/tags/${encodeURIComponent(name)}`, { method: 'DELETE' }),
}
