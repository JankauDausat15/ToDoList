/**
 * ============================================================================
 * PENGOLAH DATA REKAP & DIAGRAM KURVA ANALITIK TUGAS (TASK ANALYTICS)
 * ============================================================================
 * File: frontend-ToDoList/src/utils/taskAnalytics.ts
 * Fungsi Utama:
 * Menghitung statistik langsung (real-time) dari seluruh tugas milik user aktif:
 * 1. Rekap status dashboard: Total, To Do, In Progress, Done, & rata-rata progres (%).
 * 2. Pengelompokan data untuk Diagram Kurva Mingguan (Sen–Min), Bulanan (Jan–Des),
 *    dan Tahunan (lintas tahun) berdasarkan tanggal tugas yang dibuat oleh user.
 * 3. Pembentuk path SVG kurva mulus (Smooth Cubic Bezier Curve).
 * ============================================================================
 */
import type { TodoItemData } from '../types'

export type AnalyticsPeriod = 'weekly' | 'monthly' | 'yearly'

export interface TaskStatusSummary {
  total: number
  todo: number
  inProgress: number
  done: number
  averageProgressPct: number
}

export interface CurvePointData {
  label: string
  fullLabel: string
  total: number
  todo: number
  inProgress: number
  done: number
  avgProgress: number
}

// Kamus nama bulan Indonesia & Inggris -> indeks bulan (0 = Jan .. 11 = Des)
const MONTH_NAME_MAP: Record<string, number> = {
  jan: 0, january: 0, januari: 0,
  feb: 1, february: 1, februari: 1,
  mar: 2, march: 2, maret: 2,
  apr: 3, april: 3,
  may: 4, mei: 4,
  jun: 5, june: 5, juni: 5,
  jul: 6, july: 6, juli: 6,
  aug: 7, august: 7, agu: 7, agustus: 7,
  sep: 8, september: 8, sept: 8,
  oct: 9, october: 9, okt: 9, oktober: 9,
  nov: 10, november: 10,
  dec: 11, december: 11, des: 11, desember: 11,
}

const SHORT_MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const SHORT_DAYS_MON_FIRST = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

/**
 * KATA KUNCI: HITUNG REKAP STATUS TUGAS - Menghitung Total, To Do, In Progress, Done sesuai papan Kanban
 */
export function getTaskStatusSummary(tasks: TodoItemData[]): TaskStatusSummary {
  let todo = 0
  let inProgress = 0
  let done = 0
  let progressPctSum = 0

  for (const item of tasks) {
    if (item.kanbanStatus === 'done' || item.completed) {
      done += 1
    } else if (item.kanbanStatus === 'in_progress') {
      inProgress += 1
    } else {
      todo += 1
    }

    const curr =
      item.progressCurrent ??
      (item.kanbanStatus === 'done' || item.completed
        ? 10
        : item.kanbanStatus === 'in_progress'
        ? 5
        : 0)
    const tot = item.progressTotal && item.progressTotal > 0 ? item.progressTotal : 10
    progressPctSum += Math.min(100, Math.round((curr / tot) * 100))
  }

  const total = tasks.length
  const averageProgressPct = total > 0 ? Math.round(progressPctSum / total) : 0

  return { total, todo, inProgress, done, averageProgressPct }
}

/**
 * Membaca berbagai format tanggal tugas ('25 Nov 2026', '10 Des 2026', '2026-11-25', 'Hari Ini')
 * menjadi objek Date lokal tanpa pergeseran zona waktu.
 */
export function parseFlexibleTaskDate(dateStr?: string): Date | null {
  const raw = (dateStr || '').trim()
  if (!raw) return null

  const lower = raw.toLowerCase()
  const now = new Date()
  now.setHours(0, 0, 0, 0)

  if (lower.includes('hari ini') || lower.includes('today')) {
    return now
  }
  if (lower.includes('besok') || lower.includes('tomorrow')) {
    const tmr = new Date(now)
    tmr.setDate(tmr.getDate() + 1)
    return tmr
  }

  // Format YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-').map(Number)
    return new Date(y, m - 1, d)
  }

  // Format DD MMM YYYY atau DD MMM (contoh: '25 Nov 2026', '10 Des 2026')
  const match = raw.match(/(\d{1,2})\s+([A-Za-z]+)(?:\s+(\d{4}))?/)
  if (match) {
    const day = parseInt(match[1], 10)
    const monthKey = match[2].toLowerCase()
    const monthIndex = MONTH_NAME_MAP[monthKey]
    const year = match[3] ? parseInt(match[3], 10) : now.getFullYear()
    if (monthIndex !== undefined && !Number.isNaN(day)) {
      return new Date(year, monthIndex, day)
    }
  }

  const fallback = new Date(raw)
  if (!Number.isNaN(fallback.getTime())) {
    fallback.setHours(0, 0, 0, 0)
    return fallback
  }

  return null
}

/**
 * Mengambil tanggal pembuatan tugas dari field `createdAt` MySQL
 * atau timestamp milidetik pada ID (`task-179558...`).
 */
export function getTaskCreatedDate(task: TodoItemData): Date | null {
  if (task.createdAt) {
    const parsed = new Date(task.createdAt)
    if (!Number.isNaN(parsed.getTime())) {
      parsed.setHours(0, 0, 0, 0)
      return parsed
    }
  }

  const idMatch = task.id.match(/^task-(\d{12,})$/)
  if (idMatch) {
    const d = new Date(Number(idMatch[1]))
    if (!Number.isNaN(d.getTime())) {
      d.setHours(0, 0, 0, 0)
      return d
    }
  }

  return null
}

/**
 * Mengambil status kanban terstandardisasi untuk satu tugas ('todo' | 'in_progress' | 'done').
 */
export function getTaskStatusKind(item: TodoItemData): 'todo' | 'in_progress' | 'done' {
  if (item.kanbanStatus === 'done' || item.completed) return 'done'
  if (item.kanbanStatus === 'in_progress') return 'in_progress'
  return 'todo'
}

/**
 * Menentukan tanggal utama tugas (prioritaskan tanggal deadline, lalu tanggal dibuat).
 */
export function resolveTaskPrimaryDate(task: TodoItemData): Date {
  const due = parseFlexibleTaskDate(task.dueDate)
  if (due) return due

  const created = getTaskCreatedDate(task)
  if (created) return created

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

/**
 * Mengelompokkan array tasks menjadi 1 titik ringkasan kurva.
 */
function summarizeBucket(label: string, fullLabel: string, bucketTasks: TodoItemData[]): CurvePointData {
  const summary = getTaskStatusSummary(bucketTasks)
  return {
    label,
    fullLabel,
    total: summary.total,
    todo: summary.todo,
    inProgress: summary.inProgress,
    done: summary.done,
    avgProgress: summary.averageProgressPct,
  }
}

/**
 * KATA KUNCI: DATA DIAGRAM KURVA ANALITIK
 * Mengubah daftar tugas user menjadi titik data grafik Mingguan, Bulanan, atau Tahunan.
 * Parameter opsional `referenceDate` dipakai agar kurva Mingguan ikut bergeser sesuai tanggal yang diklik di Kalender.
 */
export function buildTaskCurveSeries(
  tasks: TodoItemData[],
  period: AnalyticsPeriod,
  selectedYear?: number,
  referenceDate?: Date
): CurvePointData[] {
  const anchor = referenceDate ? new Date(referenceDate) : new Date()
  anchor.setHours(0, 0, 0, 0)
  const targetYear = selectedYear ?? anchor.getFullYear()

  // 1. MINGGUAN: 7 hari minggu dari tanggal acuan (Senin s/d Minggu)
  if (period === 'weekly') {
    const dayOfWeek = anchor.getDay() // 0 = Min, 1 = Sen, ...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const monday = new Date(anchor)
    monday.setDate(anchor.getDate() + diffToMonday)

    return SHORT_DAYS_MON_FIRST.map((dayLabel, idx) => {
      const slotDate = new Date(monday)
      slotDate.setDate(monday.getDate() + idx)
      const slotTime = slotDate.getTime()

      const matched = tasks.filter(
        (task) => resolveTaskPrimaryDate(task).getTime() === slotTime
      )

      const fullLabel = `${dayLabel}, ${slotDate.getDate()} ${SHORT_MONTHS_ID[slotDate.getMonth()]} ${slotDate.getFullYear()}`
      return summarizeBucket(dayLabel, fullLabel, matched)
    })
  }

  // 2. BULANAN: 12 bulan (Jan – Des) pada tahun terpilih
  if (period === 'monthly') {
    return SHORT_MONTHS_ID.map((monthLabel, monthIdx) => {
      const matched = tasks.filter((task) => {
        const d = resolveTaskPrimaryDate(task)
        return d.getFullYear() === targetYear && d.getMonth() === monthIdx
      })
      return summarizeBucket(monthLabel, `${monthLabel} ${targetYear}`, matched)
    })
  }

  // 3. TAHUNAN: Rentang tahun lintas tugas user (minimal 5 tahun sekitar tahun aktif)
  const baseYr = anchor.getFullYear()
  const yearsSet = new Set<number>([
    baseYr - 1,
    baseYr,
    baseYr + 1,
    baseYr + 2,
    baseYr + 3,
  ])
  for (const task of tasks) {
    yearsSet.add(resolveTaskPrimaryDate(task).getFullYear())
  }

  const sortedYears = Array.from(yearsSet).sort((a, b) => a - b)
  return sortedYears.map((yr) => {
    const matched = tasks.filter((task) => resolveTaskPrimaryDate(task).getFullYear() === yr)
    return summarizeBucket(String(yr), `Tahun ${yr}`, matched)
  })
}

/**
 * KATA KUNCI: PEMBUAT GARIS KURVA SVG - Mengubah koordinat titik menjadi garis kurva mulus (Cubic Bezier)
 */
export function buildSmoothCurvePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i]
    const next = points[i + 1]
    const midX = (curr.x + next.x) / 2
    d += ` C ${midX.toFixed(1)} ${curr.y.toFixed(1)}, ${midX.toFixed(1)} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`
  }
  return d
}

/**
 * Membentuk area tertutup di bawah kurva SVG agar bisa diberi warna gradasi.
 */
export function buildSmoothAreaPath(points: { x: number; y: number }[], baselineY: number): string {
  if (points.length === 0) return ''
  const line = buildSmoothCurvePath(points)
  const last = points[points.length - 1]
  const first = points[0]
  return `${line} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`
}

export const INDONESIAN_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export const INDONESIAN_SHORT_DAYS_MON = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
export const INDONESIAN_FULL_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

/**
 * Mengecek apakah dua tanggal lokal jatuh pada hari, bulan, dan tahun yang sama.
 */
export function isSameLocalDate(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

/**
 * KATA KUNCI: HELPER TANGGAL MINGGU KALENDER - Menghasilkan 7 tanggal (Senin–Minggu) dari tanggal acuan.
 */
export function getMondayWeekDates(anchorDate: Date): Date[] {
  const base = new Date(anchorDate)
  base.setHours(0, 0, 0, 0)
  const dayOfWeek = base.getDay() // 0 = Minggu, 1 = Senin, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(base)
  monday.setDate(base.getDate() + diffToMonday)

  return Array.from({ length: 7 }, (_, idx) => {
    const slot = new Date(monday)
    slot.setDate(monday.getDate() + idx)
    return slot
  })
}

export interface MonthWeekRange {
  weekNumber: number
  label: string
  startDay: number
  endDay: number
}

/**
 * Membagi tanggal 1..akhir bulan menjadi minggu-minggu sesuai baris kalender (Minggu–Sabtu).
 */
export function getMonthWeekRanges(year: number, monthIndex: number): MonthWeekRange[] {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const ranges: MonthWeekRange[] = []
  let currentStart = 1
  let weekNum = 1

  for (let d = 1; d <= daysInMonth; d++) {
    const dayOfWeek = new Date(year, monthIndex, d).getDay()
    const isEndOfRow = dayOfWeek === 6 || d === daysInMonth
    if (isEndOfRow) {
      ranges.push({
        weekNumber: weekNum,
        label: `Minggu ${weekNum}`,
        startDay: currentStart,
        endDay: d,
      })
      weekNum += 1
      currentStart = d + 1
    }
  }

  return ranges
}
