import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Save,
  Trash2,
} from 'lucide-react'
import './App.css'

type MoodKey = 'calm' | 'bright' | 'soft' | 'low' | 'clear'

type DayEntry = {
  date: string
  mood: MoodKey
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

const moods: Array<{
  key: MoodKey
  label: string
  color: string
  text: string
}> = [
  { key: 'calm', label: '静', color: '#7eb6a7', text: '#103b34' },
  { key: 'bright', label: '亮', color: '#efc75e', text: '#49360a' },
  { key: 'soft', label: '柔', color: '#de929b', text: '#4b1f26' },
  { key: 'clear', label: '清', color: '#8fa9d6', text: '#172d52' },
  { key: 'low', label: '沉', color: '#9d99a8', text: '#272332' },
]

const weekDays = ['一', '二', '三', '四', '五', '六', '日']

function App() {
  const todayKey = getDateKey(new Date())
  const [entries, setEntries] = useState<Record<string, DayEntry>>(() =>
    readEntries(),
  )
  const [selectedKey, setSelectedKey] = useState(todayKey)
  const [cursorMonth, setCursorMonth] = useState(() => startOfMonth(new Date()))
  const selectedEntry = entries[selectedKey]
  const [draftText, setDraftText] = useState(selectedEntry?.text ?? '')
  const [draftMood, setDraftMood] = useState<MoodKey>(
    selectedEntry?.mood ?? 'calm',
  )
  const [saveState, setSaveState] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  const monthCells = useMemo(
    () => buildCalendarCells(cursorMonth),
    [cursorMonth],
  )

  const monthEntries = useMemo(() => {
    const monthKey = formatMonthKey(cursorMonth)
    return Object.values(entries).filter((entry) =>
      entry.date.startsWith(monthKey),
    )
  }, [cursorMonth, entries])

  const streak = useMemo(() => getCurrentStreak(entries, todayKey), [
    entries,
    todayKey,
  ])

  const selectedDate = parseDateKey(selectedKey)
  const selectedMood = moods.find((mood) => mood.key === draftMood) ?? moods[0]
  const canSave = draftText.trim().length > 0
  const isDirty =
    draftText !== (selectedEntry?.text ?? '') ||
    draftMood !== (selectedEntry?.mood ?? 'calm')

  function selectDate(cell: CalendarCell) {
    setSelectedKey(cell.key)
    loadDraft(cell.key)
    if (!cell.inMonth) {
      setCursorMonth(startOfMonth(cell.date))
    }
  }

  function loadDraft(key: string) {
    const entry = entries[key]
    setDraftText(entry?.text ?? '')
    setDraftMood(entry?.mood ?? 'calm')
    setSaveState('')
  }

  function shiftMonth(step: number) {
    setCursorMonth((current) => addMonths(current, step))
  }

  function goToday() {
    const today = new Date()
    const key = getDateKey(today)
    setSelectedKey(key)
    loadDraft(key)
    setCursorMonth(startOfMonth(today))
  }

  function saveEntry() {
    const text = draftText.trim()
    if (!text) {
      return
    }

    setEntries((current) => ({
      ...current,
      [selectedKey]: {
        date: selectedKey,
        mood: draftMood,
        text,
        updatedAt: new Date().toISOString(),
      },
    }))
    setSaveState('已保存')
  }

  function deleteEntry() {
    setEntries((current) => {
      const next = { ...current }
      delete next[selectedKey]
      return next
    })
    setDraftText('')
    setDraftMood('calm')
    setSaveState('已清空')
  }

  return (
    <main className="app-shell">
      <section className="top-bar" aria-label="当前月份">
        <div>
          <p className="eyebrow">{formatMonthTitle(cursorMonth)}</p>
          <h1>{formatDateTitle(selectedDate)}</h1>
        </div>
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

      <section className="visual-panel" aria-label="记录总览">
        <div className="month-summary" aria-label="本月记录概览">
          <span>本月 {monthEntries.length} 天</span>
          <span>连续 {streak} 天</span>
        </div>

        <div className="week-row" aria-hidden="true">
          {weekDays.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="day-grid">
          {monthCells.map((cell) => {
            const entry = entries[cell.key]
            const mood = entry
              ? moods.find((item) => item.key === entry.mood) ?? moods[0]
              : null
            const isToday = cell.key === todayKey
            const isSelected = cell.key === selectedKey
            const cellStyle = getCellStyle(entry, mood)

            return (
              <button
                className={[
                  'day-cell',
                  cell.inMonth ? '' : 'is-outside',
                  entry ? 'has-entry' : '',
                  isToday ? 'is-today' : '',
                  isSelected ? 'is-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                type="button"
                key={cell.key}
                style={cellStyle}
                aria-label={`${formatAccessibleDate(cell.date)}${
                  entry ? `，${entry.text.slice(0, 24)}` : ''
                }`}
                onClick={() => selectDate(cell)}
              >
                <span>{cell.day}</span>
                {entry ? <i aria-hidden="true" /> : null}
              </button>
            )
          })}
        </div>
      </section>

      <section className="editor-panel" aria-label="记录编辑">
        <div className="editor-head">
          <div>
            <p className="eyebrow">{selectedKey === todayKey ? '今天' : '记录'}</p>
            <h2>{formatEditorTitle(selectedDate)}</h2>
          </div>
          <div
            className="mood-chip"
            style={
              {
                '--chip-bg': selectedMood.color,
                '--chip-text': selectedMood.text,
              } as CSSProperties
            }
          >
            {selectedMood.label}
          </div>
        </div>

        <textarea
          aria-label="记录内容"
          value={draftText}
          placeholder="写几句，也可以写很长。"
          onChange={(event) => setDraftText(event.target.value)}
        />

        <div className="mood-row" aria-label="心情颜色">
          {moods.map((mood) => (
            <button
              className={mood.key === draftMood ? 'mood-dot is-active' : 'mood-dot'}
              type="button"
              key={mood.key}
              aria-label={mood.label}
              title={mood.label}
              style={
                {
                  '--dot-bg': mood.color,
                  '--dot-text': mood.text,
                } as CSSProperties
              }
              onClick={() => setDraftMood(mood.key)}
            >
              {mood.label}
            </button>
          ))}
        </div>

        <div className="editor-actions">
          <button
            className="icon-button danger"
            type="button"
            aria-label="清空这天"
            title="清空"
            disabled={!selectedEntry}
            onClick={deleteEntry}
          >
            <Trash2 size={18} strokeWidth={2.1} />
          </button>

          <span className="save-state" aria-live="polite">
            {isDirty ? '未保存' : saveState}
          </span>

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
    </main>
  )
}

function readEntries(): Record<string, DayEntry> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return {}
    }
    return JSON.parse(stored) as Record<string, DayEntry>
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

function getCellStyle(
  entry: DayEntry | undefined,
  mood: (typeof moods)[number] | null,
): CSSProperties {
  if (!entry || !mood) {
    return {}
  }

  const strength = Math.min(entry.text.length / 120, 1)
  const alpha = 0.38 + strength * 0.44
  const rgb = hexToRgb(mood.color)

  return {
    backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`,
    borderColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.72)`,
    color: mood.text,
  }
}

function getCurrentStreak(entries: Record<string, DayEntry>, todayKey: string) {
  let streak = 0
  let date = parseDateKey(todayKey)

  while (entries[getDateKey(date)]) {
    streak += 1
    date = addDays(date, -1)
  }

  return streak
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

function formatMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatMonthTitle(date: Date) {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`
}

function formatDateTitle(date: Date) {
  const day = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()]
  return `${date.getMonth() + 1}月${date.getDate()}日 周${day}`
}

function formatEditorTitle(date: Date) {
  return `${date.getMonth() + 1}.${date.getDate()}`
}

function formatAccessibleDate(date: Date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

export default App
