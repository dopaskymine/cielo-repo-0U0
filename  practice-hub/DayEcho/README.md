# DayEcho

A local, single-user workload planner: a calendar on the left, a sized task
pool on the right. Drag tasks from the pool onto a day to schedule them;
anything left unfinished on a past day automatically falls back into the
pool on the next load.

## Run it

```bash
npm install
npm run dev
```

This starts both the local API (`http://localhost:4000`) and the Vite dev
server (prints its own port, usually `http://localhost:5173`). Open that
URL in your browser. No account, no cloud — everything is read from and
written to `data/db.json` on disk.

## How it works

- **Task pool** (right): add a task with a title, an estimated time, and
  an optional project. Unscheduled tasks live here.
- **Calendar** (left): drag a pool task onto a day to schedule it. Drag a
  scheduled task to another day to reschedule it, or back onto the pool
  panel to unschedule it.
- **Status**: click the circle on a task to cycle
  not-started → in-progress → done.
- **Auto-return**: any task scheduled on a day before today that isn't
  marked done is automatically moved back to the pool the next time the
  app loads (see `server/dataStore.ts`'s `sweepOverdueTasks`).
- **Project progress**: the panel above the pool shows each project's
  done/total tasks and hours, derived from its tasks — no separate state
  to keep in sync.

## Project layout

```
server/        tiny local API (Express) + the JSON data store
data/db.json   all persisted data — human-readable, back it up like a file
src/
  components/  CalendarGrid, DayCell, TaskPool, TaskCard, ...
  hooks/       useBoard — all state + mutations for the app
  lib/         shared types, date helpers, API client
```
