import React from 'react'
import { Play, Pause, RotateCcw, X, CheckCircle, Coffee, Target } from 'lucide-react'
import type { FocusSessionState } from '../../types'

interface FocusTimerBarProps {
  session: FocusSessionState
  onPlayPause: () => void
  onReset: () => void
  onClose: () => void
  onCompleteSession: () => void
}

export const FocusTimerBar: React.FC<FocusTimerBarProps> = ({
  session,
  onPlayPause,
  onReset,
  onClose,
  onCompleteSession,
}) => {
  if (!session.isActive) return null

  const minutes = Math.floor(session.remainingSeconds / 60)
  const seconds = session.remainingSeconds % 60
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const progress = session.totalSeconds > 0
    ? ((session.totalSeconds - session.remainingSeconds) / session.totalSeconds) * 100
    : 0

  return (
    <aside
      aria-label="Sesi Fokus Belajar"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#161619] border border-white/10 rounded-2xl px-4 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-white flex items-center gap-4 select-none animate-in fade-in slide-in-from-top-3 duration-200"
    >
      {/* Status icon & session type */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center shrink-0">
          {session.sessionType === 'work' ? (
            <Target size={14} className="animate-pulse" />
          ) : (
            <Coffee size={14} className="text-amber-400" />
          )}
        </div>

        {/* Task Title */}
        <div className="max-w-[180px]">
          <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block">
            {session.sessionType === 'work' ? 'Sesi Fokus' : 'Istirahat'}
          </span>
          <span className="text-xs font-bold text-white truncate block">
            {session.taskTitle || 'Fokus Mandiri'}
          </span>
        </div>
      </div>

      {/* Timer & Mini Progress Bar */}
      <div className="flex flex-col items-center">
        <span className="text-sm font-mono font-extrabold tracking-tight text-white leading-none">
          {formattedTime}
        </span>
        <div className="w-16 h-1 bg-white/10 rounded-full mt-1.5 overflow-hidden">
          <div
            style={{ width: `${progress}%` }}
            className="h-full bg-[#EF4444] rounded-full transition-all duration-300"
          />
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-1">
        {/* Play/Pause */}
        <button
          type="button"
          onClick={onPlayPause}
          title={session.isPaused ? 'Lanjutkan' : 'Jeda'}
          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          {session.isPaused ? (
            <Play size={12} className="fill-white" />
          ) : (
            <Pause size={12} className="fill-white" />
          )}
        </button>

        {/* Reset */}
        <button
          type="button"
          onClick={onReset}
          title="Ulangi sesi"
          className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCcw size={12} />
        </button>

        {/* Complete early */}
        <button
          type="button"
          onClick={onCompleteSession}
          title="Selesaikan sesi sekarang & catat ke kalender"
          className="w-7 h-7 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 flex items-center justify-center transition-colors cursor-pointer"
        >
          <CheckCircle size={13} />
        </button>

        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          title="Tutup sesi"
          className="w-7 h-7 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5 flex items-center justify-center transition-colors cursor-pointer ml-1"
        >
          <X size={13} />
        </button>
      </div>
    </aside>
  )
}
