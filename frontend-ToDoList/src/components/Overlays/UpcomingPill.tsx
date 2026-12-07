/**
 * ============================================================================
 * PIL PENGINGAT KEGIATAN MENDATANG (UPCOMING EVENT PILL)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Overlays/UpcomingPill.tsx
 * Fungsi Utama:
 * Kartu melayang di bagian tengah-bawah saat berada di tampilan Kalender.
 * Menampilkan pengingat kegiatan "Diskusi Kelompok Web" & tombol tutup (X).
 * ============================================================================
 */
import React, { useState } from 'react'
import { Video, X } from 'lucide-react'
import { CLASSMATES } from '../../data/mockData'

interface UpcomingPillProps {
  onJoinMeeting?: () => void
}

export const UpcomingPill: React.FC<UpcomingPillProps> = ({ onJoinMeeting }) => {
  const [isDismissed, setIsDismissed] = useState(false)

  if (isDismissed) return null

  return (
    <div
      onClick={onJoinMeeting}
      className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-white rounded-2xl px-4 py-3 shadow-[0_15px_40px_rgba(0,0,0,0.12)] border border-zinc-100 flex items-center gap-5 z-40 select-none hover:shadow-[0_20px_45px_rgba(0,0,0,0.18)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
    >
      {/* KATA KUNCI: BUTTON WIDGET UPCOMING PILL - Pil pengingat kegiatan mendatang di bawah kalender */}
      {/* Left: Video camera icon with gradient */}
      <div className="w-9 h-9 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-[0_2px_10px_rgba(244,63,94,0.35)]">
        <Video size={16} strokeWidth={2.4} />
      </div>

      {/* Center: Title & Subtitle */}
      <div className="flex flex-col">
        <span className="text-xs font-bold text-zinc-900 leading-tight group-hover:text-rose-600 transition-colors">
          Diskusi Kelompok Web
        </span>
        <span className="text-[11px] text-zinc-400 leading-tight mt-0.5">
          Upcoming event
        </span>
      </div>

      {/* Right: Overlapping stack of 3 student avatars (-space-x-2) */}
      <div className="-space-x-2 flex items-center shrink-0">
        {CLASSMATES.map((student) => (
          <img
            key={student.id}
            src={student.avatarUrl}
            alt={student.name}
            title={student.name}
            className="w-7 h-7 rounded-full ring-2 ring-white object-cover"
            onError={(e) => {
              const target = e.currentTarget
              target.style.display = 'none'
            }}
          />
        ))}
      </div>

      {/* KATA KUNCI: BUTTON TUTUP UPCOMING PILL - Tombol silang (X) menutup pil pengingat bawah */}
      <button
        type="button"
        title="Tutup pemberitahuan"
        onClick={(e) => {
          e.stopPropagation()
          setIsDismissed(true)
        }}
        className="text-zinc-300 hover:text-zinc-600 p-1 rounded-full hover:bg-zinc-100 transition-colors cursor-pointer ml-1"
      >
        <X size={13} />
      </button>
    </div>
  )
}
