import React, { useState } from 'react'
import type { CalendarEventData, TodoItemData, AppTheme, CalendarViewMode } from '../../types'
import { EventCard } from './EventCard'

interface TimeGridProps {
  events: CalendarEventData[]
  onSelectEvent?: (event: CalendarEventData) => void
  selectedDayIndex: number
  onEmptySlotClick?: (dayIndex: number, hour: number) => void
  onDropTaskToCalendar?: (dayIndex: number, hour: number, task: TodoItemData) => void
  theme: AppTheme
  calendarView: CalendarViewMode
}

const HOUR_HEIGHT = 84 // 84px per hour slot (1.4px per minute)

const HOURS = [
  { label: '9 am', hour: 9, isCurrent: false },
  { label: '10 am', hour: 10, isCurrent: true },
  { label: '11 am', hour: 11, isCurrent: false },
  { label: 'noon', hour: 12, isCurrent: false },
  { label: '1 pm', hour: 13, isCurrent: false },
  { label: '2 pm', hour: 14, isCurrent: false },
  { label: '3 pm', hour: 15, isCurrent: false },
  { label: '4 pm', hour: 16, isCurrent: false },
  { label: '5 pm', hour: 17, isCurrent: false },
  { label: '6 pm', hour: 18, isCurrent: false },
]

export const TimeGrid: React.FC<TimeGridProps> = ({
  events,
  onSelectEvent,
  selectedDayIndex,
  onEmptySlotClick,
  onDropTaskToCalendar,
  theme,
  calendarView,
}) => {
  const [hoveredDropSlot, setHoveredDropSlot] = useState<{ dayIdx: number; hour: number } | null>(null)
  const isDark = theme === 'dark'

  // Current time position: 10:00 AM is 60 minutes after 9:00 AM
  const currentTimeTop = 60 * (HOUR_HEIGHT / 60) // 84px

  // Determine active columns based on calendarView
  let dayIndices: number[] = [0, 1, 2, 3, 4]
  let gridColsClass = 'grid-cols-5'

  if (calendarView === '7days') {
    dayIndices = [0, 1, 2, 3, 4, 5, 6]
    gridColsClass = 'grid-cols-7'
  } else if (calendarView === 'day') {
    dayIndices = [selectedDayIndex]
    gridColsClass = 'grid-cols-1'
  }

  const handleDragOver = (e: React.DragEvent, dayIdx: number, hour: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    setHoveredDropSlot({ dayIdx, hour })
  }

  const handleDragLeave = () => {
    setHoveredDropSlot(null)
  }

  const handleDrop = (e: React.DragEvent, dayIdx: number, hour: number) => {
    e.preventDefault()
    setHoveredDropSlot(null)
    try {
      const dataStr = e.dataTransfer.getData('application/json')
      if (dataStr) {
        const task: TodoItemData = JSON.parse(dataStr)
        onDropTaskToCalendar?.(dayIdx, hour, task)
      }
    } catch (err) {
      console.error('Error handling drop:', err)
    }
  }

  return (
    <div
      className={`flex-1 relative overflow-y-auto custom-scrollbar select-none transition-colors ${
        isDark ? 'bg-[#0D111D]' : 'bg-[#F8FAFC]'
      }`}
    >
      {/* Top 'all day' row */}
      <div
        className={`flex items-center border-b h-9 transition-colors ${
          isDark ? 'border-white/[0.06]' : 'border-slate-200/70'
        }`}
      >
        <div className="w-16 shrink-0 text-right pr-4 text-[11px] font-medium text-slate-400">
          all day
        </div>
        <div
          className={`flex-1 grid ${gridColsClass} h-full divide-x pr-6 transition-colors ${
            isDark ? 'divide-white/[0.05]' : 'divide-slate-200/60'
          }`}
        >
          {dayIndices.map((dIdx) => (
            <div
              key={dIdx}
              className={`h-full ${
                dIdx === selectedDayIndex
                  ? isDark
                    ? 'bg-white/[0.02]'
                    : 'bg-white/60'
                  : ''
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Time Grid Area */}
      <div className="relative flex min-h-[840px] pb-40">
        {/* Left Gutter: Time Axis (w-16) */}
        <div className="w-16 shrink-0 relative select-none">
          {HOURS.map((h, index) => {
            const topPos = index * HOUR_HEIGHT
            return (
              <div
                key={h.label}
                style={{ top: `${topPos}px` }}
                className="absolute right-4 -translate-y-1/2 flex items-center"
              >
                <span
                  className={`text-[11px] font-medium whitespace-nowrap transition-colors ${
                    h.isCurrent
                      ? 'text-rose-500 font-bold'
                      : isDark
                      ? 'text-slate-500'
                      : 'text-slate-400'
                  }`}
                >
                  {h.label}
                </span>
              </div>
            )
          })}
        </div>

        {/* Content Canvas */}
        <div className="flex-1 relative pr-6">
          {/* Horizontal Hairlines */}
          <div className="absolute inset-0 pointer-events-none">
            {HOURS.map((_, index) => {
              const topPos = index * HOUR_HEIGHT
              return (
                <div
                  key={index}
                  style={{ top: `${topPos}px` }}
                  className={`absolute left-0 right-6 border-b transition-colors ${
                    isDark ? 'border-white/[0.05]' : 'border-slate-200/60'
                  }`}
                />
              )
            })}
          </div>

          {/* Current Time Indicator Line (10 am): Radiant Crimson with soft glow */}
          <div
            style={{ top: `${currentTimeTop}px` }}
            className="absolute left-0 right-6 z-20 pointer-events-none flex items-center"
          >
            {/* Pulsing red dot at left of grid */}
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 -ml-1.5 shrink-0 ring-2 ring-white dark:ring-[#0D111D] shadow-[0_0_10px_rgba(244,63,94,0.7)]" />
            <div className="bg-gradient-to-r from-rose-500 to-rose-400/60 h-[1.5px] w-full shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
          </div>

          {/* Column Grids */}
          <div
            className={`grid ${gridColsClass} h-full relative divide-x border-r transition-colors ${
              isDark
                ? 'divide-white/[0.05] border-white/[0.05]'
                : 'divide-slate-200/60 border-slate-200/60'
            }`}
          >
            {dayIndices.map((dayIdx) => {
              const dayEvents = events.filter((e) => e.dayIndex === dayIdx)
              const isSelectedDay = dayIdx === selectedDayIndex

              return (
                <div
                  key={dayIdx}
                  className={`relative h-full transition-colors ${
                    isSelectedDay
                      ? isDark
                        ? 'bg-white/[0.02]'
                        : 'bg-white/50'
                      : ''
                  }`}
                >
                  {/* Interactive hour slots with Drop Zone support */}
                  {HOURS.map((h, hIdx) => {
                    const isDropTarget =
                      hoveredDropSlot?.dayIdx === dayIdx && hoveredDropSlot?.hour === h.hour

                    return (
                      <div
                        key={h.label}
                        style={{ top: `${hIdx * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                        onClick={() => onEmptySlotClick?.(dayIdx, h.hour)}
                        onDragOver={(e) => handleDragOver(e, dayIdx, h.hour)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, dayIdx, h.hour)}
                        className={`absolute left-0 right-0 transition-all cursor-pointer group/slot ${
                          isDropTarget
                            ? 'bg-rose-500/15 border-2 border-dashed border-rose-500 z-30'
                            : isDark
                            ? 'hover:bg-white/[0.03]'
                            : 'hover:bg-rose-500/[0.04]'
                        }`}
                      >
                        {isDropTarget ? (
                          <div className="h-full flex items-center justify-center text-[11px] font-bold text-rose-500 bg-white/90 dark:bg-[#131B2E]/90 backdrop-blur-xs rounded-xl mx-1 shadow-sm border border-rose-500/30">
                            + Drop untuk menjadwalkan ({h.label})
                          </div>
                        ) : (
                          <span className="opacity-0 group-hover/slot:opacity-100 text-[10px] text-slate-400 font-semibold absolute top-1.5 right-2 transition-opacity pointer-events-none">
                            + Event
                          </span>
                        )}
                      </div>
                    )
                  })}

                  {/* Events in this day */}
                  {dayEvents.map((evt) => (
                    <EventCard
                      key={evt.id}
                      event={evt}
                      hourHeight={HOUR_HEIGHT}
                      theme={theme}
                      onSelectEvent={onSelectEvent}
                    />
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
