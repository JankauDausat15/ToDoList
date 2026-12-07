/**
 * ============================================================================
 * MODAL DETAIL JADWAL & KEGIATAN (EVENT DETAIL MODAL)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Overlays/EventDetailModal.tsx
 * Fungsi Utama:
 * Menampilkan rincian jadwal/meeting (waktu, lokasi, pengampu, peserta),
 * lengkap dengan tombol Hapus Jadwal, Tutup, dan Gabung Meeting.
 * ============================================================================
 */
import React from 'react'
import { X, Clock, MapPin, Video, User, Calendar, Trash2 } from 'lucide-react'
import type { CalendarEventData } from '../../types'
import { CLASSMATES } from '../../data/mockData'

interface EventDetailModalProps {
  event: CalendarEventData | null
  onClose: () => void
  onDeleteEvent?: (id: string) => void
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  onClose,
  onDeleteEvent,
}) => {
  if (!event) return null

  const dayNames = ['Senin, 07 Nov', 'Selasa, 08 Nov', 'Rabu, 09 Nov', 'Kamis, 10 Nov', 'Jumat, 11 Nov']
  const dayStr = dayNames[event.dayIndex] || 'November 2026'

  let badgeColor = 'bg-zinc-100 text-zinc-700'
  let badgeLabel = 'Sesi Rutin'

  switch (event.type) {
    case 'urgent-red':
      badgeColor = 'bg-rose-50 text-rose-700 border border-rose-200'
      badgeLabel = 'Prioritas / Deadline'
      break
    case 'coral':
      badgeColor = 'bg-orange-50 text-orange-700 border border-orange-200'
      badgeLabel = 'Diskusi & Kegiatan'
      break
    case 'sky':
      badgeColor = 'bg-sky-50 text-sky-700 border border-sky-200'
      badgeLabel = 'Kuliah & Teori'
      break
    case 'emerald':
      badgeColor = 'bg-emerald-50 text-emerald-700 border border-emerald-200'
      badgeLabel = 'Istirahat & Kebugaran'
      break
    case 'amber':
      badgeColor = 'bg-amber-50 text-amber-700 border border-amber-200'
      badgeLabel = 'Bimbingan & Presentasi'
      break
    case 'indigo':
      badgeColor = 'bg-indigo-50 text-indigo-700 border border-indigo-200'
      badgeLabel = 'Proyek & Praktikum'
      break
    case 'lavender':
      badgeColor = 'bg-purple-50 text-purple-700 border border-purple-200'
      badgeLabel = 'UI/UX & Riset'
      break
    case 'cool-slate':
      badgeColor = 'bg-slate-100 text-slate-800 border border-slate-200'
      badgeLabel = 'Perkuliahan & Lab'
      break
    default:
      badgeColor = 'bg-zinc-100 text-zinc-700 border border-zinc-200'
      badgeLabel = 'Sesi Mandiri'
      break
  }

  const handleDelete = () => {
    if (confirm(`Apakah Anda yakin ingin menghapus jadwal "${event.title}"?`)) {
      onDeleteEvent?.(event.id)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs select-none p-4">
      <div
        className="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-zinc-100 relative animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
      >
        {/* Top Actions: Delete & Close */}
        <div className="absolute top-5 right-5 flex items-center gap-1">
          {onDeleteEvent && (
            /* KATA KUNCI: BUTTON HAPUS DETAIL EVENT - Ikon tong sampah hapus jadwal dari popup detail */
            <button
              type="button"
              onClick={handleDelete}
              title="Hapus Event"
              className="text-zinc-400 hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 size={15} />
            </button>
          )}
          {/* KATA KUNCI: BUTTON TUTUP MODAL EVENT - Tombol silang (X) tutup modal detail event */}
          <button
            type="button"
            onClick={onClose}
            title="Tutup"
            className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-full hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Badge & Day */}
        <div className="flex items-center gap-2 mb-2 pr-12">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${badgeColor}`}>
            {badgeLabel}
          </span>
          <span className="text-xs text-zinc-400 flex items-center gap-1 font-medium">
            <Calendar size={12} /> {dayStr}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-zinc-900 leading-snug tracking-tight mt-1">
          {event.title}
        </h3>

        {/* Time */}
        <div className="flex items-center gap-2 mt-2.5 text-xs text-zinc-600 font-medium">
          <Clock size={14} className="text-zinc-400" />
          <span>
            {event.startTime} – {event.endTime} ({event.durationMinute} menit)
          </span>
        </div>

        {/* Location / Instructor */}
        {event.location && (
          <div className="flex items-center gap-2 mt-2 text-xs text-zinc-600">
            <MapPin size={14} className="text-zinc-400" />
            <span className="truncate">{event.location}</span>
          </div>
        )}

        {event.instructor && (
          <div className="flex items-center gap-2 mt-2 text-xs text-zinc-600">
            <User size={14} className="text-zinc-400" />
            <span>Pengampu: {event.instructor}</span>
          </div>
        )}

        {/* Attendees Stack */}
        <div className="mt-4 pt-4 border-t border-zinc-100">
          <span className="text-[11px] font-semibold text-zinc-400 block mb-2 uppercase tracking-wider">
            Peserta / Kelompok
          </span>
          <div className="flex items-center gap-2">
            <div className="-space-x-2 flex items-center">
              {CLASSMATES.map((student) => (
                <img
                  key={student.id}
                  src={student.avatarUrl}
                  alt={student.name}
                  title={student.name}
                  className="w-7 h-7 rounded-full ring-2 ring-white object-cover"
                />
              ))}
            </div>
            <span className="text-xs text-zinc-600 font-medium ml-1">
              + Anda & 3 anggota kelompok
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-5 flex items-center gap-2">
          {event.hasVideo ? (
            /* KATA KUNCI: BUTTON GABUNG MEETING - Tombol hitam Gabung Meeting pada event dengan tautan video */
            <button
              type="button"
              onClick={() => {
                alert(`Membuka ruang video conference untuk: "${event.title}"`)
                onClose()
              }}
              className="flex-1 bg-[#111111] hover:bg-zinc-800 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-98"
            >
              <Video size={14} />
              <span>Gabung Meeting</span>
            </button>
          ) : (
            /* KATA KUNCI: BUTTON TUTUP DETAIL EVENT - Tombol Tutup Detail pada popup detail event */
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold py-2.5 px-4 rounded-xl transition-all cursor-pointer"
            >
              Tutup Detail
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
