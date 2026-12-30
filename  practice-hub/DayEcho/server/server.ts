import cors from 'cors'
import express from 'express'
import {
  createTask,
  deleteTag,
  deleteTask,
  emptyArchive,
  getTasks,
  renameTag,
  restoreTask,
  updateTask,
} from './dataStore.ts'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/tasks', async (_req, res) => {
  res.json(await getTasks())
})

app.post('/api/tasks', async (req, res) => {
  const { title, content, tags, scheduledDate } = req.body
  if (typeof title !== 'string' || !title.trim()) {
    res.status(400).json({ error: 'title is required' })
    return
  }
  const task = await createTask({
    title: title.trim(),
    content: typeof content === 'string' ? content : undefined,
    tags: Array.isArray(tags) ? tags.filter((t) => typeof t === 'string') : [],
    scheduledDate: typeof scheduledDate === 'string' ? scheduledDate : undefined,
  })
  res.status(201).json(task)
})

app.patch('/api/tasks/:id', async (req, res) => {
  const updated = await updateTask(req.params.id, req.body)
  if (!updated) {
    res.status(404).json({ error: 'task not found' })
    return
  }
  res.json(updated)
})

app.delete('/api/tasks/:id', async (req, res) => {
  await deleteTask(req.params.id, req.query.permanent === '1')
  res.status(204).end()
})

app.post('/api/tasks/:id/restore', async (req, res) => {
  const restored = await restoreTask(req.params.id)
  if (!restored) {
    res.status(404).json({ error: 'task not found' })
    return
  }
  res.json(restored)
})

app.delete('/api/archive', async (_req, res) => {
  await emptyArchive()
  res.status(204).end()
})

app.patch('/api/tags/:name', async (req, res) => {
  const to = typeof req.body.name === 'string' ? req.body.name.trim().replace(/^#/, '') : ''
  if (!to) {
    res.status(400).json({ error: 'name is required' })
    return
  }
  await renameTag(req.params.name, to)
  res.status(204).end()
})

app.delete('/api/tags/:name', async (req, res) => {
  await deleteTag(req.params.name)
  res.status(204).end()
})

const PORT = Number(process.env.PORT ?? 4000)
app.listen(PORT, () => {
  console.log(`DayEcho API listening on http://localhost:${PORT}`)
})
