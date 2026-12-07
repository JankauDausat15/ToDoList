/**
 * ============================================================================
 * MODAL TAMBAH TUGAS BARU (CREATE TODO MODAL)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Overlays/CreateTodoModal.tsx
 * Fungsi Utama:
 * Popup modal yang muncul ketika user mengklik:
 * - Tombol "+" di header sidebar kiri
 * - Tombol "+ Add new task" pada kolom Kanban ("To do", "In progress", "Done")
 * - Tombol "New Task / Event" di halaman Kalender
 * Ketika disubmit, memanggil `onAddTodo()` di `App.tsx` yang menyimpan ke MySQL.
 * ============================================================================
 */
import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import type { TaskGroupData, TaskPriority, KanbanStatus } from '../../types'
import {
  getTodayInputValue,
  isPastDateInput,
  formatDateInputToDisplay,
} from '../../utils/dateValidation'
import { CategoryChipSelector, DEFAULT_CATEGORIES } from './CategoryChipSelector'
import {
  MAX_DESCRIPTION_WORDS,
  countWords,
  clampToMaxWords,
} from '../../utils/textValidation'

interface CreateTodoModalProps {
  isOpen: boolean
  onClose: () => void
  groups: TaskGroupData[]
  initialStatus?: KanbanStatus
  onAddTodo: (
    groupId: string,
    text: string,
    metadata?: {
      tag?: string
      priority?: TaskPriority
      estimateMinutes?: number
      dueDate?: string
      status?: KanbanStatus
      notes?: string
    }
  ) => void
}

export const CreateTodoModal: React.FC<CreateTodoModalProps> = ({
  isOpen,
  onClose,
  groups,
  initialStatus = 'todo',
  onAddTodo,
}) => {
  const [text, setText] = useState('')
  const [tag, setTag] = useState<string>(DEFAULT_CATEGORIES[0])
  // State deskripsi tugas (wajib diisi / required sebelum tugas bisa dibuat)
  const [description, setDescription] = useState('')
  const [descError, setDescError] = useState<string | null>(null)
  const [status, setStatus] = useState<KanbanStatus>(initialStatus)
  // Default tanggal deadline diisi tanggal hari ini (format YYYY-MM-DD agar cocok dengan <input type="date">)
  const [dueDate, setDueDate] = useState(getTodayInputValue())
  // State pesan error jika user mengetik tanggal sebelum hari ini
  const [dateError, setDateError] = useState<string | null>(null)

  // Sinkronkan status awal, tanggal hari ini, & bersihkan error setiap kali modal dibuka
  useEffect(() => {
    if (isOpen) {
      setStatus(initialStatus || 'todo')
      setDueDate(getTodayInputValue())
      setDateError(null)
      setDescription('')
      setDescError(null)
      if (!tag) {
        setTag(groups[0]?.title || DEFAULT_CATEGORIES[0])
      }
    }
  }, [isOpen, initialStatus, groups])

  if (!isOpen) return null

  // Ambil daftar judul proyek yang sudah dimiliki user agar ikut tampil di pilihan klik-klik kategori
  const existingGroupTitles = groups.map((g) => g.title)
  // Hitung jumlah kata saat ini di kolom Description untuk indikator 0 / 60 words
  const descriptionWordCount = countWords(description)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return

    // Validasi deskripsi wajib diisi dan maksimal 60 kata
    if (!description.trim()) {
      setDescError('Description is required!')
      return
    }
    if (countWords(description) > MAX_DESCRIPTION_WORDS) {
      setDescError(`Description cannot exceed ${MAX_DESCRIPTION_WORDS} words!`)
      return
    }

    // KATA KUNCI: VALIDASI DEADLINE TODO - Tolak penyimpanan jika tanggal deadline sebelum hari ini
    if (!dueDate || isPastDateInput(dueDate)) {
      setDateError('Due date cannot be earlier than today!')
      return
    }

    const chosenTag = tag.trim() || DEFAULT_CATEGORIES[0]
    // Cocokkan dengan grup proyek yang sudah ada, atau string kosong agar App.tsx membuat grup baru
    const matchedGroup = groups.find(
      (g) => g.title.toLowerCase() === chosenTag.toLowerCase()
    )

    onAddTodo(matchedGroup ? matchedGroup.id : '', text.trim(), {
      tag: chosenTag,
      // Ubah 'YYYY-MM-DD' -> '25 Nov 2026' sebelum ditampilkan di kartu Kanban & dikirim ke MySQL
      dueDate: formatDateInputToDisplay(dueDate),
      status,
      notes: description.trim(),
    })
    setText('')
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
        {/* KATA KUNCI: MODAL CREATE TODO - Popup tambah tugas baru dari Sidebar / tombol Add new task */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-white/10">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Create New Task
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Add a new task card to your project board
            </p>
          </div>

          {/* KATA KUNCI: BUTTON TUTUP MODAL TODO - Tombol silang (X) untuk menutup popup Create New Task */}
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {/* Form Tambah Tugas Baru (onSubmit -> handleSubmit -> onAddTodo -> POST MySQL) */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
              Task Title <span className="text-red-500">*</span>
            </label>
            {/* KATA KUNCI: INPUT JUDUL TODO BARU - Ketik judul tugas baru (wajib diisi, maks 100 karakter) */}
            <input
              type="text"
              autoFocus
              required
              maxLength={100}
              placeholder="e.g. Design new UI presentation"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-hidden focus:border-gray-900 dark:focus:border-white transition-colors"
            />
          </div>

          {/* KATA KUNCI: INPUT KATEGORI PROYEK TODO - Pemilih kategori klik-klik + tombol "+" tambah kategori baru */}
          <CategoryChipSelector
            label="Project Category"
            selectedCategory={tag}
            onSelectCategory={(cat) => setTag(cat)}
            existingGroupTitles={existingGroupTitles}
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
            {/* KATA KUNCI: INPUT DESKRIPSI TODO - Kolom deskripsi tugas (required & limit maksimal 60 kata) */}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
                Column / Status
              </label>
              {/* KATA KUNCI: INPUT STATUS KOLOM TODO - Dropdown pilih kolom awal To do, In progress, atau Done */}
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as KanbanStatus)}
                className="w-full bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-hidden focus:border-gray-900 cursor-pointer"
              >
                <option value="todo" className="bg-white dark:bg-[#18181B]">
                  To do
                </option>
                <option value="in_progress" className="bg-white dark:bg-[#18181B]">
                  In progress
                </option>
                <option value="done" className="bg-white dark:bg-[#18181B]">
                  Done
                </option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
                Due Date
              </label>
              {/* KATA KUNCI: INPUT DEADLINE TODO - Pilih tanggal batas waktu (min = hari ini, tidak bisa mundur ke kemarin) */}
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
              {/* Tampilkan pesan error jika user mengetik tanggal sebelum hari ini */}
              {dateError && (
                <p className="text-[11px] text-red-500 font-medium mt-1">
                  {dateError}
                </p>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 dark:border-white/10 flex items-center justify-end gap-3">
            {/* KATA KUNCI: BUTTON BATAL CREATE TODO - Tombol Cancel menutup modal tanpa simpan */}
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900 dark:hover:text-white px-3 py-2 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            {/* KATA KUNCI: BUTTON SIMPAN CREATE TODO - Tombol Create Task mengirim data tugas ke backend & MySQL */}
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
