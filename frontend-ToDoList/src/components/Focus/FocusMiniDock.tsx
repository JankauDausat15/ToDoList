/**
 * ============================================================================
 * DOCK MINI TIMER FOKUS POMODORO (FOCUS MINI DOCK)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Focus/FocusMiniDock.tsx
 * Fungsi Utama:
 * Widget melayang di pojok kanan bawah yang aktif saat user menekan tombol
 * "Start Focus Timer (25m)" atau shortcut keyboard `F`.
 * Berisi tombol Play/Pause, Reset 25 menit, tombol "Selesai" (checklist cepat),
 * dan tombol Tutup (X).
 * ============================================================================
 */
import React from 'react'
import { Play, Pause, RotateCcw, Check, X, Flame } from 'lucide-react'
import type { FocusSessionState } from '../../types'

interface FocusMiniDockProps {
  session: FocusSessionState
  onPlayPause: () => void
  onReset: () => void
  onClose: () => void
  onCompleteTask: (taskId: string | null) => void
}

export const FocusMiniDock: React.FC<FocusMiniDockProps> = ({
  session,
  onPlayPause,
  onReset,
  onClose,
  onCompleteTask,
}) => {
  if (!session.isActive) return null

  const minutes = Math.floor(session.remainingSeconds / 60)
  const seconds = session.remainingSeconds % 60
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const progressPercent =
    session.totalSeconds > 0
      ? ((session.totalSeconds - session.remainingSeconds) / session.totalSeconds) * 100
      : 0

  return (
    <aside
      aria-label="Integrated Focus Dock"
      className="fixed bottom-16 inset-x-3 md:bottom-6 md:inset-x-auto md:right-6 z-50 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3.5 bg-[#131B2E]/95 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 sm:px-4 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] select-none animate-in slide-in-from-bottom-4 duration-200"
    >
      {/* Active task info */}
      <div className="flex items-center gap-2.5 pr-2 border-r border-white/10 max-w-[165px] sm:max-w-[240px] min-w-0">
        <div className="relative flex items-center justify-center shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          {!session.isPaused && (
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping absolute" />
          )}
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1">
            <Flame size={11} className="text-amber-400 fill-amber-400" />
            <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">
              Deep Focus
            </span>
          </div>
          <span
            className="text-xs font-bold text-white truncate max-w-[180px]"
            title={session.taskTitle}
          >
            {session.taskTitle || 'Sesi Mandiri'}
          </span>
        </div>
      </div>

      {/* Kontrol Timer: Hitung Mundur, Play/Pause, Reset */}
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm font-black text-rose-400 tracking-tight">
          {formattedTime}
        </span>

        {/* KATA KUNCI: BUTTON PLAY PAUSE TIMER - Jeda atau lanjutkan hitung mundur di Focus Mini Dock */}
        <button
          type="button"
          onClick={onPlayPause}
          title={session.isPaused ? 'Lanjutkan Timer' : 'Jeda Timer'}
          className="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          {session.isPaused ? (
            <Play size={12} className="ml-0.5 fill-current" />
          ) : (
            <Pause size={12} className="fill-current" />
          )}
        </button>

        {/* KATA KUNCI: BUTTON RESET TIMER - Ulang hitung mundur Focus Mini Dock ke 25:00 */}
        <button
          type="button"
          onClick={onReset}
          title="Ulang 25 Menit"
          className="w-7 h-7 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCcw size={12} />
        </button>
      </div>

      {/* Tombol Selesaikan Tugas Cepat & Tutup Dock */}
      <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
        {/* KATA KUNCI: BUTTON SELESAI FOKUS DOCK - Tandai tugas selesai langsung dari Focus Mini Dock */}
        <button
          type="button"
          onClick={() => onCompleteTask(session.taskId)}
          title="Tandai tugas ini selesai langsung dari dock!"
          className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
        >
          <Check size={12} strokeWidth={3} />
          <span>Selesai</span>
        </button>

        {/* KATA KUNCI: BUTTON TUTUP FOKUS DOCK - Tutup widget melayang Focus Mini Dock */}
        <button
          type="button"
          onClick={onClose}
          title="Tutup Focus Dock"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer ml-1"
        >
          <X size={14} />
        </button>
      </div>

      {/* Subtle bottom progress line */}
      <div className="absolute bottom-0 left-3 right-3 h-[2px] bg-white/5 rounded-full overflow-hidden">
        <div
          style={{ width: `${progressPercent}%` }}
          className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-300"
        />
      </div>
    </aside>
  )
}
