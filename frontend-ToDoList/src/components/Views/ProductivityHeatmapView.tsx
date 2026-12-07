/**
 * ============================================================================
 * TAMPILAN ANALITIK & HEATMAP PRODUKTIVITAS (PRODUCTIVITY HEATMAP VIEW)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Views/ProductivityHeatmapView.tsx
 * Fungsi Utama:
 * Menampilkan 4 kartu statistik (Tugas Selesai, Jam Fokus, Streak Aktif, Peringkat)
 * serta grafik kotak hijau 16 minggu (mirip GitHub Contribution Graph).
 * Otomatis bernilai 0 / kosong saat akun baru login (`isNewUser = true`).
 * ============================================================================
 */
import React, { useState } from 'react'
import { Flame, Clock, Award, CheckCircle2 } from 'lucide-react'
import type { AppTheme } from '../../types'

interface ProductivityHeatmapViewProps {
  theme: AppTheme
  isNewUser?: boolean
}

interface HeatmapDay {
  dateStr: string
  dayOfWeek: number
  tasksCount: number
  focusMinutes: number
  level: 0 | 1 | 2 | 3 | 4
}

const generateSemesterData = (isEmpty = false): HeatmapDay[][] => {
  const weeks: HeatmapDay[][] = []
  const months = ['Agu', 'Sep', 'Okt', 'Nov']

  for (let w = 0; w < 16; w++) {
    const week: HeatmapDay[] = []
    for (let d = 0; d < 7; d++) {
      if (isEmpty) {
        const monthIndex = Math.min(3, Math.floor(w / 4))
        const approxDay = ((w * 7 + d) % 30) + 1
        const dateStr = `${approxDay} ${months[monthIndex]} 2026`
        week.push({
          dateStr,
          dayOfWeek: d,
          tasksCount: 0,
          focusMinutes: 0,
          level: 0,
        })
        continue
      }
      let count = 0
      if (d < 5) {
        const seed = (w * 7 + d * 13) % 10
        if (seed > 7) count = 5 + (seed % 3)
        else if (seed > 4) count = 3 + (seed % 3)
        else if (seed > 1) count = 1 + (seed % 2)
        else count = 0
      } else {
        const weekendSeed = (w + d) % 5
        count = weekendSeed > 3 ? 2 : 0
      }

      if (w === 13 && d === 1) count = 6

      let level: 0 | 1 | 2 | 3 | 4 = 0
      if (count >= 5) level = 4
      else if (count >= 3) level = 3
      else if (count >= 2) level = 2
      else if (count >= 1) level = 1

      const monthIndex = Math.min(3, Math.floor(w / 4))
      const approxDay = ((w * 7 + d) % 30) + 1
      const dateStr = `${approxDay} ${months[monthIndex]} 2026`

      week.push({
        dateStr,
        dayOfWeek: d,
        tasksCount: count,
        focusMinutes: count * 25,
        level,
      })
    }
    weeks.push(week)
  }
  return weeks
}

const SEMESTER_HEATMAP_DATA = generateSemesterData(false)
const EMPTY_SEMESTER_HEATMAP_DATA = generateSemesterData(true)

export const ProductivityHeatmapView: React.FC<ProductivityHeatmapViewProps> = ({ theme, isNewUser = false }) => {
  const isDark = theme === 'dark'
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null)
  const dayLabels = ['Sen', '', 'Rab', '', 'Jum', '', 'Min']
  const heatmapData = isNewUser ? EMPTY_SEMESTER_HEATMAP_DATA : SEMESTER_HEATMAP_DATA

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 pb-8 select-none transition-colors ${
        isDark ? 'bg-[#101012] text-zinc-200' : 'bg-[#FAFAFA] text-zinc-800'
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-5">
        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div
            className={`p-3.5 sm:p-4 rounded-2xl border shadow-[0_2px_8px_rgba(0,0,0,0.03)] ${
              isDark ? 'bg-[#18181B] border-white/[0.08]' : 'bg-white border-zinc-200/80'
            }`}
          >
            <div className="flex items-center gap-1.5 text-zinc-500 text-xs font-semibold">
              <CheckCircle2 size={13} className="text-zinc-700 dark:text-zinc-300" />
              <span>Tugas Selesai</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold mt-1 tracking-tight text-zinc-900 dark:text-zinc-100">
              {isNewUser ? '0' : '148'}
            </div>
            <span className="text-[10px] text-zinc-600 dark:text-zinc-300 font-semibold bg-zinc-100 dark:bg-white/10 px-2 py-0.5 rounded-full inline-block mt-1">
              {isNewUser ? '0 minggu ini' : '+12 minggu ini'}
            </span>
          </div>

          <div
            className={`p-3.5 sm:p-4 rounded-2xl border shadow-[0_2px_8px_rgba(0,0,0,0.03)] ${
              isDark ? 'bg-[#18181B] border-white/[0.08]' : 'bg-white border-zinc-200/80'
            }`}
          >
            <div className="flex items-center gap-1.5 text-zinc-500 text-xs font-semibold">
              <Clock size={13} className="text-zinc-700 dark:text-zinc-300" />
              <span>Jam Fokus</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold mt-1 tracking-tight text-zinc-900 dark:text-zinc-100">
              {isNewUser ? '0j' : '64.5j'}
            </div>
            <span className="text-[10px] text-zinc-600 dark:text-zinc-300 font-semibold bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full inline-block mt-1">
              {isNewUser ? '0m / sesi' : '25m / sesi'}
            </span>
          </div>

          <div
            className={`p-3.5 sm:p-4 rounded-2xl border shadow-[0_2px_8px_rgba(0,0,0,0.03)] ${
              isDark ? 'bg-[#18181B] border-white/[0.08]' : 'bg-white border-zinc-200/80'
            }`}
          >
            <div className="flex items-center gap-1.5 text-zinc-500 text-xs font-semibold">
              <Flame size={13} className="text-zinc-700 dark:text-zinc-300" />
              <span>Streak Aktif</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold mt-1 tracking-tight text-zinc-900 dark:text-zinc-100">
              {isNewUser ? '0 Hari' : '5 Hari'}
            </div>
            <span className="text-[10px] text-zinc-600 dark:text-zinc-300 font-semibold bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full inline-block mt-1">
              {isNewUser ? 'Mulai hari ini!' : 'Rekor: 19 hari'}
            </span>
          </div>

          <div
            className={`p-3.5 sm:p-4 rounded-2xl border shadow-[0_2px_8px_rgba(0,0,0,0.03)] ${
              isDark ? 'bg-[#18181B] border-white/[0.08]' : 'bg-white border-zinc-200/80'
            }`}
          >
            <div className="flex items-center gap-1.5 text-zinc-500 text-xs font-semibold">
              <Award size={13} className="text-zinc-700 dark:text-zinc-300" />
              <span>Peringkat</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold mt-1 tracking-tight text-zinc-900 dark:text-zinc-100">
              {isNewUser ? 'Akun Baru' : 'Top 5%'}
            </div>
            <span className="text-[10px] text-zinc-600 dark:text-zinc-300 font-semibold bg-zinc-100 dark:bg-white/10 px-2 py-0.5 rounded-full inline-block mt-1">
              {isNewUser ? 'Baru Terdaftar' : 'Angkatan 2024'}
            </span>
          </div>
        </div>

        {/* KATA KUNCI: KALENDER HEATMAP PRODUKTIVITAS - Kartu grafik aktivitas semester 16 minggu */}
        <div
          className={`p-4 sm:p-6 rounded-2xl border shadow-[0_2px_8px_rgba(0,0,0,0.03)] relative ${
            isDark ? 'bg-[#18181B] border-white/[0.08]' : 'bg-white border-zinc-200/80'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Aktivitas Semester (16 Minggu)
            </span>

            {/* Readout */}
            <div className="text-xs font-medium text-zinc-400 min-h-[16px]">
              {hoveredDay && (
                <span className="text-zinc-900 dark:text-zinc-100 font-semibold">
                  {hoveredDay.dateStr}:{' '}
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    {hoveredDay.tasksCount} tugas
                  </span>{' '}
                  ({hoveredDay.focusMinutes}m)
                </span>
              )}
            </div>
          </div>

          {/* Grid dengan label bulan sinkron & aman untuk layar sempit */}
          <div className="flex gap-1.5 items-start">
            <div className="flex flex-col gap-1.5 text-[9px] font-semibold text-slate-400 pr-1 select-none pt-5">
              {dayLabels.map((label, idx) => (
                <div key={idx} className="h-3.5 flex items-center justify-end">
                  {label}
                </div>
              ))}
            </div>

            <div className="flex-1 overflow-x-auto custom-scrollbar pb-2">
              <div className="w-max">
                <div className="flex justify-between text-[10px] font-semibold text-zinc-400 mb-2 pr-4">
                  <span>Agustus</span>
                  <span>September</span>
                  <span>Oktober</span>
                  <span>November</span>
                </div>

                <div className="flex gap-1.5">
                  {heatmapData.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1.5">
                      {week.map((day, dIdx) => {
                        let cellColor = isDark ? 'bg-white/[0.06]' : 'bg-slate-200'

                        if (day.level === 1) cellColor = 'bg-emerald-900/80 border border-emerald-700/50'
                        else if (day.level === 2) cellColor = 'bg-emerald-600'
                        else if (day.level === 3) cellColor = 'bg-emerald-400 shadow-xs'
                        else if (day.level === 4) cellColor = 'bg-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.7)]'

                        return (
                          <div
                            key={dIdx}
                            onMouseEnter={() => setHoveredDay(day)}
                            onMouseLeave={() => setHoveredDay(null)}
                            className={`w-3.5 h-3.5 rounded-[3px] ${cellColor} transition-transform duration-100 cursor-pointer hover:scale-130`}
                          />
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-end gap-1.5 mt-3 pt-3 border-t border-white/[0.08] text-[10px] text-slate-400">
            <span>Kurang</span>
            <div className="w-2.5 h-2.5 rounded-[2px] bg-white/[0.06]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-900/80" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-600" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-400" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-300" />
            <span>Banyak</span>
          </div>
        </div>
      </div>
    </div>
  )
}
