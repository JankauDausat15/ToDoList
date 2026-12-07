/**
 * ============================================================================
 * PANEL LACI DETAIL TUGAS & PROGRESS INSPECTOR (TASK DETAIL DRAWER)
 * ============================================================================
 * File: frontend-ToDoList/src/components/LeftSidebar/TaskDetailDrawer.tsx
 * Fungsi Utama:
 * Panel geser kanan yang muncul saat pengguna mengklik salah satu kartu Kanban.
 * Berisi fitur lengkap untuk mengedit tugas dan menyinkronkannya ke MySQL:
 * - Toggle status selesai (Checklist pojok kiri atas)
 * - Tombol hapus tugas & tombol tutup drawer (X)
 * - Edit Judul Tugas, Tombol Mulai Fokus Timer (25 menit)
 * - Pemilihan Prioritas (Urgent, High, Medium, Low), Estimasi Waktu (15m-120m)
 * - Pengatur Slider Progress (0 - 10) yang langsung update MySQL
 * - Daftar Sub-tugas (checklist & tambah subtugas baru) + Catatan (Notes)
 * ============================================================================
 */
import React, { useState } from 'react'
import {
  X,
  Check,
  Play,
  Tag,
  Clock,
  Trash2,
  AlertCircle,
  FileText,
  BarChart3,
} from 'lucide-react'
import type { TodoItemData, TaskPriority } from '../../types'

interface TaskDetailDrawerProps {
  task: TodoItemData | null
  isOpen: boolean
  onClose: () => void
  onUpdateTask: (updated: TodoItemData) => void
  onDeleteTask: (taskId: string) => void
  onStartFocus: (task: TodoItemData) => void
  onScheduleTask?: (task: TodoItemData) => void
}

const PRIORITIES: { id: TaskPriority; label: string; color: string; dotColor: string }[] = [
  { id: 'urgent', label: 'Urgent', color: 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400', dotColor: 'bg-rose-500' },
  { id: 'high', label: 'High', color: 'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400', dotColor: 'bg-orange-500' },
  { id: 'medium', label: 'Medium', color: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-white/10 dark:text-gray-300', dotColor: 'bg-gray-400' },
  { id: 'low', label: 'Low', color: 'bg-gray-50 text-gray-500 border-gray-200 dark:bg-white/5 dark:text-gray-400', dotColor: 'bg-gray-300' },
]

const ESTIMATES = [15, 30, 45, 60, 90, 120]

export const TaskDetailDrawer: React.FC<TaskDetailDrawerProps> = ({
  task,
  isOpen,
  onClose,
  onUpdateTask,
  onDeleteTask,
  onStartFocus,
}) => {
  const [newSubtaskText, setNewSubtaskText] = useState('')

  if (!isOpen || !task) return null

  const handleTitleChange = (newTitle: string) => {
    onUpdateTask({ ...task, text: newTitle })
  }

  const handlePriorityChange = (priority: TaskPriority) => {
    onUpdateTask({ ...task, priority })
  }

  const handleEstimateChange = (estimateMinutes: number) => {
    onUpdateTask({ ...task, estimateMinutes })
  }

  const handleNotesChange = (notes: string) => {
    onUpdateTask({ ...task, notes })
  }

  const handleToggleSubtask = (subtaskId: string) => {
    const updatedSubtasks = (task.subtasks || []).map((sub) =>
      sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
    )
    onUpdateTask({ ...task, subtasks: updatedSubtasks })
  }

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubtaskText.trim()) return

    const newSub = {
      id: `sub-${Date.now()}`,
      text: newSubtaskText.trim(),
      completed: false,
    }
    const currentSubs = task.subtasks || []
    onUpdateTask({ ...task, subtasks: [...currentSubs, newSub] })
    setNewSubtaskText('')
  }

  const completedSubtasksCount = (task.subtasks || []).filter((s) => s.completed).length
  const totalSubtasksCount = (task.subtasks || []).length
  const progressPercent = totalSubtasksCount > 0
    ? Math.round((completedSubtasksCount / totalSubtasksCount) * 100)
    : 0

  return (
    <div
      role="dialog"
      aria-label="Task Details"
      className="fixed inset-y-0 right-0 w-full sm:w-[420px] max-w-full bg-white dark:bg-[#18181B] border-l border-gray-100 dark:border-white/10 z-50 text-gray-900 dark:text-white shadow-2xl flex flex-col select-none animate-in slide-in-from-right duration-200"
    >
      {/* KATA KUNCI: MODAL DETAIL TUGAS - Panel geser kanan TaskDetailDrawer untuk edit detail & slider progress */}
      <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100 dark:border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          {/* KATA KUNCI: BUTTON CHECKLIST SELESAI DRAWER - Centang untuk tandai tugas selesai / belum */}
          <button
            type="button"
            onClick={() => onUpdateTask({ ...task, completed: !task.completed })}
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
              task.completed
                ? 'bg-[#1C1D22] border-[#1C1D22] text-white'
                : 'border-gray-300 dark:border-zinc-600 hover:border-gray-500'
            }`}
          >
            {task.completed && <Check size={11} strokeWidth={3} />}
          </button>
          <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
            {task.completed ? 'Completed' : 'In Progress'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* KATA KUNCI: BUTTON HAPUS TUGAS DRAWER - Ikon tong sampah untuk hapus tugas dari TaskDetailDrawer */}
          <button
            type="button"
            onClick={() => {
              if (confirm('Delete this task?')) {
                onDeleteTask(task.id)
                onClose()
              }
            }}
            title="Delete task"
            className="w-7 h-7 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors cursor-pointer"
          >
            <Trash2 size={13} />
          </button>
          {/* KATA KUNCI: BUTTON TUTUP DRAWER - Tombol silang (X) tutup panel detail kanan */}
          <button
            type="button"
            onClick={onClose}
            title="Close"
            className="w-7 h-7 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Isi Konten Panel Detail Tugas */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* KATA KUNCI: INPUT JUDUL TUGAS DRAWER - Edit judul tugas secara langsung di panel detail (auto-save ke MySQL) */}
        <div>
          <input
            type="text"
            value={task.text}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Task Title..."
            className={`w-full bg-transparent text-lg font-bold text-gray-900 dark:text-white focus:outline-hidden tracking-tight leading-snug ${
              task.completed ? 'line-through text-gray-400' : ''
            }`}
          />
          <p className="text-xs text-gray-400 mt-1">
            {task.tag || 'Dribbble marketing'} • Due {task.dueDate || '24 Aug 2022'}
          </p>
        </div>

        {/* KATA KUNCI: BUTTON FOKUS TIMER DRAWER - Mulai sesi Pomodoro 25 menit di Focus Mini Dock */}
        <div>
          <button
            type="button"
            onClick={() => {
              onStartFocus(task)
              onClose()
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1C1D22] hover:bg-black text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
          >
            <Play size={12} className="fill-current" />
            <span>Start Focus Timer (25m)</span>
          </button>
        </div>

        {/* Properti Metadata Tugas: Prioritas, Kategori, Estimasi Waktu, & Slider Progress */}
        <div className="space-y-3.5 bg-[#F9FAFB] dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5">
          {/* Pilihan Level Prioritas */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
              <AlertCircle size={14} className="text-gray-400" /> Priority
            </span>
            <div className="flex items-center gap-1">
              {PRIORITIES.map((p) => {
                const isSelected = (task.priority || 'medium') === p.id
                return (
                  /* KATA KUNCI: BUTTON PRIORITAS TUGAS - Pilih tingkat prioritas Urgent, High, Medium, atau Low */
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePriorityChange(p.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? p.color
                        : 'border-transparent text-gray-400 hover:text-gray-700'
                    }`}
                  >
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${p.dotColor} mr-1`} />
                    {p.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Label Proyek / Kategori */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
              <Tag size={14} className="text-gray-400" /> Project / Category
            </span>
            <span className="text-xs font-medium bg-white dark:bg-white/10 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full border border-gray-200 dark:border-white/10">
              {task.tag || 'Marketing'}
            </span>
          </div>

          {/* Pilihan Estimasi Durasi Pengerjaan */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
              <Clock size={14} className="text-gray-400" /> Estimate
            </span>
            <div className="flex items-center gap-1">
              {ESTIMATES.map((min) => {
                const isSelected = (task.estimateMinutes || 45) === min
                return (
                  /* KATA KUNCI: BUTTON ESTIMASI WAKTU - Pilih target durasi pengerjaan 15m sampai 120m */
                  <button
                    key={min}
                    type="button"
                    onClick={() => handleEstimateChange(min)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-bold'
                        : 'text-gray-500 hover:text-gray-900 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10'
                    }`}
                  >
                    {min}m
                  </button>
                )
              })}
            </div>
          </div>

          {/* KATA KUNCI: INPUT SLIDER PROGRESS - Geser nilai 0-10 untuk update progress kartu & pindah kolom otomatis */}
          <div className="flex flex-col gap-2 pt-2 border-t border-gray-200/60 dark:border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
                <BarChart3 size={14} className="text-gray-400" /> Progress
              </span>
              <span className="text-xs font-mono font-bold text-gray-900 dark:text-white tabular-nums">
                {task.progressCurrent ?? 0} / {task.progressTotal ?? 10} ({Math.round(((task.progressCurrent ?? 0) / (task.progressTotal ?? 10)) * 100)}%)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={task.progressTotal ?? 10}
              step={1}
              value={task.progressCurrent ?? 0}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10)
                const newStatus = val === 10 ? 'done' : val > 0 ? 'in_progress' : 'todo'
                onUpdateTask({
                  ...task,
                  progressCurrent: val,
                  kanbanStatus: newStatus,
                  completed: val === 10,
                })
              }}
              className="w-full accent-zinc-900 dark:accent-white cursor-pointer h-1.5 bg-gray-200 dark:bg-zinc-700 rounded-lg appearance-none"
            />
          </div>
        </div>

        {/* Subtasks Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 tracking-tight">
              Subtasks ({completedSubtasksCount}/{totalSubtasksCount})
            </h3>
            {totalSubtasksCount > 0 && (
              <span className="text-xs font-mono text-gray-400 font-semibold">
                {progressPercent}%
              </span>
            )}
          </div>

          {/* Progress bar */}
          {totalSubtasksCount > 0 && (
            <div className="w-full h-1 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-[#51CF66] transition-all duration-300 rounded-full"
              />
            </div>
          )}

          {/* Subtask list */}
          <div className="space-y-2">
            {(task.subtasks || []).map((sub) => (
              <div
                key={sub.id}
                onClick={() => handleToggleSubtask(sub.id)}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F9FAFB] dark:bg-white/5 border border-gray-100 dark:border-white/5 hover:border-gray-200 transition-all cursor-pointer group"
              >
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    sub.completed
                      ? 'bg-gray-900 border-gray-900 text-white'
                      : 'border-gray-300 group-hover:border-gray-500'
                  }`}
                >
                  {sub.completed && <Check size={10} strokeWidth={3} />}
                </div>
                <span
                  className={`text-xs flex-1 truncate transition-all ${
                    sub.completed ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'
                  }`}
                >
                  {sub.text}
                </span>
              </div>
            ))}
          </div>

          {/* KATA KUNCI: MODAL SUBTUGAS FORM - Form tambah langkah kecil (subtask) di dalam tugas */}
          <form onSubmit={handleAddSubtask} className="flex items-center gap-2 pt-1">
            {/* KATA KUNCI: INPUT SUBTUGAS - Ketik nama subtugas baru */}
            <input
              type="text"
              placeholder="+ Add a subtask..."
              value={newSubtaskText}
              onChange={(e) => setNewSubtaskText(e.target.value)}
              className="flex-1 bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-hidden focus:border-gray-900"
            />
            {newSubtaskText.trim() && (
              /* KATA KUNCI: BUTTON ADD SUBTUGAS - Simpan subtugas baru ke daftar */
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#1C1D22] text-white text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            )}
          </form>
        </div>

        {/* Bagian Catatan / Notes Tugas */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 tracking-tight flex items-center gap-1.5">
            <FileText size={13} className="text-gray-400" /> Notes & Project Brief
          </h3>
          {/* KATA KUNCI: INPUT CATATAN NOTES - Area ketik spesifikasi, deskripsi, atau catatan tugas */}
          <textarea
            rows={4}
            value={task.notes || ''}
            onChange={(e) => handleNotesChange(e.target.value)}
            placeholder="Add project specifications, requirements, feedback, or reference links here..."
            className="w-full bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3.5 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-hidden focus:border-gray-900 transition-all resize-none leading-relaxed"
          />
        </div>
      </div>
    </div>
  )
}
