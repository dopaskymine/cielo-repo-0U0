# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev      # API (tsx watch, :4000) + Vite (usually :5173) via concurrently
npm run server   # API only
npm run web      # Vite only (proxies /api -> http://localhost:4000)
npm run build    # tsc -b && vite build
npm run lint     # oxlint (not ESLint)
```

There is no test runner configured.

## Architecture

DayEcho is a local single-user task planner: calendar on the left, an unscheduled task pool on the right. Two processes talk over `/api`:

- **`server/`** — Express 5 API. `server.ts` is thin routing + input validation; all logic lives in `dataStore.ts`, which persists everything to `data/db.json` (atomic write via temp file + rename). There is no database.
- **`src/`** — React 19 + Tailwind v4 + `@dnd-kit` (drag tasks between pool and days). `hooks/useBoard.ts` holds all app state and mutations (optimistic updates, rollback/reload on failure); components are mostly presentational. `lib/api.ts` is the fetch client.
- **`src/lib/types.ts`** is shared by both sides — the server imports it directly (`../src/lib/types.ts`), so keep it free of browser-only code.

### Data model quirks

- A `Task` with no `scheduledDate` is in the pool; setting one schedules it. `TaskPatch.scheduledDate: null` means "unschedule" (JSON can't carry `undefined`).
- Soft delete: `deletedAt` set = task lives in the archive; `DELETE /api/tasks/:id?permanent=1` hard-deletes. Archived tasks are purged after 30 days.
- `readAll` runs `sweepOverdueTasks` on every read: unfinished tasks scheduled before today are returned to the pool and expired archive entries purged, then persisted. There is no cron — the sweep is triggered by API reads.
- `normalize()` in `dataStore.ts` migrates legacy `db.json` shapes (projects → tags, `notes` → `content`, minute estimates dropped). Keep it working when changing the schema.
- Tags are plain strings on tasks (no tag table); rename/delete operate across all tasks (`/api/tags/:name`).

### Gotchas

- `README.md` is partly stale: it describes projects and time estimates, which have been replaced by tags (and an archive/completed view). Trust the code.
- Vite ignores `data/**` in its watcher, because `db.json` is rewritten on every change and would otherwise trigger full page reloads.
- `data/db.json` is real user data and is not gitignored — don't overwrite or reset it casually.
