import React from 'react'
import type { AppTheme, CalendarViewMode } from '../../types'

export interface DayInfo {
  dayNumber: string
  dayName: string
  isActive: boolean
  isToday?: boolean
}

interface DayHeadersProps {
  days: DayInfo[]
  selectedDayIndex: number
  onSelectDay: (index: number) => void
  theme: AppTheme
  calendarView: CalendarViewMode
}

export const DayHeaders: React.FC<DayHeadersProps> = ({
  days,
  selectedDayIndex,
  onSelectDay,
  theme,
  calendarView,
}) => {
  const isDark = theme === 'dark'

  // Determine grid columns based on view mode
  let gridColsClass = 'grid-cols-5'
  if (calendarView === '7days') gridColsClass = 'grid-cols-7'
  else if (calendarView === 'day') gridColsClass = 'grid-cols-1'

  // If day view mode, display only selected day
  const displayedDays = calendarView === 'day' ? [days[selectedDayIndex] || days[0]] : days

  return (
    <div
      className={`grid ${gridColsClass} pl-16 pr-6 pt-2.5 pb-3 text-center border-b transition-colors select-none ${
        isDark
          ? 'bg-[#0D111D] border-white/[0.08]'
          : 'bg-[#F8FAFC] border-slate-200/80 shadow-2xs'
      }`}
    >
      {displayedDays.map((day, idx) => {
        const actualIndex = calendarView === 'day' ? selectedDayIndex : idx
        const isCurrentActive = actualIndex === selectedDayIndex
        const isToday = day.dayNumber === '08'

        return (
          <div
            key={day.dayNumber}
            onClick={() => onSelectDay(actualIndex)}
            className={`flex flex-col items-center justify-center cursor-pointer group transition-all relative py-1 rounded-xl ${
              isCurrentActive
                ? isDark
                  ? 'bg-white/[0.03]'
                  : 'bg-white/80 shadow-xs'
                : 'hover:bg-white/[0.02]'
            }`}
          >
            {/* Today badge */}
            {isToday ? (
              <span className="text-[9px] font-black uppercase tracking-wider text-white bg-gradient-to-r from-rose-500 to-red-600 px-2 py-0.2 rounded-full mb-1 shadow-xs">
                TODAY
              </span>
            ) : (
              <div className="h-4" />
            )}

            {/* Day Number: text-3xl font-black */}
            <span
              className={`text-3xl font-black tracking-tight leading-none transition-all ${
                isCurrentActive
                  ? isDark
                    ? 'text-white scale-105'
                    : 'text-slate-900 scale-105'
                  : isDark
                  ? 'text-slate-500 group-hover:text-slate-300'
                  : 'text-slate-400 group-hover:text-slate-700'
              }`}
            >
              {day.dayNumber}
            </span>

            {/* Day Label: Mon, Tue, etc. */}
            <span
              className={`text-[11px] mt-1 font-bold uppercase tracking-wider transition-colors ${
                isCurrentActive
                  ? isDark
                    ? 'text-rose-400 font-extrabold'
                    : 'text-rose-600 font-extrabold'
                  : isDark
                  ? 'text-slate-500 group-hover:text-slate-400'
                  : 'text-slate-400 group-hover:text-slate-600'
              }`}
            >
              {day.dayName}
            </span>

            {/* Vertical tick mark */}
            <div
              className={`w-1 h-1.5 mx-auto mt-1 rounded-full transition-all ${
                isCurrentActive
                  ? 'w-4 h-1 bg-gradient-to-r from-rose-500 to-red-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]'
                  : isDark
                  ? 'bg-slate-700/80 group-hover:bg-slate-500'
                  : 'bg-slate-300 group-hover:bg-slate-400'
              }`}
            />
          </div>
        )
      })}
    </div>
  )
}
