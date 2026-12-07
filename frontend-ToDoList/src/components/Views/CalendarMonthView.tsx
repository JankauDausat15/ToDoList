/**
 * ============================================================================
 * TAMPILAN KALENDER MONOKROM & JADWAL TERINTEGRASI (CALENDAR MONTH VIEW)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Views/CalendarMonthView.tsx
 * Fungsi Utama:
 * Menampilkan kalender interaktif berbasis data nyata dari Dashboard/Kanban:
 * 1. Panel Kiri: Navigasi Kalender Bulanan (klik tanggal untuk memilih hari
 *    aktif, indikator monokrom hitam-putih elegan untuk tanggal dengan tugas).
 * 2. Panel Kanan (Full Kalender Kotak-Kotak):
 *    - Mode Mingguan : Kotak 7 hari (Sen–Min) & daftar tugas per tanggal di minggu ini.
 *    - Mode Bulanan  : Ringkasan per minggu & kotak per tanggal dalam bulan aktif.
 *    - Mode Tahunan  : Grid 12 bulan (Jan–Des) berisi daftar tugas di tiap bulan.
 *    Seluruh warna menggunakan tema dasar web (hitam putih elegan).
 * ============================================================================
 */
import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Plus,
  Trash2,
  Calendar as CalendarIcon,
  CircleDashed,
  Clock,
  CheckCircle2,
  Layers,
} from 'lucide-react'
import type { AppTheme, TaskGroupData, TodoItemData } from '../../types'
import { isCalendarCellPast } from '../../utils/dateValidation'
import {
  resolveTaskPrimaryDate,
  getTaskStatusSummary,
  getTaskStatusKind,
  getMondayWeekDates,
  getMonthWeekRanges,
  isSameLocalDate,
  INDONESIAN_MONTHS,
  INDONESIAN_SHORT_DAYS_MON,
  INDONESIAN_FULL_DAYS,
  type AnalyticsPeriod,
} from '../../utils/taskAnalytics'

interface CalendarMonthViewProps {
  theme?: AppTheme
  groups?: TaskGroupData[]
  onSelectTask?: (task: TodoItemData) => void
  onOpenCreateTask?: () => void
  isNewUser?: boolean
}

interface CalendarEventItem {
  id: string
  dayNum: number
  month: number // 0-indexed: 10 = Nov, 11 = Des, 0 = Jan, ...
  year: number
  title: string
  category: string
  time: string
}

type StatusFilter = 'all' | 'todo' | 'in_progress' | 'done'

const EN_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const SHORT_MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

// Agenda Kegiatan Demo (hanya muncul bila mode akun demo / isNewUser = false)
const INITIAL_EVENTS: CalendarEventItem[] = [
  {
    id: 'e-nov-1',
    dayNum: 14,
    month: 10,
    year: 2026,
    title: 'Monitoring & Evaluasi PKL Industri Minggu Ke-2',
    category: 'PKL Industri',
    time: '08:00 AM - 12:00 PM',
  },
  {
    id: 'e-nov-2',
    dayNum: 20,
    month: 10,
    year: 2026,
    title: 'Simulasi CBT Ujian PSAJ Teori Tahap 1',
    category: 'PSAJ Sekolah',
    time: '08:00 AM - 11:30 AM',
  },
  {
    id: 'e-nov-3',
    dayNum: 25,
    month: 10,
    year: 2026,
    title: 'Batas Pengumpulan Draf Laporan PKL',
    category: 'PKL Industri',
    time: '11:59 PM',
  },
  {
    id: 'e-des-1',
    dayNum: 10,
    month: 11,
    year: 2026,
    title: 'Kunjungan Guru Pembimbing ke Industri Mitra PKL',
    category: 'PKL Industri',
    time: '09:00 AM - 02:00 PM',
  },
  {
    id: 'e-jan-1',
    dayNum: 15,
    month: 0,
    year: 2027,
    title: 'Verifikasi Portofolio & Uji Coba Pra-UKK',
    category: 'UKK Kejuruan',
    time: '08:30 AM - 03:00 PM',
  },
]

// Helper gaya badge status monokrom (hitam putih elegan konsisten dengan KanbanView)
function getMonochromeStatusMeta(
  statusKind: 'todo' | 'in_progress' | 'done',
  isDark: boolean
) {
  if (statusKind === 'done') {
    return {
      label: 'Done',
      Icon: CheckCircle2,
      pillClass: isDark
        ? 'bg-white text-zinc-950 border-white font-semibold'
        : 'bg-[#1C1D22] text-white border-[#1C1D22] font-semibold',
    }
  }
  if (statusKind === 'in_progress') {
    return {
      label: 'In Progress',
      Icon: Clock,
      pillClass: isDark
        ? 'bg-zinc-800 text-zinc-100 border-zinc-600 font-semibold'
        : 'bg-zinc-100 text-zinc-900 border-zinc-300 font-semibold',
    }
  }
  return {
    label: 'To Do',
    Icon: CircleDashed,
    pillClass: isDark
      ? 'bg-zinc-900 text-zinc-300 border-zinc-700 font-medium'
      : 'bg-white text-zinc-700 border-zinc-200 font-medium',
  }
}

export const CalendarMonthView: React.FC<CalendarMonthViewProps> = ({
  theme = 'light',
  groups = [],
  onSelectTask,
  onOpenCreateTask,
  isNewUser = false,
}) => {
  const isDark = theme === 'dark'

  // Waktu nyata sistem sebagai titik acuan kalender
  const realNow = new Date()
  realNow.setHours(0, 0, 0, 0)
  const baseMonthIndex = realNow.getMonth()
  const baseYear = realNow.getFullYear()
  const realTodayDate = realNow.getDate()

  const [selectedDay, setSelectedDay] = useState<number>(realTodayDate)
  const [monthOffset, setMonthOffset] = useState<number>(0)
  // Mode tampilan kanan: Mingguan | Bulanan | Tahunan
  const [periodMode, setPeriodMode] = useState<AnalyticsPeriod>('weekly')
  // Filter status cepat di panel kanan (Semua | To Do | In Progress | Done)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const [customEvents, setCustomEvents] = useState<CalendarEventItem[]>([])
  const [deletedDemoEventIds, setDeletedDemoEventIds] = useState<string[]>([])
  const events: CalendarEventItem[] = [
    ...(isNewUser
      ? []
      : INITIAL_EVENTS.filter((ev) => !deletedDemoEventIds.includes(ev.id))),
    ...customEvents,
  ]

  const [activeMenuEventId, setActiveMenuEventId] = useState<string | null>(null)
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false)
  const [quickTitle, setQuickTitle] = useState('')
  const [quickTime, setQuickTime] = useState('10:00 AM - 11:30 AM')
  const [quickEventError, setQuickEventError] = useState<string | null>(null)

  // Hitung bulan & tahun aktif dari offset
  const totalMonths = baseMonthIndex + monthOffset
  const calculatedMonthIndex = ((totalMonths % 12) + 12) % 12
  const calculatedYear = baseYear + Math.floor(totalMonths / 12)
  const monthNameEn = EN_MONTH_NAMES[calculatedMonthIndex]
  const monthNameId = INDONESIAN_MONTHS[calculatedMonthIndex]

  const daysInCurrentMonth = new Date(calculatedYear, calculatedMonthIndex + 1, 0).getDate()
  const safeSelectedDay = Math.min(selectedDay, daysInCurrentMonth)
  const selectedCalendarDate = new Date(calculatedYear, calculatedMonthIndex, safeSelectedDay)

  // Tahun terpisah untuk navigasi cepat tab Tahunan (otomatis mengikuti kalender kiri kecuali diubah manual)
  const [yearlyYearOverride, setYearlyYearOverride] = useState<number | null>(null)
  const yearlyViewYear = yearlyYearOverride ?? calculatedYear
  const setYearlyViewYear = (next: number | ((prev: number) => number)) => {
    setYearlyYearOverride((prev) =>
      typeof next === 'function' ? next(prev ?? calculatedYear) : next
    )
  }

  // Lompat kalender kiri & tanggal aktif secara serempak (meski lintas bulan/tahun)
  const jumpToDate = (target: Date) => {
    const newMonthOffset =
      (target.getFullYear() - baseYear) * 12 + (target.getMonth() - baseMonthIndex)
    setMonthOffset(newMonthOffset)
    setSelectedDay(target.getDate())
    setYearlyYearOverride(null)
    setQuickEventError(null)
  }

  // KATA KUNCI: SINKRONISASI TUGAS KALENDER - Ambil semua tugas user dari dashboard & cocokkan dengan tanggal kalender
  const allTasks = groups.flatMap((g) => g.items)
  const matchesFilter = (task: TodoItemData) =>
    statusFilter === 'all' || getTaskStatusKind(task) === statusFilter

  const getTasksForDateObj = (dateObj: Date): TodoItemData[] => {
    const yr = dateObj.getFullYear()
    const mIdx = dateObj.getMonth()
    const day = dateObj.getDate()
    return allTasks.filter((task) => {
      const d = resolveTaskPrimaryDate(task)
      return d.getFullYear() === yr && d.getMonth() === mIdx && d.getDate() === day
    })
  }

  const getEventsForDateObj = (dateObj: Date): CalendarEventItem[] => {
    const yr = dateObj.getFullYear()
    const mIdx = dateObj.getMonth()
    const day = dateObj.getDate()
    return events.filter((e) => e.year === yr && e.month === mIdx && e.dayNum === day)
  }

  // Data bulan aktif untuk kalender kiri & tab Bulanan
  const activeMonthTasks = allTasks.filter((task) => {
    const d = resolveTaskPrimaryDate(task)
    return d.getFullYear() === calculatedYear && d.getMonth() === calculatedMonthIndex
  })
  const activeMonthEvents = events.filter(
    (e) => e.month === calculatedMonthIndex && e.year === calculatedYear
  )

  // Data 7 hari minggu dari tanggal yang dipilih (Senin s/d Minggu)
  const weekDates = getMondayWeekDates(selectedCalendarDate)
  const weekTasks = weekDates.flatMap((d) => getTasksForDateObj(d))
  const weekStart = weekDates[0]
  const weekEnd = weekDates[6]
  const weekRangeLabel =
    weekStart.getMonth() === weekEnd.getMonth()
      ? `${weekStart.getDate()} – ${weekEnd.getDate()} ${SHORT_MONTHS_ID[weekEnd.getMonth()]} ${weekEnd.getFullYear()}`
      : `${weekStart.getDate()} ${SHORT_MONTHS_ID[weekStart.getMonth()]} – ${weekEnd.getDate()} ${SHORT_MONTHS_ID[weekEnd.getMonth()]} ${weekEnd.getFullYear()}`

  // Data minggu-minggu dalam bulan aktif (untuk header strip tab Bulanan)
  const monthWeeks = getMonthWeekRanges(calculatedYear, calculatedMonthIndex)

  // Data tahun aktif untuk tab Tahunan + daftar tahun yang memiliki tugas user
  const yearlyTasks = allTasks.filter(
    (task) => resolveTaskPrimaryDate(task).getFullYear() === yearlyViewYear
  )
  const availableYearsSet = new Set<number>([baseYear, calculatedYear, yearlyViewYear])
  for (const t of allTasks) {
    availableYearsSet.add(resolveTaskPrimaryDate(t).getFullYear())
  }
  const availableYears = Array.from(availableYearsSet).sort((a, b) => a - b)

  // Ringkasan 4 kotak status sesuai tab aktif (Mingguan / Bulanan / Tahunan)
  const scopeTasks =
    periodMode === 'weekly'
      ? weekTasks
      : periodMode === 'monthly'
      ? activeMonthTasks
      : yearlyTasks
  const scopeSummary = getTaskStatusSummary(scopeTasks)

  // Tanggal aktif pada kalender bulanan kiri
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const firstDayIndex = new Date(calculatedYear, calculatedMonthIndex, 1).getDay()
  const daysInPrevMonth = new Date(calculatedYear, calculatedMonthIndex, 0).getDate()

  const gridCells: {
    num: number
    isPrev: boolean
    isToday?: boolean
    hasActivity?: boolean
    activityCount?: number
  }[] = []

  for (let p = firstDayIndex - 1; p >= 0; p--) {
    gridCells.push({
      num: daysInPrevMonth - p,
      isPrev: true,
    })
  }

  for (let d = 1; d <= daysInCurrentMonth; d++) {
    const isToday =
      d === realTodayDate &&
      calculatedMonthIndex === realNow.getMonth() &&
      calculatedYear === realNow.getFullYear()

    const cellDate = new Date(calculatedYear, calculatedMonthIndex, d)
    const dayTasksCount = getTasksForDateObj(cellDate).length
    const dayEventsCount = getEventsForDateObj(cellDate).length
    const totalCount = dayTasksCount + dayEventsCount

    gridCells.push({
      num: d,
      isPrev: false,
      isToday,
      hasActivity: totalCount > 0,
      activityCount: totalCount,
    })
  }

  const remaining = (7 - (gridCells.length % 7)) % 7
  for (let n = 1; n <= remaining; n++) {
    gridCells.push({
      num: n,
      isPrev: true,
    })
  }

  const handleDeleteEvent = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setCustomEvents((prev) => prev.filter((ev) => ev.id !== id))
    setDeletedDemoEventIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setActiveMenuEventId(null)
  }

  const handleCreateQuickEvent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!quickTitle.trim()) return

    const targetDay = safeSelectedDay || realTodayDate

    // KATA KUNCI: VALIDASI TANGGAL KALENDER - Tolak pembuatan agenda jika tanggal yang dipilih sebelum hari ini
    if (isCalendarCellPast(calculatedYear, calculatedMonthIndex, targetDay)) {
      setQuickEventError(
        'Tanggal agenda tidak boleh sebelum hari ini! Silakan pilih tanggal hari ini atau setelahnya.'
      )
      return
    }

    const newEv: CalendarEventItem = {
      id: `evt-${Date.now()}`,
      dayNum: targetDay,
      month: calculatedMonthIndex,
      year: calculatedYear,
      title: quickTitle.trim(),
      category: 'Agenda Kalender',
      time: quickTime,
    }
    setCustomEvents((prev) => [...prev, newEv])
    setQuickTitle('')
    setQuickEventError(null)
    setIsQuickAddOpen(false)
  }

  // Komponen helper bersama: render kartu tugas dashboard di dalam kotak tanggal/bulan (hitam putih elegan)
  const renderTaskCard = (task: TodoItemData, showDateBadge = false) => {
    const statusKind = getTaskStatusKind(task)
    const statusMeta = getMonochromeStatusMeta(statusKind, isDark)
    const StatusIcon = statusMeta.Icon
    const progCurr =
      task.progressCurrent ??
      (statusKind === 'done' ? 10 : statusKind === 'in_progress' ? 5 : 0)
    const progTot = task.progressTotal && task.progressTotal > 0 ? task.progressTotal : 10
    const progPct = Math.min(100, Math.round((progCurr / progTot) * 100))
    const taskDate = resolveTaskPrimaryDate(task)

    return (
      <div
        key={task.id}
        onClick={() => {
          jumpToDate(taskDate)
          onSelectTask?.(task)
        }}
        className={`rounded-xl p-3 border transition-all cursor-pointer group ${
          isDark
            ? 'bg-[#18181B] border-white/10 hover:border-white/25 hover:bg-[#202025]'
            : 'bg-white border-zinc-200/80 hover:border-zinc-300 hover:shadow-xs'
        }`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {showDateBadge && (
                <span
                  className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                    isDark
                      ? 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                      : 'bg-zinc-100 text-zinc-800 border border-zinc-200'
                  }`}
                >
                  {taskDate.getDate()} {SHORT_MONTHS_ID[taskDate.getMonth()]}
                </span>
              )}
              <h5
                className={`text-[13px] font-semibold leading-snug truncate ${
                  isDark ? 'text-zinc-100 group-hover:text-white' : 'text-zinc-900'
                }`}
              >
                {task.text}
              </h5>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-zinc-400">
              <span className={isDark ? 'text-zinc-400' : 'text-zinc-500'}>
                {task.tag || 'Umum'}
              </span>
              <span>•</span>
              <span className="tabular-nums">Progres {progCurr}/{progTot}</span>
            </div>

            {task.notes && (
              <p
                className={`text-[11px] mt-1 line-clamp-1 leading-relaxed ${
                  isDark ? 'text-zinc-400/90' : 'text-zinc-500'
                }`}
              >
                {task.notes}
              </p>
            )}
          </div>

          <span
            className={`shrink-0 text-[10px] px-2.5 py-1 rounded-full border flex items-center gap-1 ${statusMeta.pillClass}`}
          >
            <StatusIcon size={11} strokeWidth={2.3} />
            <span>{statusMeta.label}</span>
          </span>
        </div>

        {/* Mini progress bar monokrom konsisten dengan KanbanView */}
        <div
          className={`w-full h-1 rounded-full overflow-hidden mt-2.5 ${
            isDark ? 'bg-zinc-800' : 'bg-zinc-100'
          }`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isDark ? 'bg-zinc-200' : 'bg-zinc-900'
            }`}
            style={{ width: `${progPct}%` }}
          />
        </div>
      </div>
    )
  }

  // Render kartu agenda manual (bila user menambah agenda khusus di kalender)
  const renderManualEventCard = (evt: CalendarEventItem) => {
    const isMenuOpen = activeMenuEventId === evt.id
    return (
      <div
        key={evt.id}
        onClick={() => setSelectedDay(evt.dayNum)}
        className={`rounded-xl p-3 border transition-all cursor-pointer flex items-center justify-between gap-3 relative ${
          isDark
            ? 'bg-[#18181B] border-white/10 hover:border-white/25'
            : 'bg-white border-zinc-200/80 hover:border-zinc-300'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[11px] font-semibold tabular-nums border ${
              isDark
                ? 'bg-zinc-800 text-zinc-200 border-zinc-700'
                : 'bg-zinc-100 text-zinc-800 border-zinc-200'
            }`}
          >
            {evt.dayNum}
          </div>
          <div className="min-w-0">
            <h5 className={`text-[13px] font-semibold truncate ${isDark ? 'text-white' : 'text-zinc-900'}`}>
              {evt.title}
            </h5>
            <p className="text-[11px] text-zinc-400 truncate">
              {evt.category} • {evt.time}
            </p>
          </div>
        </div>

        {/* KATA KUNCI: KALENDER KARTU AGENDA KANAN - Menu opsi hapus agenda kalender */}
        <div className="relative shrink-0">
          {/* KATA KUNCI: BUTTON MENU EVENT KALENDER - Ikon titik tiga di kartu agenda untuk buka opsi hapus */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setActiveMenuEventId(isMenuOpen ? null : evt.id)
            }}
            className="w-6 h-6 flex items-center justify-center rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <MoreVertical size={13} />
          </button>

          {isMenuOpen && (
            <div
              className={`absolute right-0 top-7 z-30 w-32 rounded-xl p-1 shadow-xl border ${
                isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-900'
              }`}
            >
              {/* KATA KUNCI: BUTTON HAPUS EVENT KALENDER - Hapus agenda terpilih dari daftar kalender */}
              <button
                type="button"
                onClick={(e) => handleDeleteEvent(evt.id, e)}
                className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-left cursor-pointer"
              >
                <Trash2 size={12} className="text-zinc-500" />
                <span>Hapus Event</span>
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Helper bersama untuk kotak tanggal pada tab Mingguan & Bulanan
  const renderScheduleDateBox = (params: {
    key: string
    dateObj: Date
    isDaySelected: boolean
    isTodayDate: boolean
    prefixDayShort?: string
    allDayTasks: TodoItemData[]
    filteredTasks: TodoItemData[]
    dayEvents: CalendarEventItem[]
    onSelectBox: () => void
  }) => {
    const {
      key,
      dateObj,
      isDaySelected,
      isTodayDate,
      prefixDayShort,
      allDayTasks,
      filteredTasks,
      dayEvents,
      onSelectBox,
    } = params
    const totalFiltered = filteredTasks.length + dayEvents.length
    const summary = getTaskStatusSummary(allDayTasks)

    return (
      <div
        key={key}
        onClick={onSelectBox}
        className={`rounded-2xl p-4 border transition-all ${
          isDaySelected
            ? isDark
              ? 'bg-[#202025] border-white/40 ring-1 ring-white/15'
              : 'bg-[#FAFAFA] border-zinc-900 ring-1 ring-zinc-900/10'
            : isDark
            ? 'bg-[#141417] border-white/10 hover:border-white/20'
            : 'bg-[#FAFAFA] border-zinc-200/80 hover:border-zinc-300'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-zinc-200/60 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums ${
                isDaySelected
                  ? isDark ? 'bg-white text-zinc-950' : 'bg-[#1C1D22] text-white'
                  : isDark ? 'bg-zinc-800 text-zinc-200' : 'bg-white border border-zinc-200 text-zinc-800'
              }`}
            >
              {dateObj.getDate()}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                {prefixDayShort ? `${prefixDayShort} • ` : ''}
                {INDONESIAN_FULL_DAYS[dateObj.getDay()]}, {dateObj.getDate()}{' '}
                {INDONESIAN_MONTHS[dateObj.getMonth()]} {dateObj.getFullYear()}
              </span>
              {isDaySelected && (
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isDark ? 'bg-white text-zinc-950' : 'bg-[#1C1D22] text-white'
                  }`}
                >
                  Dipilih
                </span>
              )}
              {isTodayDate && !isDaySelected && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-500">
                  Hari Ini
                </span>
              )}
            </div>
          </div>

          <span className="text-[11px] text-zinc-400 font-medium tabular-nums">
            {summary.total > 0
              ? `${summary.todo} To Do • ${summary.inProgress} In Progress • ${summary.done} Done`
              : '0 tugas'}
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {totalFiltered === 0 ? (
            <div className="py-4 text-center rounded-xl border border-dashed border-zinc-200 dark:border-white/10">
              <p className="text-xs text-zinc-400">
                {allDayTasks.length > 0
                  ? 'Tidak ada tugas yang sesuai filter status aktif.'
                  : 'Belum ada tugas terjadwal pada tanggal ini.'}
              </p>
              {/* KATA KUNCI: BUTTON TAMBAH AGENDA KOSONG - Muncul saat belum ada kegiatan di tanggal terpilih */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (onOpenCreateTask) {
                    onOpenCreateTask()
                  } else {
                    setIsQuickAddOpen(true)
                  }
                }}
                className="mt-1.5 text-xs font-semibold text-zinc-900 dark:text-white underline cursor-pointer"
              >
                + Tambah tugas untuk tanggal ini
              </button>
            </div>
          ) : (
            <>
              {filteredTasks.map((task) => renderTaskCard(task, false))}
              {dayEvents.map((evt) => renderManualEventCard(evt))}
            </>
          )}
        </div>
      </div>
    )
  }

  // Kumpulan tanggal aktif di bulan ini yang memiliki minimal 1 tugas / event (untuk tab Bulanan)
  const activeMonthDateEntries = Array.from({ length: daysInCurrentMonth }, (_, i) => i + 1)
    .map((dayNum) => {
      const dateObj = new Date(calculatedYear, calculatedMonthIndex, dayNum)
      const allDayTasks = getTasksForDateObj(dateObj)
      const dayTasks = allDayTasks.filter(matchesFilter)
      const dayEvents = statusFilter === 'all' ? getEventsForDateObj(dateObj) : []
      return { dayNum, dateObj, allDayTasks, dayTasks, dayEvents }
    })
    .filter((entry) => entry.dayTasks.length > 0 || entry.dayEvents.length > 0)

  const selectedDayFullLabel = `${INDONESIAN_FULL_DAYS[selectedCalendarDate.getDay()]}, ${safeSelectedDay} ${monthNameId} ${calculatedYear}`

  return (
    <div
      className={`flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6 pb-8 select-none transition-colors animate-in fade-in duration-200 ${
        isDark ? 'bg-[#101012] text-zinc-100' : 'bg-[#FAFAFA] text-zinc-900'
      }`}
    >
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-5 lg:h-full flex flex-col">
        {/* Header Halaman Kalender: Judul & Tombol "+ New Task / Event" */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200/70 dark:border-white/5 shrink-0">
          <div>
            <h2 className={`text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-zinc-900'}`}>
              Calendar
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Sinkronisasi jadwal tugas dashboard secara mingguan, bulanan, & tahunan
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToDate(realNow)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
                isDark
                  ? 'bg-[#18181B] border-white/10 text-zinc-200 hover:bg-white/10'
                  : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Hari Ini
            </button>

            {/* KATA KUNCI: BUTTON KALENDER TAMBAH EVENT - Buka modal buat tugas baru tersinkron dashboard */}
            <button
              type="button"
              onClick={() => {
                if (onOpenCreateTask) {
                  onOpenCreateTask()
                } else {
                  setIsQuickAddOpen(true)
                }
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95 ${
                isDark
                  ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                  : 'bg-[#1C1D22] text-white hover:bg-black'
              }`}
            >
              <Plus size={14} />
              <span>New Task</span>
            </button>
          </div>
        </div>

        {/* Form Quick Add Event (fallback bila dipanggil standalone) */}
        {isQuickAddOpen && (
          <form
            onSubmit={handleCreateQuickEvent}
            className={`p-4 rounded-2xl border flex flex-wrap items-center gap-3 animate-in fade-in zoom-in-95 duration-150 shrink-0 ${
              isDark ? 'bg-[#18181B] border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <CalendarIcon size={15} />
              <span className="text-xs font-bold">
                Tambah Jadwal Tanggal {safeSelectedDay} {monthNameId}:
              </span>
            </div>

            {/* KATA KUNCI: INPUT NAMA EVENT KALENDER - Ketik judul kegiatan atau agenda baru */}
            <input
              type="text"
              autoFocus
              placeholder="Nama kegiatan / judul event..."
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              className={`w-full sm:flex-1 sm:min-w-[200px] text-xs px-3 py-1.5 rounded-xl border outline-none ${
                isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-900'
              }`}
            />

            {/* KATA KUNCI: INPUT JAM EVENT KALENDER - Ketik rentang jam acara (misal 10:00 AM - 11:30 AM) */}
            <input
              type="text"
              placeholder="Waktu (e.g. 10:00 AM - 11:30 AM)"
              value={quickTime}
              onChange={(e) => setQuickTime(e.target.value)}
              className={`text-xs px-3 py-1.5 rounded-xl border outline-none w-full sm:w-48 ${
                isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-900'
              }`}
            />

            {/* KATA KUNCI: BUTTON SIMPAN EVENT KALENDER - Simpan agenda baru ke daftar event kalender */}
            <button
              type="submit"
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                isDark ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-black'
              }`}
            >
              Simpan
            </button>

            {/* KATA KUNCI: BUTTON BATAL EVENT KALENDER - Tutup form input cepat agenda */}
            <button
              type="button"
              onClick={() => {
                setIsQuickAddOpen(false)
                setQuickEventError(null)
              }}
              className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer px-2"
            >
              Batal
            </button>

            {quickEventError && (
              <p className="w-full text-[11px] text-zinc-700 dark:text-zinc-300 font-medium">
                {quickEventError}
              </p>
            )}
          </form>
        )}

        {/* Layout Utama 2 Kolom: Kiri Pemilih Kalender Bulanan (5 col) + Kanan Full Kalender Kotak-Kotak (7 col) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch flex-1 lg:min-h-0">
          {/* KOLOM KIRI: KATA KUNCI: KALENDER GRID BULANAN - Pemilih tanggal bulanan bergaya monokrom */}
          <div
            className={`lg:col-span-5 rounded-2xl p-4 sm:p-6 transition-all border flex flex-col justify-between ${
              isDark
                ? 'bg-[#18181B] border-white/10 shadow-sm'
                : 'bg-white border-zinc-200/80 shadow-xs'
            }`}
          >
            <div>
              {/* Header Bulan & Tahun dengan Panah Navigasi */}
              <div className="flex items-center justify-between mb-6 px-1">
                {/* KATA KUNCI: BUTTON KALENDER BULAN SEBELUMNYA - Panah kiri untuk mundur ke bulan sebelumnya */}
                <button
                  type="button"
                  onClick={() => {
                    setMonthOffset((prev) => prev - 1)
                    setYearlyYearOverride(null)
                  }}
                  title="Bulan Sebelumnya"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                    isDark
                      ? 'border-white/10 bg-white/5 text-zinc-300 hover:text-white hover:bg-white/10'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <ChevronLeft size={15} strokeWidth={2.4} />
                </button>

                <h3 className={`text-[16px] font-bold tracking-tight ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                  {monthNameEn}, {calculatedYear}
                </h3>

                {/* KATA KUNCI: BUTTON KALENDER BULAN BERIKUTNYA - Panah kanan untuk maju ke bulan berikutnya */}
                <button
                  type="button"
                  onClick={() => {
                    setMonthOffset((prev) => prev + 1)
                    setYearlyYearOverride(null)
                  }}
                  title="Bulan Berikutnya"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                    isDark
                      ? 'border-white/10 bg-white/5 text-zinc-300 hover:text-white hover:bg-white/10'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <ChevronRight size={15} strokeWidth={2.4} />
                </button>
              </div>

              {/* Nama Hari (Sun - Sat) */}
              <div className="grid grid-cols-7 text-center mb-3">
                {weekDays.map((d) => (
                  <div key={d} className={`text-[11px] font-semibold ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {d}
                  </div>
                ))}
              </div>

              {/* Grid Sel Tanggal Bulanan */}
              <div className="grid grid-cols-7 gap-y-2.5 text-center">
                {gridCells.map((cell, idx) => {
                  const isSelected = safeSelectedDay === cell.num && !cell.isPrev

                  return (
                    /* KATA KUNCI: KALENDER SEL TANGGAL - Kotak angka tanggal monokrom tersinkron dengan tugas dashboard */
                    <div
                      key={idx}
                      onClick={() => {
                        if (!cell.isPrev) {
                          setSelectedDay(cell.num)
                          setQuickEventError(null)
                        }
                      }}
                      className="relative flex items-center justify-center h-10 cursor-pointer"
                    >
                      <div
                        className={`relative z-10 w-9 h-9 flex flex-col items-center justify-center text-[12px] tabular-nums font-semibold transition-all duration-150 ${
                          cell.isPrev
                            ? isDark ? 'text-zinc-700' : 'text-zinc-300'
                            : isSelected
                            ? isDark
                              ? 'rounded-full bg-white text-zinc-950 font-bold shadow-sm scale-105'
                              : 'rounded-full bg-[#1C1D22] text-white font-bold shadow-sm scale-105'
                            : cell.isToday
                            ? isDark
                              ? 'rounded-full ring-2 ring-white text-white font-bold'
                              : 'rounded-full ring-2 ring-zinc-900 text-zinc-900 font-bold'
                            : isDark
                            ? 'text-zinc-200 hover:bg-white/10 rounded-full'
                            : 'text-zinc-700 hover:bg-zinc-100 rounded-full'
                        }`}
                      >
                        <span className={cell.hasActivity && !cell.isPrev ? '-mt-1' : ''}>{cell.num}</span>

                        {/* Titik Penanda Monokrom Hitam Putih Elegan */}
                        {!cell.isPrev && cell.hasActivity && (
                          <span
                            className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                              isSelected
                                ? isDark ? 'bg-zinc-900' : 'bg-white'
                                : isDark ? 'bg-zinc-300' : 'bg-zinc-900'
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Ringkasan Tanggal Dipilih & Keterangan Monokrom di Bawah Kalender Kiri */}
            <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-white/5 space-y-3">
              <div
                className={`p-3.5 rounded-xl border ${
                  isDark ? 'bg-[#131316] border-white/10' : 'bg-[#FAFAFA] border-zinc-200/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-zinc-400">Tanggal Dipilih</span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      isDark ? 'bg-zinc-800 text-zinc-200' : 'bg-white border border-zinc-200 text-zinc-800'
                    }`}
                  >
                    {getTasksForDateObj(selectedCalendarDate).length + getEventsForDateObj(selectedCalendarDate).length} kegiatan
                  </span>
                </div>
                <p className={`text-xs font-bold mt-1 ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                  {selectedDayFullLabel}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-400 px-0.5">
                <div className="flex items-center gap-3.5">
                  <span className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full inline-block ${isDark ? 'bg-zinc-200' : 'bg-zinc-900'}`} />
                    <span>Ada Tugas</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ring-2 inline-block ${isDark ? 'ring-white' : 'ring-zinc-900'}`} />
                    <span>Hari Ini</span>
                  </span>
                </div>
                <span className={`font-semibold tabular-nums ${isDark ? 'text-zinc-200' : 'text-zinc-700'}`}>
                  {activeMonthTasks.length + activeMonthEvents.length} tugas di {SHORT_MONTHS_ID[calculatedMonthIndex]}
                </span>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN (FULL KALENDER KOTAK-KOTAK): MINGGUAN, BULANAN, & TAHUNAN */}
          {/* KATA KUNCI: PANEL FULL KALENDER KANAN - Kotak-kotak kalender Mingguan, Bulanan, & Tahunan tersinkron dashboard */}
          <div
            className={`lg:col-span-7 rounded-2xl p-4 sm:p-6 border flex flex-col min-h-[420px] lg:min-h-[540px] lg:max-h-[calc(100vh-195px)] transition-all ${
              isDark
                ? 'bg-[#18181B] border-white/10 shadow-sm'
                : 'bg-white border-zinc-200/80 shadow-xs'
            }`}
          >
            {/* Header Panel Kanan + Tombol Switch Mingguan / Bulanan / Tahunan */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-white/5 shrink-0">
              <div>
                <h3 className={`text-[15px] sm:text-[16px] font-bold tracking-tight ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                  {periodMode === 'weekly'
                    ? `Kalender Mingguan • ${weekRangeLabel}`
                    : periodMode === 'monthly'
                    ? `Kalender Bulanan • ${monthNameId} ${calculatedYear}`
                    : `Kalender Tahunan • ${yearlyViewYear}`}
                </h3>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {periodMode === 'weekly'
                    ? `Daftar tugas per tanggal pada minggu ini (${selectedDayFullLabel})`
                    : periodMode === 'monthly'
                    ? `Seluruh jadwal & tugas pada tiap tanggal di ${monthNameId} ${calculatedYear}`
                    : `Ringkasan 12 bulan & daftar tugas dashboard sepanjang tahun ${yearlyViewYear}`}
                </p>
              </div>

              {/* KATA KUNCI: TAB KALENDER KANAN MINGGUAN BULANAN TAHUNAN - Switcher kotak kalender kanan */}
              <div
                className={`p-1 rounded-full grid grid-cols-3 text-xs shrink-0 w-full sm:w-auto ${
                  isDark ? 'bg-zinc-900 border border-zinc-800' : 'bg-zinc-100'
                }`}
              >
                {(
                  [
                    { id: 'weekly', label: 'Mingguan' },
                    { id: 'monthly', label: 'Bulanan' },
                    { id: 'yearly', label: 'Tahunan' },
                  ] as { id: AnalyticsPeriod; label: string }[]
                ).map((tab) => {
                  const isActive = periodMode === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPeriodMode(tab.id)}
                      className={`px-3 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                        isActive
                          ? isDark
                            ? 'bg-white text-zinc-950 shadow-xs'
                            : 'bg-white text-zinc-900 shadow-xs'
                          : isDark
                          ? 'text-zinc-400 hover:text-white'
                          : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* KATA KUNCI: REKAP STATUS MONOKROM KALENDER - 4 kotak ringkasan & filter hitam putih elegan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 shrink-0">
              {(
                [
                  {
                    id: 'all' as StatusFilter,
                    label: 'Total Tugas',
                    count: scopeSummary.total,
                    Icon: Layers,
                  },
                  {
                    id: 'todo' as StatusFilter,
                    label: 'To Do',
                    count: scopeSummary.todo,
                    Icon: CircleDashed,
                  },
                  {
                    id: 'in_progress' as StatusFilter,
                    label: 'In Progress',
                    count: scopeSummary.inProgress,
                    Icon: Clock,
                  },
                  {
                    id: 'done' as StatusFilter,
                    label: 'Done',
                    count: scopeSummary.done,
                    Icon: CheckCircle2,
                  },
                ]
              ).map((stat) => {
                const isSelectedFilter = statusFilter === stat.id
                const StatIcon = stat.Icon
                return (
                  <button
                    key={stat.id}
                    type="button"
                    onClick={() =>
                      setStatusFilter((prev) =>
                        prev === stat.id && stat.id !== 'all' ? 'all' : stat.id
                      )
                    }
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelectedFilter
                        ? isDark
                          ? 'bg-white text-zinc-950 border-white shadow-xs'
                          : 'bg-[#1C1D22] text-white border-[#1C1D22] shadow-xs'
                        : isDark
                        ? 'bg-[#141417] text-zinc-200 border-white/10 hover:border-white/25'
                        : 'bg-[#FAFAFA] text-zinc-800 border-zinc-200/80 hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wide ${
                          isSelectedFilter
                            ? isDark ? 'text-zinc-700' : 'text-zinc-300'
                            : 'text-zinc-400'
                        }`}
                      >
                        {stat.label}
                      </span>
                      <StatIcon
                        size={12}
                        className={
                          isSelectedFilter
                            ? isDark ? 'text-zinc-900' : 'text-white'
                            : 'text-zinc-400'
                        }
                      />
                    </div>
                    <div className="text-lg font-bold tabular-nums mt-0.5 leading-tight">
                      {stat.count}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Area Isi Scrollable Panel Kanan */}
            <div className="mt-4 flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-4">
              {/* ===================== 1. MODE MINGGUAN ===================== */}
              {periodMode === 'weekly' && (
                <>
                  {/* Kotak Horizontal 7 Hari (Sen – Min) */}
                  {/* KATA KUNCI: KOTAK STRIP 7 HARI MINGGUAN - Pilih tanggal spesifik di minggu aktif */}
                  <div className="grid grid-cols-7 gap-1 sm:gap-2">
                    {weekDates.map((slotDate, idx) => {
                      const isDaySelected = isSameLocalDate(slotDate, selectedCalendarDate)
                      const isSlotToday = isSameLocalDate(slotDate, realNow)
                      const dayTasks = getTasksForDateObj(slotDate).filter(matchesFilter)
                      const dayEvents = statusFilter === 'all' ? getEventsForDateObj(slotDate) : []
                      const countAll = dayTasks.length + dayEvents.length

                      return (
                        <button
                          key={slotDate.toISOString()}
                          type="button"
                          onClick={() => jumpToDate(slotDate)}
                          className={`rounded-xl py-2 sm:py-2.5 px-0.5 sm:px-1.5 border flex flex-col items-center justify-center transition-all cursor-pointer ${
                            isDaySelected
                              ? isDark
                                ? 'bg-white text-zinc-950 border-white shadow-sm'
                                : 'bg-[#1C1D22] text-white border-[#1C1D22] shadow-sm'
                              : isDark
                              ? 'bg-[#141417] border-white/10 text-zinc-200 hover:border-white/25'
                              : 'bg-[#FAFAFA] border-zinc-200/80 text-zinc-800 hover:border-zinc-300'
                          }`}
                        >
                          <span
                            className={`text-[9px] sm:text-[10px] font-semibold ${
                              isDaySelected
                                ? isDark ? 'text-zinc-600' : 'text-zinc-300'
                                : 'text-zinc-400'
                            }`}
                          >
                            {INDONESIAN_SHORT_DAYS_MON[idx]}
                          </span>
                          <span className="text-xs sm:text-sm font-bold tabular-nums mt-0.5">
                            {slotDate.getDate()}
                          </span>
                          <span
                            className={`mt-1 text-[10px] font-semibold px-1.5 py-0.5 leading-none rounded-full tabular-nums ${
                              countAll > 0
                                ? isDaySelected
                                  ? isDark ? 'bg-zinc-900 text-white' : 'bg-white/20 text-white'
                                  : isDark ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-200/80 text-zinc-800'
                                : 'text-zinc-400'
                            }`}
                          >
                            {countAll > 0 ? `${countAll}` : isSlotToday ? '•' : '-'}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Daftar Kotak Per Hari di Minggu Ini (Tugas Tertera Langsung di Dalam Kotak Tanggal) */}
                  <div className="space-y-3">
                    {weekDates.map((slotDate, idx) => {
                      const isDaySelected = isSameLocalDate(slotDate, selectedCalendarDate)
                      const isSlotToday = isSameLocalDate(slotDate, realNow)
                      const allDayTasks = getTasksForDateObj(slotDate)
                      const filteredTasks = allDayTasks.filter(matchesFilter)
                      const dayEvents = statusFilter === 'all' ? getEventsForDateObj(slotDate) : []
                      const totalFiltered = filteredTasks.length + dayEvents.length

                      // Hari tanpa tugas yang sedang tidak dipilih ditampilkan ringkas agar kronologis & rapi
                      if (totalFiltered === 0 && !isDaySelected) {
                        return (
                          <button
                            key={slotDate.toISOString()}
                            type="button"
                            onClick={() => jumpToDate(slotDate)}
                            className={`w-full rounded-xl px-4 py-2.5 border flex items-center justify-between text-left transition-all cursor-pointer ${
                              isDark
                                ? 'bg-[#141417]/60 border-white/5 text-zinc-400 hover:border-white/15 hover:text-zinc-200'
                                : 'bg-[#FAFAFA]/70 border-zinc-200/60 text-zinc-500 hover:border-zinc-300 hover:text-zinc-800'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-xs font-semibold tabular-nums w-6 text-center">
                                {slotDate.getDate()}
                              </span>
                              <span className="text-xs font-medium">
                                {INDONESIAN_FULL_DAYS[slotDate.getDay()]}, {slotDate.getDate()} {SHORT_MONTHS_ID[slotDate.getMonth()]} {slotDate.getFullYear()}
                              </span>
                            </div>
                            <span className="text-[11px] text-zinc-400">
                              {allDayTasks.length > 0 ? 'Terfilter' : 'Tidak ada tugas'}
                            </span>
                          </button>
                        )
                      }

                      return renderScheduleDateBox({
                        key: slotDate.toISOString(),
                        dateObj: slotDate,
                        isDaySelected,
                        isTodayDate: isSlotToday,
                        prefixDayShort: INDONESIAN_SHORT_DAYS_MON[idx],
                        allDayTasks,
                        filteredTasks,
                        dayEvents,
                        onSelectBox: () => jumpToDate(slotDate),
                      })
                    })}
                  </div>
                </>
              )}

              {/* ===================== 2. MODE BULANAN ===================== */}
              {periodMode === 'monthly' && (
                <>
                  {/* Kotak Ringkasan Minggu di Bulan Aktif */}
                  {/* KATA KUNCI: KOTAK MINGGUAN DALAM BULAN - Baris minggu pada bulan aktif */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {monthWeeks.map((wk) => {
                      const isCurrentSelectedWeek =
                        safeSelectedDay >= wk.startDay && safeSelectedDay <= wk.endDay
                      const matchingWeekTasks = activeMonthTasks.filter((task) => {
                        const d = resolveTaskPrimaryDate(task).getDate()
                        return d >= wk.startDay && d <= wk.endDay && matchesFilter(task)
                      })

                      return (
                        <button
                          key={wk.weekNumber}
                          type="button"
                          onClick={() => {
                            const firstActiveInWeek = matchingWeekTasks[0] ?? activeMonthTasks.find((t) => {
                              const d = resolveTaskPrimaryDate(t).getDate()
                              return d >= wk.startDay && d <= wk.endDay
                            })
                            setSelectedDay(
                              firstActiveInWeek
                                ? resolveTaskPrimaryDate(firstActiveInWeek).getDate()
                                : wk.startDay
                            )
                          }}
                          className={`rounded-xl p-2.5 border text-left transition-all cursor-pointer ${
                            isCurrentSelectedWeek
                              ? isDark
                                ? 'bg-white text-zinc-950 border-white shadow-xs'
                                : 'bg-[#1C1D22] text-white border-[#1C1D22] shadow-xs'
                              : isDark
                              ? 'bg-[#141417] border-white/10 text-zinc-200 hover:border-white/25'
                              : 'bg-[#FAFAFA] border-zinc-200/80 text-zinc-800 hover:border-zinc-300'
                          }`}
                        >
                          <div
                            className={`text-[10px] font-semibold ${
                              isCurrentSelectedWeek
                                ? isDark ? 'text-zinc-600' : 'text-zinc-300'
                                : 'text-zinc-400'
                            }`}
                          >
                            {wk.label}
                          </div>
                          <div className="text-xs font-bold tabular-nums mt-0.5">
                            {wk.startDay}–{wk.endDay} {SHORT_MONTHS_ID[calculatedMonthIndex]}
                          </div>
                          <div
                            className={`text-[10px] font-medium mt-1 tabular-nums ${
                              isCurrentSelectedWeek
                                ? isDark ? 'text-zinc-700' : 'text-zinc-300'
                                : 'text-zinc-500'
                            }`}
                          >
                            {matchingWeekTasks.length} tugas
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  {/* Daftar Kotak Per Tanggal di Bulan Ini */}
                  {activeMonthDateEntries.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-zinc-200 dark:border-white/10">
                      <p className="text-xs text-zinc-400">
                        Belum ada tugas atau agenda pada bulan {monthNameId} {calculatedYear}.
                      </p>
                      <button
                        type="button"
                        onClick={() => (onOpenCreateTask ? onOpenCreateTask() : setIsQuickAddOpen(true))}
                        className="mt-2 text-xs font-semibold text-zinc-900 dark:text-white underline cursor-pointer"
                      >
                        + Tambah tugas baru
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeMonthDateEntries.map(({ dayNum, dateObj, allDayTasks, dayTasks, dayEvents }) =>
                        renderScheduleDateBox({
                          key: String(dayNum),
                          dateObj,
                          isDaySelected: safeSelectedDay === dayNum,
                          isTodayDate: isSameLocalDate(dateObj, realNow),
                          allDayTasks,
                          filteredTasks: dayTasks,
                          dayEvents,
                          onSelectBox: () => setSelectedDay(dayNum),
                        })
                      )}
                    </div>
                  )}
                </>
              )}

              {/* ===================== 3. MODE TAHUNAN ===================== */}
              {periodMode === 'yearly' && (
                <>
                  {/* Bar Pemilih Tahun & Pintasan Tahun yang Memiliki Tugas */}
                  {/* KATA KUNCI: PEMILIH TAHUN KALENDER - Navigasi & pil cepat tahun tugas user */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {availableYears.map((yr) => {
                        const yrCount = allTasks.filter(
                          (t) => resolveTaskPrimaryDate(t).getFullYear() === yr
                        ).length
                        const isActiveYr = yr === yearlyViewYear
                        return (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => setYearlyViewYear(yr)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer tabular-nums ${
                              isActiveYr
                                ? isDark
                                  ? 'bg-white text-zinc-950 border-white'
                                  : 'bg-[#1C1D22] text-white border-[#1C1D22]'
                                : isDark
                                ? 'bg-[#141417] text-zinc-300 border-white/10 hover:border-white/25'
                                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                            }`}
                          >
                            {yr} ({yrCount})
                          </button>
                        )
                      })}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setYearlyViewYear((y) => y - 1)}
                        className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer ${
                          isDark
                            ? 'border-white/10 bg-[#141417] text-zinc-300 hover:text-white'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900'
                        }`}
                        title="Tahun sebelumnya"
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setYearlyViewYear((y) => y + 1)}
                        className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer ${
                          isDark
                            ? 'border-white/10 bg-[#141417] text-zinc-300 hover:text-white'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900'
                        }`}
                        title="Tahun berikutnya"
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Grid 12 Kotak Bulan (Januari – Desember) */}
                  {/* KATA KUNCI: GRID 12 BULAN TAHUNAN - Kotak-kotak kalender tahunan beserta isi tugasnya */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {INDONESIAN_MONTHS.map((mName, mIdx) => {
                      const monthTasksAll = allTasks.filter((task) => {
                        const d = resolveTaskPrimaryDate(task)
                        return d.getFullYear() === yearlyViewYear && d.getMonth() === mIdx
                      })
                      const monthTasks = monthTasksAll.filter(matchesFilter)
                      const monthEvents =
                        statusFilter === 'all'
                          ? events.filter((e) => e.year === yearlyViewYear && e.month === mIdx)
                          : []
                      const mSummary = getTaskStatusSummary(monthTasksAll)
                      const isActiveCalendarMonth =
                        calculatedYear === yearlyViewYear && calculatedMonthIndex === mIdx

                      return (
                        <div
                          key={mName}
                          className={`rounded-2xl p-4 border flex flex-col transition-all ${
                            isActiveCalendarMonth
                              ? isDark
                                ? 'bg-[#202025] border-white/40 ring-1 ring-white/15'
                                : 'bg-[#FAFAFA] border-zinc-900 ring-1 ring-zinc-900/10'
                              : isDark
                              ? 'bg-[#141417] border-white/10'
                              : 'bg-[#FAFAFA] border-zinc-200/80'
                          }`}
                        >
                          {/* Header Kotak Bulan (Klik untuk lompat kalender kiri ke bulan ini) */}
                          <div
                            onClick={() => jumpToDate(new Date(yearlyViewYear, mIdx, 1))}
                            className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-200/60 dark:border-white/10 cursor-pointer group"
                          >
                            <div>
                              <h4
                                className={`text-xs font-bold tracking-tight group-hover:underline ${
                                  isDark ? 'text-white' : 'text-zinc-900'
                                }`}
                              >
                                {mName} {yearlyViewYear}
                              </h4>
                              <p className="text-[10px] text-zinc-400 tabular-nums mt-0.5">
                                {mSummary.total > 0
                                  ? `${mSummary.todo} To Do • ${mSummary.inProgress} Proses • ${mSummary.done} Done`
                                  : 'Belum ada tugas'}
                              </p>
                            </div>

                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums ${
                                monthTasksAll.length > 0
                                  ? isDark ? 'bg-white text-zinc-950' : 'bg-[#1C1D22] text-white'
                                  : isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-white border border-zinc-200 text-zinc-400'
                              }`}
                            >
                              {monthTasksAll.length + monthEvents.length}
                            </span>
                          </div>

                          {/* Daftar Tugas di Dalam Kotak Bulan Ini */}
                          <div className="mt-2.5 space-y-2 max-h-[210px] overflow-y-auto custom-scrollbar pr-0.5">
                            {monthTasks.length === 0 && monthEvents.length === 0 ? (
                              <p className="text-[11px] text-zinc-400 py-2">
                                {monthTasksAll.length > 0
                                  ? 'Tidak ada tugas sesuai filter aktif.'
                                  : 'Tidak ada jadwal tugas di bulan ini.'}
                              </p>
                            ) : (
                              <>
                                {monthTasks.map((task) => renderTaskCard(task, true))}
                                {monthEvents.map((evt) => renderManualEventCard(evt))}
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
