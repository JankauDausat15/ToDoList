/**
 * ============================================================================
 * KALENDER MINI PEMILIH TANGGAL (MINI CALENDAR PICKER)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Calendar/MiniCalendarPicker.tsx
 * Fungsi Utama:
 * Widget kalender berukuran ringkas untuk memilih tanggal secara cepat dan
 * menampilkan penanda titik merah pada tanggal yang memiliki agenda.
 * ============================================================================
 */
import React from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react'
import type { AppTheme } from '../../types'

interface MiniCalendarPickerProps {
  currentWeekIndex: number
  selectedDayNumber: string
  onSelectDate: (dayNum: string) => void
  theme: AppTheme
}

// November 2026 starts on Sunday (Nov 1)
// Weekdays Mon-Sun representation for November 2026
const DAYS_OF_WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

// Days of November 2026 (Nov 1 is Sunday, so offset 6 in Mon-based week)
const NOVEMBER_DAYS = [
  { day: 1, hasEvent: false, isCurrentMonth: true },
  { day: 2, hasEvent: true, isCurrentMonth: true },
  { day: 3, hasEvent: false, isCurrentMonth: true },
  { day: 4, hasEvent: true, isCurrentMonth: true },
  { day: 5, hasEvent: false, isCurrentMonth: true },
  { day: 6, hasEvent: false, isCurrentMonth: true },
  { day: 7, hasEvent: true, isCurrentMonth: true },
  { day: 8, hasEvent: true, isCurrentMonth: true, isToday: true },
  { day: 9, hasEvent: true, isCurrentMonth: true },
  { day: 10, hasEvent: true, isCurrentMonth: true },
  { day: 11, hasEvent: true, isCurrentMonth: true },
  { day: 12, hasEvent: true, isCurrentMonth: true },
  { day: 13, hasEvent: true, isCurrentMonth: true },
  { day: 14, hasEvent: true, isCurrentMonth: true },
  { day: 15, hasEvent: true, isCurrentMonth: true },
  { day: 16, hasEvent: true, isCurrentMonth: true },
  { day: 17, hasEvent: true, isCurrentMonth: true },
  { day: 18, hasEvent: false, isCurrentMonth: true },
  { day: 19, hasEvent: false, isCurrentMonth: true },
  { day: 20, hasEvent: true, isCurrentMonth: true },
  { day: 21, hasEvent: false, isCurrentMonth: true },
  { day: 22, hasEvent: false, isCurrentMonth: true },
  { day: 23, hasEvent: true, isCurrentMonth: true },
  { day: 24, hasEvent: true, isCurrentMonth: true },
  { day: 25, hasEvent: false, isCurrentMonth: true },
  { day: 26, hasEvent: true, isCurrentMonth: true },
  { day: 27, hasEvent: false, isCurrentMonth: true },
  { day: 28, hasEvent: true, isCurrentMonth: true },
  { day: 29, hasEvent: false, isCurrentMonth: true },
  { day: 30, hasEvent: true, isCurrentMonth: true },
]

export const MiniCalendarPicker: React.FC<MiniCalendarPickerProps> = ({
  selectedDayNumber,
  onSelectDate,
  theme,
}) => {
  const isDark = theme === 'dark'

  return (
    <div
      className={`rounded-2xl p-3 border transition-colors select-none ${
        isDark
          ? 'bg-[#131B2E] border-white/[0.08] text-white shadow-sm'
          : 'bg-white border-slate-200 text-slate-900 shadow-xs'
      }`}
    >
      {/* Month & Nav */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/[0.08]">
        <div className="flex items-center gap-1.5">
          <CalendarIcon size={13} className="text-rose-500" />
          <span className="text-xs font-bold tracking-tight">November 2026</span>
        </div>
        <div className="flex items-center gap-0.5">
          {/* KATA KUNCI: BUTTON MINI KALENDER PREV - Panah kiri di kalender mini */}
          <button
            type="button"
            className="p-1 rounded-md text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft size={13} />
          </button>
          {/* KATA KUNCI: BUTTON MINI KALENDER NEXT - Panah kanan di kalender mini */}
          <button
            type="button"
            className="p-1 rounded-md text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Weekday Labels (Mon-Sun) */}
      <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-slate-400 mb-1.5">
        {DAYS_OF_WEEK.map((d, i) => (
          <span key={i} className="py-0.5">{d}</span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 text-center gap-y-1">
        {/* Leading empty slots for Nov 1 alignment (Nov 1 is Sunday => 6 empty days in Mon-based week) */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={`empty-${i}`} className="h-6" />
        ))}

        {NOVEMBER_DAYS.map((d) => {
          const dayFormatted = String(d.day).padStart(2, '0')
          const isSelected = selectedDayNumber === dayFormatted
          const isToday = d.isToday

          return (
            /* KATA KUNCI: KALENDER MINI TANGGAL - Tombol tanggal di widget mini kalender */
            <button
              key={d.day}
              type="button"
              onClick={() => onSelectDate(dayFormatted)}
              className={`h-6 w-6 mx-auto rounded-lg text-[11px] font-semibold flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-xs font-bold scale-105'
                  : isToday
                  ? isDark
                    ? 'bg-rose-500/20 text-rose-300 font-bold ring-1 ring-rose-500/50'
                    : 'bg-rose-50 text-rose-600 font-bold ring-1 ring-rose-400'
                  : isDark
                  ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-black'
              }`}
            >
              <span>{d.day}</span>
              {/* Event indicator dot */}
              {d.hasEvent && !isSelected && (
                <span className="w-1 h-1 rounded-full bg-rose-500 absolute bottom-0.5" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
