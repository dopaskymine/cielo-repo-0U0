export type TaskStatus = 'not-started' | 'in-progress' | 'done'

export type Task = {
  id: string
  title: string
  content?: string
  tags: string[]
  status: TaskStatus
  scheduledDate?: string // ISO date (YYYY-MM-DD); absent = sits in the pool
  overdue?: boolean // set by the server sweep: scheduled in the recent past but not done
  createdAt: string
  completedAt?: string
  deletedAt?: string // set = lives in the archive; purged after 30 days
}

export type Database = {
  tasks: Task[]
}

export type NewTaskInput = {
  title: string
  content?: string
  tags: string[]
  scheduledDate?: string
}

export type TaskPatch = Partial<Pick<Task, 'title' | 'content' | 'tags' | 'status'>> & {
  scheduledDate?: string | null
}
