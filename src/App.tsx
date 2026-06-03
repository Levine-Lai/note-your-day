import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import './App.css'

type DayEntry = {
  date: string
  text: string
  updatedAt: string
}

type CalendarCell = {
  date: Date
  key: string
  day: number
  inMonth: boolean
}

const STORAGE_KEY = 'note-your-day.entries.v1'
const entryColor = '#7eb6a7'
const entryTextColor = '#103b34'
const weekDays = ['一', '二', '三', '四', '五', '六', '日']

function App() {
  const todayKey = getDateKey(new Date())
  const [entries, setEntries] = useState<Record<string, DayEntry>>(() =>
    readEntries(),
  )
  const [cursorMonth, setCursorMonth] = useState(() => startOfMonth(new Date()))
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [draftText, setDraftText] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  const monthCells = useMemo(
    () => buildCalendarCells(cursorMonth),
    [cursorMonth],
  )

  const editingEntry = editingKey ? entries[editingKey] : undefined
  const editingDate = editingKey ? parseDateKey(editingKey) : null
  const canSave = draftText.trim().length > 0
  const isDirty = draftText !== (editingEntry?.text ?? '')

  function openEditor(cell: CalendarCell) {
    const entry = entries[cell.key]
    setEditingKey(cell.key)
    setDraftText(entry?.text ?? '')

    if (!cell.inMonth) {
      setCursorMonth(startOfMonth(cell.date))
    }
  }

  function closeEditor() {
    setEditingKey(null)
    setDraftText('')
  }

  function shiftMonth(step: number) {
    setCursorMonth((current) => addMonths(current, step))
  }

  function goToday() {
    setCursorMonth(startOfMonth(new Date()))
  }

  function saveEntry() {
    if (!editingKey) {
      return
    }

    const text = draftText.trim()
    if (!text) {
      return
    }

    setEntries((current) => ({
      ...current,
      [editingKey]: {
        date: editingKey,
        text,
        updatedAt: new Date().toISOString(),
      },
    }))
    closeEditor()
  }

  function deleteEntry() {
    if (!editingKey) {
      return
    }

    setEntries((current) => {
      const next = { ...current }
      delete next[editingKey]
      return next
    })
    closeEditor()
  }

  return (
    <main className="app-shell">
      <section className="top-bar" aria-label="当前月份">
        <h1>{formatMonthTitle(cursorMonth)}</h1>
        <div className="top-actions">
          <button
            className="icon-button"
            type="button"
            aria-label="上个月"
            title="上个月"
            onClick={() => shiftMonth(-1)}
          >
            <ChevronLeft size={20} strokeWidth={2.2} />
          </button>
          <button
            className="icon-button"
            type="button"
            aria-label="回到今天"
            title="今天"
            onClick={goToday}
          >
            <CalendarCheck size={19} strokeWidth={2.2} />
          </button>
          <button
            className="icon-button"
            type="button"
            aria-label="下个月"
            title="下个月"
            onClick={() => shiftMonth(1)}
          >
            <ChevronRight size={20} strokeWidth={2.2} />
          </button>
        </div>
      </section>

      <section className="visual-panel" aria-label="日历">
        <div className="week-row" aria-hidden="true">
          {weekDays.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="day-grid">
          {monthCells.map((cell) => {
            const entry = entries[cell.key]
            const isToday = cell.key === todayKey
            const isEditing = cell.key === editingKey
            const cellStyle = getCellStyle(entry)

            return (
              <button
                className={[
                  'day-cell',
                  cell.inMonth ? '' : 'is-outside',
                  entry ? 'has-entry' : '',
                  isToday ? 'is-today' : '',
                  isEditing ? 'is-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                type="button"
                key={cell.key}
                style={cellStyle}
                aria-label={`${formatAccessibleDate(cell.date)}${
                  entry ? `，${entry.text.slice(0, 24)}` : ''
                }`}
                onClick={() => openEditor(cell)}
              >
                <span>{cell.day}</span>
                {entry ? <i aria-hidden="true" /> : null}
              </button>
            )
          })}
        </div>
      </section>

      {editingKey && editingDate ? (
        <div className="modal-backdrop" role="presentation" onClick={closeEditor}>
          <section
            className="entry-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={formatDateTitle(editingDate)}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dialog-head">
              <h2>{formatDateTitle(editingDate)}</h2>
              <button
                className="icon-button"
                type="button"
                aria-label="关闭"
                title="关闭"
                onClick={closeEditor}
              >
                <X size={18} strokeWidth={2.2} />
              </button>
            </div>

            <textarea
              aria-label="记录内容"
              value={draftText}
              autoFocus
              onChange={(event) => setDraftText(event.target.value)}
            />

            <div className="dialog-actions">
              <button
                className="icon-button danger"
                type="button"
                aria-label="清空这天"
                title="清空"
                disabled={!editingEntry}
                onClick={deleteEntry}
              >
                <Trash2 size={18} strokeWidth={2.1} />
              </button>

              <button
                className="save-button"
                type="button"
                disabled={!canSave || !isDirty}
                onClick={saveEntry}
              >
                <Save size={18} strokeWidth={2.1} />
                保存
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  )
}

function readEntries(): Record<string, DayEntry> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return {}
    }

    const parsed = JSON.parse(stored) as Record<string, Partial<DayEntry>>

    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([, entry]) => typeof entry.text === 'string')
        .map(([key, entry]) => [
          key,
          {
            date: typeof entry.date === 'string' ? entry.date : key,
            text: entry.text ?? '',
            updatedAt:
              typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
          },
        ]),
    )
  } catch {
    return {}
  }
}

function buildCalendarCells(month: Date): CalendarCell[] {
  const first = startOfMonth(month)
  const offset = (first.getDay() + 6) % 7
  const start = addDays(first, -offset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(start, index)
    return {
      date,
      key: getDateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === first.getMonth(),
    }
  })
}

function getCellStyle(entry: DayEntry | undefined): CSSProperties {
  if (!entry) {
    return {}
  }

  const strength = Math.min(entry.text.length / 160, 1)
  const alpha = 0.32 + strength * 0.46
  const rgb = hexToRgb(entryColor)

  return {
    backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`,
    borderColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.72)`,
    color: entryTextColor,
  }
}

function hexToRgb(hex: string) {
  const value = hex.replace('#', '')
  const parsed = Number.parseInt(value, 16)
  return {
    r: (parsed >> 16) & 255,
    g: (parsed >> 8) & 255,
    b: parsed & 255,
  }
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

function getDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatMonthTitle(date: Date) {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`
}

function formatDateTitle(date: Date) {
  const day = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()]
  return `${date.getMonth() + 1}月${date.getDate()}日 周${day}`
}

function formatAccessibleDate(date: Date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

export default App
