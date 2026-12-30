import { useState } from 'react'
import { MONTH_NAMES, WEEKDAY_NAMES, getMonthGrid, isSameMonth, toISODate } from '../lib/date'
import type { Task } from '../lib/types'
import { DayCell } from './DayCell'

export function CalendarGrid({
  tasks,
  selectedDate,
  onSelectDate,
  onCycleStatus,
  onDelete,
}: {
  tasks: Task[]
  selectedDate: string | null
  onSelectDate: (iso: string) => void
  onCycleStatus: (task: Task) => void
  onDelete: (id: string) => void
}) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })

  const days = getMonthGrid(cursor.year, cursor.month)
  const tasksByDate = new Map<string, Task[]>()
  for (const task of tasks) {
    if (!task.scheduledDate) continue
    const list = tasksByDate.get(task.scheduledDate) ?? []
    list.push(task)
    tasksByDate.set(task.scheduledDate, list)
  }

  function shiftMonth(delta: number) {
    setCursor(({ year, month }) => {
      const next = new Date(year, month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  function goToday() {
    const now = new Date()
    setCursor({ year: now.getFullYear(), month: now.getMonth() })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100">
          {MONTH_NAMES[cursor.month]} {cursor.year}
        </h1>
        <div className="flex items-center gap-1 text-sm">
          <button
            onClick={() => shiftMonth(-1)}
            className="rounded-md px-2 py-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            ‹
          </button>
          <button
            onClick={goToday}
            className="rounded-md px-2 py-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Today
          </button>
          <button
            onClick={() => shiftMonth(1)}
            className="rounded-md px-2 py-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-xs font-medium text-neutral-400">
        {WEEKDAY_NAMES.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-[repeat(6,minmax(7rem,1fr))] gap-px overflow-y-auto rounded-lg border border-neutral-100 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800">
        {days.map((date) => (
          <DayCell
            key={toISODate(date)}
            date={date}
            inCurrentMonth={isSameMonth(date, cursor.year, cursor.month)}
            selected={toISODate(date) === selectedDate}
            tasks={tasksByDate.get(toISODate(date)) ?? []}
            onSelect={onSelectDate}
            onCycleStatus={onCycleStatus}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  )
}
