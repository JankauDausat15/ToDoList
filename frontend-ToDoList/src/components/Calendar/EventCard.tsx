import React from 'react'
import { Video, MapPin, MoreHorizontal } from 'lucide-react'
import type { CalendarEventData, AppTheme } from '../../types'

interface EventCardProps {
  event: CalendarEventData
  hourHeight: number // height of 1 hour in pixels
  theme?: AppTheme
  onSelectEvent?: (event: CalendarEventData) => void
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  hourHeight,
  theme = 'light',
  onSelectEvent,
}) => {
  const isDark = theme === 'dark'

  // Calculate top and height
  const pixelsPerMinute = hourHeight / 60
  const topPos = Math.max(0, event.startMinute * pixelsPerMinute)
  const cardHeight = Math.max(38, event.durationMinute * pixelsPerMinute - 4) // small margin

  // Clean, subtle accent line indicator (non-colorful base, minimalist card styling from reference)
  let accentBorderClass = 'border-l-zinc-300 dark:border-l-zinc-600'
  let badgeStyle = 'bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-300'

  switch (event.type) {
    case 'urgent-red':
      accentBorderClass = 'border-l-rose-500'
      badgeStyle = 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300'
      break
    case 'coral':
      accentBorderClass = 'border-l-orange-400'
      badgeStyle = 'bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300'
      break
    case 'amber':
      accentBorderClass = 'border-l-amber-500'
      badgeStyle = 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
      break
    case 'cool-slate':
      accentBorderClass = 'border-l-zinc-400 dark:border-l-zinc-500'
      badgeStyle = 'bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-300'
      break
    case 'soft-zinc':
    default:
      accentBorderClass = 'border-l-zinc-300 dark:border-l-zinc-700'
      badgeStyle = 'bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-400'
      break
  }

  // Handle column split for overlapping cards
  let widthStyle: React.CSSProperties = {
    left: '3px',
    right: '3px',
    position: 'absolute',
  }

  if (event.columnSplit) {
    const { column, totalColumns } = event.columnSplit
    const widthPercent = 100 / totalColumns
    const leftPercent = column * widthPercent
    widthStyle = {
      left: `calc(${leftPercent}% + 2px)`,
      width: `calc(${widthPercent}% - 4px)`,
      position: 'absolute',
    }
  }

  const isSmall = cardHeight < 55
  const isOngoing =
    event.status === 'ongoing' ||
    (event.dayIndex === 1 && event.startMinute <= 66 && event.startMinute + event.durationMinute > 66)

  return (
    <div
      onClick={() => onSelectEvent?.(event)}
      style={{
        ...widthStyle,
        top: `${topPos}px`,
        height: `${cardHeight}px`,
      }}
      className={`rounded-2xl p-3 flex flex-col justify-between transition-all duration-150 hover:scale-[1.01] hover:shadow-md cursor-pointer select-none z-10 overflow-hidden group border border-l-[3.5px] ${accentBorderClass} ${
        isDark
          ? 'bg-[#18181B] border-white/[0.08] text-zinc-100 hover:border-white/20 shadow-[0_2px_8px_rgba(0,0,0,0.3)]'
          : 'bg-white border-zinc-200/80 text-zinc-900 hover:border-zinc-300 shadow-[0_2px_8px_rgba(0,0,0,0.03)]'
      }`}
    >
      {/* Top Header: Course Code, Live Indicator & Subtle Menu */}
      <div className="flex flex-col min-w-0">
        <div className="flex items-center justify-between gap-1 mb-1">
          <div className="flex items-center gap-1.5 min-w-0">
            {event.courseCode && (
              <span
                className={`text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md shrink-0 uppercase tracking-wider ${badgeStyle}`}
              >
                {event.courseCode}
              </span>
            )}
            {event.sks && (
              <span className="text-[10px] text-zinc-400 font-medium">
                {event.sks} SKS
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Live Status Badge */}
            {isOngoing && (
              <span className="flex items-center gap-1 text-[9px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5 rounded-full shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse inline-block" />
                LIVE
              </span>
            )}

            {/* Circular More Options Button matching Kanban card */}
            <div className="w-5 h-5 rounded-full border border-zinc-200 dark:border-white/10 opacity-0 group-hover:opacity-100 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-opacity">
              <MoreHorizontal size={11} />
            </div>
          </div>
        </div>

        {/* Title */}
        <h4
          className={`font-bold leading-snug tracking-tight truncate ${
            isSmall ? 'text-[11px]' : 'text-xs'
          } ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}
        >
          {event.title}
        </h4>

        {/* Time */}
        <span className="text-[10px] text-zinc-400 mt-0.5 font-normal tracking-tight whitespace-nowrap">
          {event.startTime} – {event.endTime}
        </span>
      </div>

      {/* Bottom Row: Video icon badge or location info */}
      <div className="flex items-center justify-between mt-auto pt-1">
        {event.hasVideo ? (
          <div
            title="Sesi Video Conference / Kuliah Online"
            className="w-5 h-5 rounded-full border border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400 flex items-center justify-center shrink-0 hover:border-zinc-400 transition-colors"
          >
            <Video size={10} strokeWidth={2} />
          </div>
        ) : (
          <div />
        )}

        {cardHeight > 60 && event.location && (
          <span className="text-[10px] text-zinc-400 font-medium truncate max-w-[120px] text-right flex items-center gap-1">
            <MapPin size={10} className="shrink-0 text-zinc-400" />
            <span className="truncate">{event.location.split('/')[0]}</span>
          </span>
        )}
      </div>
    </div>
  )
}
