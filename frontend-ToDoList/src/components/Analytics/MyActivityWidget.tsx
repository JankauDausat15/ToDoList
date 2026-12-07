/**
 * ============================================================================
 * WIDGET GRAFIK AKTIVITAS MINGGUAN (MY ACTIVITY WIDGET)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Analytics/MyActivityWidget.tsx
 * Fungsi Utama:
 * Menampilkan diagram batang monokrom 7 hari (Mon - Sun) beserta persentase
 * pencapaian total ("83%" untuk akun lama atau "0%" untuk akun baru).
 * ============================================================================
 */
import React, { useState } from 'react'
import { ChevronDown, MoreVertical } from 'lucide-react'
import type { AppTheme, TodoItemData } from '../../types'
import {
  getTaskStatusSummary,
  buildTaskCurveSeries,
  type AnalyticsPeriod,
} from '../../utils/taskAnalytics'

interface MyActivityWidgetProps {
  theme?: AppTheme
  isNewUser?: boolean
  tasks?: TodoItemData[]
}

interface ColumnData {
  day: string
  trackHeight: number // percentage
  solidHeight: number // percentage
  label: string
  taskCount: number
  isHighlighted?: boolean
}

// KATA KUNCI: WIDGET MY ACTIVITY DINAMIS - Mengubah data tugas user menjadi bar progres Weekly / Monthly / Yearly
export const MyActivityWidget: React.FC<MyActivityWidgetProps> = ({
  theme = 'light',
  tasks = [],
}) => {
  const isDark = theme === 'dark'
  const [timeframe, setTimeframe] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Weekly')
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Hitung rata-rata progres nyata dari seluruh tugas milik user aktif
  const summary = getTaskStatusSummary(tasks)

  // Petakan rentang pilihan ke mode analitik ('weekly' | 'monthly' | 'yearly')
  const periodKey: AnalyticsPeriod =
    timeframe === 'Weekly' ? 'weekly' : timeframe === 'Monthly' ? 'monthly' : 'yearly'
  const rawSeries = buildTaskCurveSeries(tasks, periodKey)

  // Jika Monthly (12 bulan), tampilkan 6 bulan terakhir/terdekat agar muat rapi dalam kartu
  const nowMonth = new Date().getMonth()
  const displaySeries =
    periodKey === 'monthly'
      ? rawSeries.slice(Math.max(0, nowMonth - 4), Math.max(6, nowMonth + 2)).slice(0, 6)
      : rawSeries

  const maxTasksInSlot = Math.max(1, ...displaySeries.map((s) => s.total))
  const todayDayLabel = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][new Date().getDay()]
  const currentMonthLabel = rawSeries[nowMonth]?.label
  const currentYearLabel = String(new Date().getFullYear())

  const activeColumns: ColumnData[] = displaySeries.map((slot) => {
    const isCurrentSlot =
      (periodKey === 'weekly' && slot.label === todayDayLabel) ||
      (periodKey === 'monthly' && slot.label === currentMonthLabel) ||
      (periodKey === 'yearly' && slot.label === currentYearLabel)

    // Tinggi bar luar (trackHeight) proporsional terhadap jumlah tugas (minimum 24% agar label "0%" tidak terpotong!)
    const trackHeight = slot.total > 0 ? Math.max(38, Math.round((slot.total / maxTasksInSlot) * 95)) : 24
    const solidHeight = slot.total > 0 ? Math.round((slot.avgProgress / 100) * trackHeight) : 0

    return {
      day: slot.label,
      trackHeight,
      solidHeight,
      label: `${slot.avgProgress}%`,
      taskCount: slot.total,
      isHighlighted: isCurrentSlot,
    }
  })

  // Diagonal hatch pattern
  const hatchedBgDark =
    'repeating-linear-gradient(-45deg, #1b1b18, #18181B 4px, #09090B 4px, #09090B 8px)'
  const hatchedBgLight =
    'repeating-linear-gradient(-45deg, #F4F4F5, #F4F4F5 4px, #E4E4E7 4px, #E4E4E7 8px)'

  const gridColsClass =
    activeColumns.length === 7
      ? 'grid-cols-7'
      : activeColumns.length === 6
      ? 'grid-cols-6'
      : 'grid-cols-5'

  return (
    <div
      className={`p-4 sm:p-6 rounded-2xl sm:rounded-3xl w-full lg:max-w-[390px] select-none relative font-sans antialiased transition-all duration-200 border ${
        isDark
          ? 'bg-[#18181B] border-white/10 text-white shadow-2xl'
          : 'bg-white border-zinc-200/80 text-zinc-900 shadow-sm'
      }`}
    >
      {/* 1. Top Row: My Activity + Weekly/Monthly/Yearly Toggle + ⋮ Menu */}
      <div className="flex justify-between items-center">
        <h3 className={`text-[17px] font-bold tracking-tight ${
          isDark ? 'text-white' : 'text-zinc-900'
        }`}>
          My Activity
        </h3>

        <div className="flex items-center gap-2 relative">
          {/* KATA KUNCI: BUTTON RENTANG WAKTU ACTIVITY - Ganti Weekly / Monthly / Yearly pada widget My Activity */}
          <button
            type="button"
            onClick={() =>
              setTimeframe((prev) =>
                prev === 'Weekly' ? 'Monthly' : prev === 'Monthly' ? 'Yearly' : 'Weekly'
              )
            }
            className={`text-[11px] font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer ${
              isDark
                ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            <span>{timeframe}</span>
            <ChevronDown size={13} className="opacity-70" />
          </button>

          {/* KATA KUNCI: BUTTON MENU OPSI ACTIVITY - Ikon titik tiga pada widget My Activity */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="w-7 h-7 flex items-center justify-center rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <MoreVertical size={15} />
          </button>

          {isMenuOpen && (
            <div
              className={`absolute right-0 top-9 z-40 py-1 px-1.5 rounded-xl text-xs shadow-xl border w-32 ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-800'
              }`}
            >
              {/* KATA KUNCI: BUTTON EXPORT STATS - Opsi kembali ke tampilan Weekly di widget My Activity */}
              <button
                type="button"
                onClick={() => {
                  setTimeframe('Weekly')
                  setIsMenuOpen(false)
                }}
                className="block w-full text-left px-2.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer text-xs"
              >
                Mingguan (Weekly)
              </button>
              {/* KATA KUNCI: BUTTON RESET WEEK - Opsi ke tampilan Bulanan/Tahunan */}
              <button
                type="button"
                onClick={() => {
                  setTimeframe('Monthly')
                  setIsMenuOpen(false)
                }}
                className="block w-full text-left px-2.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer text-xs"
              >
                Bulanan (Monthly)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimeframe('Yearly')
                  setIsMenuOpen(false)
                }}
                className="block w-full text-left px-2.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer text-xs"
              >
                Tahunan (Yearly)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Hero Metric Value: Persentase Progres Asli Tugas User */}
      <div className="flex items-baseline justify-between mt-3 mb-5">
        <div className={`text-[44px] leading-none font-bold tracking-tight tabular-nums ${
          isDark ? 'text-white' : 'text-zinc-900'
        }`}>
          {summary.averageProgressPct}%
        </div>
        <span className="text-[11px] font-medium text-zinc-400 tabular-nums">
          {summary.done}/{summary.total} tugas selesai
        </span>
      </div>

      {/* Bar Chart Area */}
      <div className="relative w-full">
        <div className="h-[145px] w-full relative">
          <div className={`grid ${gridColsClass} gap-2.5 items-end h-full w-full`}>
            {activeColumns.map((col) => {
              const innerHeightPct =
                col.trackHeight > 0 ? Math.min(100, Math.round((col.solidHeight / col.trackHeight) * 100)) : 0

              return (
                <div
                  key={col.day}
                  title={`${col.day}: ${col.taskCount} tugas • ${col.label}`}
                  className="flex flex-col items-center h-full justify-end group cursor-pointer"
                >
                  {/* Outer Hatched Track (min-h-[30px] supaya teks "0%" selalu terbaca utuh) */}
                  <div
                    style={{
                      height: `${col.trackHeight}%`,
                      minHeight: '30px',
                      backgroundImage: isDark ? hatchedBgDark : hatchedBgLight,
                    }}
                    className={`w-full rounded-[12px] relative overflow-hidden flex flex-col justify-end transition-all duration-300 ${
                      col.isHighlighted
                        ? isDark
                          ? 'border border-white/25'
                          : 'border border-zinc-400'
                        : isDark
                        ? 'border border-white/[0.06]'
                        : 'border border-zinc-200/70'
                    }`}
                  >
                    {/* Inner Solid Fill (jika ada progres > 0%) */}
                    {innerHeightPct > 0 && (
                      <div
                        style={{ height: `${innerHeightPct}%` }}
                        className={`w-full rounded-[12px] transition-all duration-300 ${
                          col.isHighlighted
                            ? isDark
                              ? 'bg-zinc-100'
                              : 'bg-zinc-900'
                            : isDark
                            ? 'bg-zinc-700'
                            : 'bg-zinc-300'
                        }`}
                      />
                    )}

                    {/* Label Persentase di bagian bawah track (selalu terbaca rapi & tidak terpotong) */}
                    <div className="absolute inset-x-0 bottom-1.5 flex justify-center pointer-events-none">
                      <span
                        className={`text-[10px] font-semibold tabular-nums px-1.5 py-0.5 rounded-full leading-none ${
                          col.isHighlighted && innerHeightPct > 0
                            ? isDark
                              ? 'bg-zinc-900 text-white'
                              : 'bg-white text-zinc-900'
                            : innerHeightPct >= 45
                            ? isDark
                              ? 'text-zinc-100'
                              : 'text-zinc-900'
                            : 'text-zinc-400'
                        }`}
                      >
                        {col.label}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Labels Row */}
        <div className={`grid ${gridColsClass} gap-2.5 text-center mt-2.5`}>
          {activeColumns.map((col) => (
            <span
              key={col.day}
              className={`text-[12px] ${
                col.isHighlighted
                  ? isDark ? 'text-white font-semibold' : 'text-zinc-900 font-semibold'
                  : 'text-zinc-400 font-normal'
              }`}
            >
              {col.day}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
