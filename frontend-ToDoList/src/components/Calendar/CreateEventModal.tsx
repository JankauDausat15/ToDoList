/**
 * ============================================================================
 * MODAL TEMPLATE TUGAS & JADWAL BARU (CREATE EVENT / TEMPLATE MODAL)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Calendar/CreateEventModal.tsx
 * Fungsi Utama:
 * Modal yang muncul saat menekan tombol hitam/putih "New template" di header kanan atas.
 * Memungkinkan pembuatan kartu Kanban baru lengkap dengan progress awal & anggota tim.
 * ============================================================================
 */
import React, { useState, useEffect } from 'react'
import { X, Check } from 'lucide-react'
import type { CalendarEventData, TaskGroupData } from '../../types'
import { CLASSMATES } from '../../data/mockData'
import {
  getTodayInputValue,
  isPastDateInput,
  formatDateInputToDisplay,
} from '../../utils/dateValidation'
import { CategoryChipSelector, DEFAULT_CATEGORIES } from '../Overlays/CategoryChipSelector'
import {
  MAX_DESCRIPTION_WORDS,
  countWords,
  clampToMaxWords,
} from '../../utils/textValidation'

interface CreateEventModalProps {
  isOpen: boolean
  onClose: () => void
  groups?: TaskGroupData[]
  initialDayIndex?: number
  initialHour?: number
  onAddEvent?: (event: Omit<CalendarEventData, 'id'>) => void
  onAddTask?: (task: {
    title: string
    subtitle: string
    description?: string
    column: 'todo' | 'in_progress' | 'done'
    dueDate: string
    progressCurrent: number
    progressTotal: number
  }) => void
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({
  isOpen,
  onClose,
  groups = [],
  onAddEvent,
  onAddTask,
}) => {
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState<string>(DEFAULT_CATEGORIES[0])
  // State deskripsi tugas (wajib diisi / required sebelum tugas template disimpan)
  const [description, setDescription] = useState('')
  const [descError, setDescError] = useState<string | null>(null)
  const [column, setColumn] = useState<'todo' | 'in_progress' | 'done'>('todo')
  // Default tanggal deadline diisi tanggal hari ini (format YYYY-MM-DD agar cocok dengan <input type="date">)
  const [dueDate, setDueDate] = useState(getTodayInputValue())
  // State pesan error jika user mengetik tanggal sebelum hari ini
  const [dateError, setDateError] = useState<string | null>(null)
  const [progressCurrent, setProgressCurrent] = useState(4)
  const [progressTotal, setProgressTotal] = useState(10)
  const [selectedMembers, setSelectedMembers] = useState<string[]>([CLASSMATES[0].id, CLASSMATES[1].id])

  // Reset tanggal ke hari ini dan bersihkan pesan error tiap kali modal dibuka
  useEffect(() => {
    if (isOpen) {
      setDueDate(getTodayInputValue())
      setDateError(null)
      setDescription('')
      setDescError(null)
      if (!subtitle) {
        setSubtitle(groups[0]?.title || DEFAULT_CATEGORIES[0])
      }
    }
  }, [isOpen, groups])

  if (!isOpen) return null

  const toggleMember = (id: string) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    )
  }

  // Hitung jumlah kata saat ini di kolom Description untuk indikator 0 / 60 words
  const descriptionWordCount = countWords(description)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    // Validasi deskripsi wajib diisi dan maksimal 60 kata
    if (!description.trim()) {
      setDescError('Description is required!')
      return
    }
    if (countWords(description) > MAX_DESCRIPTION_WORDS) {
      setDescError(`Description cannot exceed ${MAX_DESCRIPTION_WORDS} words!`)
      return
    }

    // KATA KUNCI: VALIDASI DEADLINE TEMPLATE - Tolak penyimpanan jika tanggal deadline sebelum hari ini
    if (!dueDate || isPastDateInput(dueDate)) {
      setDateError('Due date cannot be earlier than today!')
      return
    }

    const formattedDueDate = formatDateInputToDisplay(dueDate)

    if (onAddTask) {
      onAddTask({
        title: title.trim(),
        subtitle: subtitle.trim() || DEFAULT_CATEGORIES[0],
        description: description.trim(),
        column,
        dueDate: formattedDueDate,
        progressCurrent,
        progressTotal,
      })
    } else if (onAddEvent) {
      onAddEvent({
        title: title.trim(),
        startTime: '10:00 AM',
        endTime: '11:30 AM',
        dayIndex: 1,
        startMinute: 60,
        durationMinute: 90,
        type: 'soft-zinc',
        location: subtitle,
      })
    }

    setTitle('')
    setDescription('')
    setDescError(null)
    setDateError(null)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs select-none p-3 sm:p-4">
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto custom-scrollbar bg-white dark:bg-[#18181B] rounded-2xl p-4 sm:p-6 shadow-2xl border border-gray-100 dark:border-white/10 relative animate-in fade-in zoom-in-95 duration-150 text-gray-900 dark:text-white"
        role="dialog"
      >
        {/* KATA KUNCI: MODAL CREATE TEMPLATE - Popup modal dari tombol New template di header kanan atas */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-white/10">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Create New Task
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Add a new task card to your project board
            </p>
          </div>

          {/* KATA KUNCI: BUTTON TUTUP MODAL TEMPLATE - Tombol silang (X) tutup modal New template */}
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {/* Form Pembuatan Task Template */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* KATA KUNCI: INPUT JUDUL TEMPLATE - Kolom isi nama tugas template */}
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              autoFocus
              required
              maxLength={100}
              placeholder="e.g. Design new UI presentation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-hidden focus:border-gray-900 dark:focus:border-white transition-colors"
            />
          </div>

          {/* KATA KUNCI: INPUT KATEGORI TEMPLATE - Pemilih kategori klik-klik + tombol "+" tambah kategori baru */}
          <CategoryChipSelector
            label="Project / Promotion Category"
            selectedCategory={subtitle}
            onSelectCategory={(cat) => setSubtitle(cat)}
            existingGroupTitles={groups.map((g) => g.title)}
            isModalOpen={isOpen}
          />

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Description <span className="text-red-500">*</span>
              </label>
              {/* Indikator penghitung batas maksimal 60 kata secara real-time */}
              <span
                className={`text-[11px] font-medium tabular-nums ${
                  descriptionWordCount >= MAX_DESCRIPTION_WORDS
                    ? 'text-red-500 font-semibold'
                    : descriptionWordCount >= MAX_DESCRIPTION_WORDS - 5
                    ? 'text-amber-500'
                    : 'text-gray-400'
                }`}
              >
                {descriptionWordCount} / {MAX_DESCRIPTION_WORDS} words
              </span>
            </div>
            {/* KATA KUNCI: INPUT DESKRIPSI TEMPLATE - Kolom deskripsi tugas template (required & limit maksimal 60 kata) */}
            <textarea
              required
              rows={3}
              placeholder="Write a brief task description or details (max 60 words)..."
              value={description}
              onChange={(e) => {
                const { value, exceeded } = clampToMaxWords(e.target.value, MAX_DESCRIPTION_WORDS)
                setDescription(value)
                setDescError(
                  exceeded ? `Maximum ${MAX_DESCRIPTION_WORDS} words limit reached.` : null
                )
              }}
              className="w-full bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-hidden focus:border-gray-900 dark:focus:border-white transition-colors resize-none leading-relaxed"
            />
            {descError && (
              <p className="text-[11px] text-red-500 font-medium mt-1">
                {descError}
              </p>
            )}
          </div>

          {/* Pilihan Kolom Board Status (To do / In progress / Done) */}
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
              Board Column
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'todo', label: 'To do' },
                  { id: 'in_progress', label: 'In progress' },
                  { id: 'done', label: 'Done' },
                ] as const
              ).map((c) => (
                /* KATA KUNCI: BUTTON PILIH KOLOM TEMPLATE - Pilih kolom awal To do, In progress, atau Done */
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColumn(c.id)}
                  className={`py-2 text-xs rounded-xl font-medium transition-all cursor-pointer text-center ${
                    column === c.id
                      ? 'bg-[#1C1D22] text-white font-semibold shadow-xs'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200/80'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date & Progress Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
                Due Date
              </label>
              {/* KATA KUNCI: INPUT DEADLINE TEMPLATE - Pilih tanggal deadline (min = hari ini, tidak bisa sebelum hari ini) */}
              <input
                type="date"
                min={getTodayInputValue()}
                required
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value)
                  setDateError(null)
                }}
                className="w-full bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-hidden focus:border-gray-900"
              />
              {/* Tampilkan pesan error jika tanggal yang diketik berada di masa lalu */}
              {dateError && (
                <p className="text-[11px] text-red-500 font-medium mt-1">
                  {dateError}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
                Progress (Completed / Total)
              </label>
              <div className="flex items-center gap-1.5">
                {/* KATA KUNCI: INPUT PROGRESS AWAL TEMPLATE - Angka progress selesai awal */}
                <input
                  type="number"
                  min="0"
                  max={progressTotal}
                  value={progressCurrent}
                  onChange={(e) => setProgressCurrent(Number(e.target.value))}
                  className="w-16 bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-2.5 py-2 text-xs text-center font-bold text-gray-900 dark:text-white focus:outline-hidden focus:border-gray-900"
                />
                <span className="text-gray-400 text-xs font-bold">/</span>
                {/* KATA KUNCI: INPUT PROGRESS TOTAL TEMPLATE - Angka target total progress */}
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={progressTotal}
                  onChange={(e) => setProgressTotal(Number(e.target.value))}
                  className="w-16 bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-2.5 py-2 text-xs text-center font-bold text-gray-900 dark:text-white focus:outline-hidden focus:border-gray-900"
                />
              </div>
            </div>
          </div>

          {/* Assign Team Members */}
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
              Assign Team Members
            </label>
            <div className="flex items-center gap-2">
              {CLASSMATES.slice(0, 4).map((m) => {
                const isSelected = selectedMembers.includes(m.id)
                return (
                  /* KATA KUNCI: BUTTON PILIH ANGGOTA TEMPLATE - Klik avatar teman untuk menugaskan ke kartu */
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMember(m.id)}
                    title={m.name}
                    className={`relative w-8 h-8 rounded-full overflow-hidden transition-all cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-gray-900 dark:ring-white scale-105'
                        : 'opacity-50 hover:opacity-100 ring-1 ring-gray-200'
                    }`}
                  >
                    <img src={m.avatarUrl} alt={m.name} className="w-full h-full object-cover" />
                    {isSelected && (
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <Check size={12} className="text-white drop-shadow-sm" strokeWidth={3} />
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Actions: Cancel & Create Task */}
          <div className="pt-3 border-t border-gray-100 dark:border-white/10 flex items-center justify-end gap-3">
            {/* KATA KUNCI: BUTTON BATAL CREATE TEMPLATE - Tutup modal template tanpa simpan */}
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900 dark:hover:text-white px-3 py-2 cursor-pointer transition-colors"
            >
              Cancel
            </button>

            {/* KATA KUNCI: BUTTON SIMPAN CREATE TEMPLATE - Submit template tugas baru ke Kanban & MySQL */}
            <button
              type="submit"
              className="bg-[#1C1D22] hover:bg-black text-white px-5 py-2.5 rounded-full text-xs font-medium cursor-pointer transition-colors shadow-xs"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
