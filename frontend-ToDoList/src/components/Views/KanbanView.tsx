/**
 * ============================================================================
 * TAMPILAN PAPAN KANBAN UTAMA (KANBAN BOARD VIEW)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Views/KanbanView.tsx
 * Fungsi Utama:
 * Menampilkan papan tugas 3 kolom ("To do", "In progress", "Done") lengkap dengan:
 * - Fitur Drag & Drop kartu antar kolom (langsung tersimpan ke MySQL)
 * - Tombol "+ Add new task" pada header setiap kolom
 * - Tombol titik tiga (...) pada kartu untuk pindah status, buka detail, atau hapus
 * - Progress bar monokrom dan lencana tanggal jatuh tempo
 *
 * Panduan Cepat Ubah (Jika Diminta Guru/Asesor):
 * - Ubah nama kolom Kanban ("To do", "In progress", "Done"): cari di fungsi `buildKanbanColumns`
 * - Ubah warna/tinggi kartu atau progress bar: cari fungsi `getProgressColorClass` & bagian `KATA KUNCI: KANBAN KARTU`
 * ============================================================================
 */
import React, { useState, useEffect } from 'react'
import {
  MoreHorizontal,
  AlignLeft,
  MessageSquare,
  Paperclip,
  Plus,
  Trash2,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'
import type { TaskGroupData, TodoItemData, AppTheme } from '../../types'
import { CLASSMATES } from '../../data/mockData'

interface KanbanViewProps {
  groups: TaskGroupData[]
  theme: AppTheme
  onToggleTodo?: (groupId: string, todoId: string) => void
  onSelectTask: (task: TodoItemData) => void
  onStartFocus: (task: TodoItemData) => void
  onMoveKanbanStatus?: (todoId: string, targetStatus: 'todo' | 'in_progress' | 'done') => void
  onOpenCreateModal?: (status?: 'todo' | 'in_progress' | 'done') => void
  onDeleteTodo?: (groupId: string, todoId: string) => void
  activeFilter?: string
  activeSort?: string
  activeProjectFilter?: string
  activeTaskFilter?: string
  isNewUser?: boolean
}

interface KanbanCardItem {
  id: string
  title: string
  subtitle: string
  description?: string
  priority?: TodoItemData['priority']
  progressCurrent: number
  progressTotal: number
  isUrgentDate?: boolean
  date: string
  dateType?: 'normal' | 'urgent' | 'gray' | 'orange'
  comments?: number
  attachments?: number
  hasAvatars?: boolean
}

interface KanbanColumnData {
  id: 'todo' | 'in_progress' | 'done'
  title: string
  count: number
  cards: KanbanCardItem[]
}

// Data Kegiatan PSAJ, PKL, UKK (November 2026 - Maret 2027) untuk Muhammad Jankau Dausat Al Amin
export const ISAT_KANBAN_COLUMNS: KanbanColumnData[] = [
  {
    id: 'todo',
    title: 'To do',
    count: 4,
    cards: [
      {
        id: 'todo-isat-1',
        title: 'Uji Coba Pra-UKK dan Verifikasi Soal Paket 2',
        subtitle: 'Persiapan Uji Kompetensi Keahlian',
        progressCurrent: 7,
        progressTotal: 10,
        date: '15 Jan 2027',
        isUrgentDate: false,
        comments: 4,
        attachments: 3,
        hasAvatars: true,
      },
      {
        id: 'todo-isat-2',
        title: 'Simulasi CBT Ujian PSAJ Teori Tahap 1',
        subtitle: 'Penilaian Sumatif Akhir Jenjang',
        progressCurrent: 4,
        progressTotal: 10,
        date: '22 Jan 2027',
        isUrgentDate: true,
        comments: 6,
        attachments: 2,
      },
      {
        id: 'todo-isat-3',
        title: 'Pelaksanaan UKK Mandiri bersama Asesor BNSP',
        subtitle: 'Uji Kompetensi Keahlian Utama',
        progressCurrent: 2,
        progressTotal: 10,
        date: '20 Feb 2027',
        isUrgentDate: true,
        comments: 8,
        attachments: 5,
        hasAvatars: true,
      },
      {
        id: 'todo-isat-4',
        title: 'Pelaksanaan PSAJ Utama & Pleno Kelulusan',
        subtitle: 'Penilaian Sumatif Akhir Jenjang',
        progressCurrent: 0,
        progressTotal: 10,
        date: '12 Mar 2027',
        isUrgentDate: false,
        comments: 3,
        attachments: 1,
      },
    ],
  },
  {
    id: 'in_progress',
    title: 'In progress',
    count: 4,
    cards: [
      {
        id: 'prog-isat-1',
        title: 'Penyusunan Draf Laporan PKL Industri Bab 1-3',
        subtitle: 'Praktik Kerja Lapangan (PKL)',
        progressCurrent: 5,
        progressTotal: 10,
        date: '25 Nov 2026',
        isUrgentDate: true,
        hasAvatars: true,
        comments: 7,
        attachments: 8,
      },
      {
        id: 'prog-isat-2',
        title: 'Implementasi Modul Proyek Industri Mitra PKL',
        subtitle: 'Praktik Kerja Lapangan (PKL)',
        progressCurrent: 6,
        progressTotal: 10,
        date: '10 Des 2026',
        isUrgentDate: false,
        comments: 12,
        attachments: 14,
      },
      {
        id: 'prog-isat-3',
        title: 'Pengumpulan Portofolio & Tugas PSAJ Mandiri',
        subtitle: 'Penilaian Sumatif Akhir Jenjang',
        progressCurrent: 4,
        progressTotal: 10,
        date: '18 Des 2026',
        isUrgentDate: true,
        hasAvatars: true,
        comments: 5,
        attachments: 4,
      },
      {
        id: 'prog-isat-4',
        title: 'Bimbingan Laporan Akhir bersama Pembimbing PKL',
        subtitle: 'Praktik Kerja Lapangan (PKL)',
        progressCurrent: 3,
        progressTotal: 10,
        date: '08 Jan 2027',
        isUrgentDate: false,
        comments: 2,
        attachments: 2,
      },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    count: 3,
    cards: [
      {
        id: 'done-isat-1',
        title: 'Penyerahan Surat Pengantar & Masuk Industri PKL',
        subtitle: 'Praktik Kerja Lapangan (PKL)',
        progressCurrent: 10,
        progressTotal: 10,
        date: '03 Nov 2026',
        isUrgentDate: false,
        comments: 2,
        attachments: 4,
        hasAvatars: true,
      },
      {
        id: 'done-isat-2',
        title: 'Pendaftaran & Verifikasi Biodata Peserta PSAJ',
        subtitle: 'Penilaian Sumatif Akhir Jenjang',
        progressCurrent: 10,
        progressTotal: 10,
        date: '07 Nov 2026',
        isUrgentDate: false,
        comments: 1,
        attachments: 2,
      },
      {
        id: 'done-isat-3',
        title: 'Pemilihan Paket Soal & Pembekalan Teknis UKK',
        subtitle: 'Uji Kompetensi Keahlian (UKK)',
        progressCurrent: 10,
        progressTotal: 10,
        date: '10 Nov 2026',
        isUrgentDate: false,
        comments: 4,
        attachments: 3,
        hasAvatars: true,
      },
    ],
  },
]

// To-Do list kosong untuk pengguna baru yang pertama kali mendaftar
export const EMPTY_KANBAN_COLUMNS: KanbanColumnData[] = [
  { id: 'todo', title: 'To do', count: 0, cards: [] },
  { id: 'in_progress', title: 'In progress', count: 0, cards: [] },
  { id: 'done', title: 'Done', count: 0, cards: [] },
]

// Helper to construct columns from TaskGroupData
export const buildKanbanColumns = (
  groups: TaskGroupData[],
  isNewUser: boolean
): KanbanColumnData[] => {
  if (isNewUser && groups.length === 0) {
    return [
      { id: 'todo', title: 'To do', count: 0, cards: [] },
      { id: 'in_progress', title: 'In progress', count: 0, cards: [] },
      { id: 'done', title: 'Done', count: 0, cards: [] },
    ]
  }

  const cols: KanbanColumnData[] = [
    { id: 'todo', title: 'To do', count: 0, cards: [] },
    { id: 'in_progress', title: 'In progress', count: 0, cards: [] },
    { id: 'done', title: 'Done', count: 0, cards: [] },
  ]

  groups.forEach((group) => {
    group.items.forEach((item) => {
      let targetCol: 'todo' | 'in_progress' | 'done' = 'todo'
      if (item.kanbanStatus === 'in_progress') {
        targetCol = 'in_progress'
      } else if (item.kanbanStatus === 'done' || item.completed) {
        targetCol = 'done'
      }

      const card: KanbanCardItem = {
        id: item.id,
        title: item.text,
        subtitle: item.tag || group.title || 'Aktivitas',
        description: item.notes || '',
        priority: item.priority,
        progressCurrent:
          item.progressCurrent ??
          (targetCol === 'done'
            ? 10
            : targetCol === 'in_progress'
            ? 5
            : 0),
        progressTotal: item.progressTotal ?? 10,
        isUrgentDate:
          item.isUrgentDate ??
          (item.priority === 'urgent' || item.priority === 'high'),
        date: item.dueDate || '24 Nov 2026',
        dateType: item.priority === 'urgent' ? 'urgent' : 'normal',
        comments: item.comments ?? (item.notes ? 1 : 0),
        attachments: item.attachments ?? (item.subtasks?.length || 0),
        hasAvatars: item.hasAvatars ?? false,
      }

      const c = cols.find((col) => col.id === targetCol)
      if (c) {
        c.cards.push(card)
      }
    })
  })

  cols.forEach((col) => {
    col.count = col.cards.length
  })

  return cols
}


export const KanbanView: React.FC<KanbanViewProps> = ({
  groups,
  theme,
  onSelectTask,
  onOpenCreateModal,
  onMoveKanbanStatus,
  onDeleteTodo,
  activeFilter = 'all',
  activeSort = 'default',
  activeProjectFilter = 'all',
  activeTaskFilter = 'all',
  isNewUser = false,
}) => {
  const isDark = theme === 'dark'

  // Kanban interactive state: Initialized and dynamically synced with taskGroups
  const [columns, setColumns] = useState<KanbanColumnData[]>(() =>
    buildKanbanColumns(groups, isNewUser)
  )

  useEffect(() => {
    setColumns(buildKanbanColumns(groups, isNewUser))
  }, [groups, isNewUser])
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null)
  const [dragOverColId, setDragOverColId] = useState<'todo' | 'in_progress' | 'done' | null>(null)
  const [activeCardMenuId, setActiveCardMenuId] = useState<string | null>(null)

  // Helper for monochrome progress bar color hierarchy
  const getProgressColorClass = (current: number, total: number) => {
    const ratio = current / total
    if (ratio >= 0.95) {
      return 'bg-zinc-900 dark:bg-zinc-100' // 10/10 solid black / white in dark mode
    }
    if (ratio >= 0.35) {
      return 'bg-zinc-600 dark:bg-zinc-400' // Medium (4/10–7/10) dark grey
    }
    return 'bg-zinc-400 dark:bg-zinc-600' // Low (2/14–3/10) medium grey
  }

  // --- Dynamic Filtering and Sorting ---
  const getProcessedCards = (colCards: KanbanCardItem[]) => {
    let result = [...colCards]

    // 1. Sidebar Project Filter
    if (activeProjectFilter && activeProjectFilter !== 'all') {
      const targetGroup = groups.find((g) => g.id === activeProjectFilter)
      const targetName = (targetGroup ? targetGroup.title : activeProjectFilter).toLowerCase()

      result = result.filter((c) => {
        const sub = c.subtitle.toLowerCase()
        if (targetGroup) {
          return sub.includes(targetName) || targetName.includes(sub)
        }
        if (activeProjectFilter === 'design_system') {
          return sub.includes('design') || sub.includes('oreo')
        }
        if (activeProjectFilter === 'user_flow') {
          return (
            sub.includes('flow') ||
            sub.includes('screen') ||
            sub.includes('wireframe') ||
            sub.includes('mockup')
          )
        }
        if (activeProjectFilter === 'ux_research') {
          return (
            sub.includes('market') ||
            sub.includes('kickstarter') ||
            sub.includes('twitter') ||
            sub.includes('research')
          )
        }
        return sub.includes(targetName)
      })
    }

    // 2. Header Filter
    if (activeFilter && activeFilter !== 'all') {
      if (activeFilter === 'urgent') {
        result = result.filter((c) => c.isUrgentDate)
      } else if (activeFilter === 'dribbble') {
        result = result.filter((c) => c.subtitle.toLowerCase().includes('dribbble'))
      } else if (activeFilter === 'oreo') {
        result = result.filter((c) => c.subtitle.toLowerCase().includes('oreo'))
      } else if (activeFilter === 'pinterest') {
        result = result.filter((c) => c.subtitle.toLowerCase().includes('pinterest'))
      } else if (activeFilter === 'Hobi') {
        result = result.filter((c) => c.subtitle.toLowerCase().includes('Hobi'))
      }
    }

    // 3. Header Sort
    if (activeSort === 'due_date') {
      result.sort((a, b) => a.date.localeCompare(b.date))
    } else if (activeSort === 'progress_desc') {
      result.sort(
        (a, b) =>
          b.progressCurrent / b.progressTotal - a.progressCurrent / a.progressTotal
      )
    } else if (activeSort === 'progress_asc') {
      result.sort(
        (a, b) =>
          a.progressCurrent / a.progressTotal - b.progressCurrent / b.progressTotal
      )
    } else if (activeSort === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title))
    }

    return result
  }

  // --- Drag and Drop Handlers ---
  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    e.dataTransfer.setData('text/plain', cardId)
    e.dataTransfer.effectAllowed = 'move'
    setDraggingCardId(cardId)
    setActiveCardMenuId(null)
  }

  const handleDragEnd = () => {
    setDraggingCardId(null)
    setDragOverColId(null)
  }

  const handleDragOverColumn = (e: React.DragEvent, colId: 'todo' | 'in_progress' | 'done') => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverColId !== colId) {
      setDragOverColId(colId)
    }
  }

  const handleMoveCardToColumn = (cardId: string, targetColId: 'todo' | 'in_progress' | 'done') => {
    let foundCard: KanbanCardItem | null = null
    let sourceColId: 'todo' | 'in_progress' | 'done' | null = null

    for (const col of columns) {
      const match = col.cards.find((c) => c.id === cardId)
      if (match) {
        foundCard = match
        sourceColId = col.id
        break
      }
    }

    if (!foundCard || !sourceColId || sourceColId === targetColId) return

    const movedCard: KanbanCardItem = {
      ...foundCard,
      progressCurrent: targetColId === 'done' ? foundCard.progressTotal : foundCard.progressCurrent,
    }

    setColumns((prev) =>
      prev.map((col) => {
        if (col.id === sourceColId) {
          const updatedList = col.cards.filter((c) => c.id !== cardId)
          return {
            ...col,
            cards: updatedList,
            count: updatedList.length,
          }
        }
        if (col.id === targetColId) {
          const updatedList = [...col.cards, movedCard]
          return {
            ...col,
            cards: updatedList,
            count: updatedList.length,
          }
        }
        return col
      })
    )

    onMoveKanbanStatus?.(cardId, targetColId)
    setActiveCardMenuId(null)
  }

  const handleDeleteCard = (cardId: string) => {
    setColumns((prev) =>
      prev.map((col) => {
        const updated = col.cards.filter((c) => c.id !== cardId)
        return {
          ...col,
          cards: updated,
          count: updated.length,
        }
      })
    )
    const grp = groups.find((g) => g.items.some((i) => i.id === cardId))
    if (grp && onDeleteTodo) {
      onDeleteTodo(grp.id, cardId)
    }
    setActiveCardMenuId(null)
  }

  const handleDropOnColumn = (e: React.DragEvent, targetColId: 'todo' | 'in_progress' | 'done') => {
    e.preventDefault()
    const cardId = e.dataTransfer.getData('text/plain') || draggingCardId
    if (!cardId) {
      setDraggingCardId(null)
      setDragOverColId(null)
      return
    }

    handleMoveCardToColumn(cardId, targetColId)

    // Briefly highlight moved card
    setSelectedCardId(cardId)
    setTimeout(() => {
      setSelectedCardId(null)
    }, 800)

    setDraggingCardId(null)
    setDragOverColId(null)
  }

  // Filter visible columns based on sidebar task filter
  const visibleColumns = columns.filter((col) => {
    if (activeTaskFilter && activeTaskFilter !== 'all') {
      return col.id === activeTaskFilter
    }
    return true
  })

  return (
    <div
      onClick={() => setActiveCardMenuId(null)}
      className={`flex-1 overflow-y-auto overflow-x-hidden select-none transition-colors animate-in fade-in duration-200 ${
        isDark ? 'bg-[#151518] text-zinc-200' : 'bg-white text-gray-900'
      }`}
    >
      {/* Kanban Board Columns */}
      <div className={`grid gap-4 sm:gap-5 lg:gap-6 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6 pb-8 items-start ${
        visibleColumns.length === 1 ? 'grid-cols-1 max-w-xl mx-auto' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      }`}>
        {visibleColumns.map((col) => {
          const isColumnHovered = dragOverColId === col.id && draggingCardId !== null
          const displayedCards = getProcessedCards(col.cards)

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOverColumn(e, col.id)}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setDragOverColId(null)
                }
              }}
              onDrop={(e) => handleDropOnColumn(e, col.id)}
              className={`border-2 border-dashed rounded-2xl p-4 space-y-4 transition-all duration-200 ${
                isColumnHovered
                  ? isDark
                    ? 'border-white/30 bg-white/[0.04] ring-2 ring-white/10'
                    : 'border-zinc-400 bg-zinc-100/60 ring-2 ring-zinc-300'
                  : isDark
                  ? 'border-white/10 bg-white/[0.01]'
                  : 'border-gray-100 bg-[#FAFAFA]/50'
              }`}
            >
              {/* KATA KUNCI: KANBAN HEADER KOLOM - Judul kolom (To do / In progress / Done) & jumlah kartu */}
              <div className="flex items-center justify-between px-1">
                <h3 className={`text-[14px] font-bold tracking-tight ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                  {col.title} ({displayedCards.length})
                </h3>

                {/* KATA KUNCI: BUTTON ADD NEW TASK KOLOM - Tombol + Add new task di header setiap kolom Kanban */}
                <button
                  type="button"
                  onClick={() => onOpenCreateModal?.(col.id)}
                  className={`text-[12px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <Plus size={13} strokeWidth={2.4} />
                  <span>Add new task</span>
                </button>
              </div>

              {/* Daftar Kartu Tugas di dalam Kolom */}
              <div className="space-y-4 min-h-[160px]">
                {displayedCards.length === 0 ? (
                  <div className={`py-10 px-4 text-center rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                    isDark ? 'border-zinc-800/80 bg-zinc-900/30 text-zinc-500' : 'border-zinc-200/90 bg-zinc-50/50 text-zinc-400'
                  }`}>
                    <p className="text-xs font-medium">
                      {isNewUser ? 'Belum ada tugas di kolom ini.' : 'Tidak ada tugas yang cocok dengan filter.'}
                    </p>
                    {onOpenCreateModal && (
                      /* KATA KUNCI: BUTTON TAMBAH TUGAS KOSONG - Tombol muncul saat kolom Kanban masih kosong */
                      <button
                        type="button"
                        onClick={() => onOpenCreateModal(col.id)}
                        className="mt-2 text-xs font-semibold text-zinc-900 dark:text-white underline cursor-pointer hover:opacity-80"
                      >
                        + Tambah tugas baru
                      </button>
                    )}
                  </div>
                ) : (
                  displayedCards.map((card) => {
                    const percent = Math.min(
                      100,
                      Math.round((card.progressCurrent / card.progressTotal) * 100)
                    )

                    const isDragging = draggingCardId === card.id
                    const isSelected = selectedCardId === card.id
                    const isCardMenuOpen = activeCardMenuId === card.id

                    // Warna badge tanggal: monokrom kontras tinggi untuk tema gelap & terang
                    const dateBadgeClass = card.isUrgentDate
                      ? isDark
                        ? 'bg-zinc-800 text-zinc-100 border border-zinc-700 font-semibold'
                        : 'bg-zinc-900 text-white font-semibold'
                      : isDark
                      ? 'bg-zinc-900/90 text-zinc-400 border border-zinc-800 font-medium'
                      : 'bg-zinc-100 text-zinc-700 font-medium'

                    return (
                      /* KATA KUNCI: KANBAN KARTU - Kartu tugas yang bisa digeser (drag & drop) dan diklik untuk buka Detail Drawer */
                      <div
                        key={card.id}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, card.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => {
                          setSelectedCardId((prev) => (prev === card.id ? null : card.id))
                          onSelectTask({
                            id: card.id,
                            text: card.title,
                            completed: col.id === 'done',
                            dueDate: card.date,
                            tag: card.subtitle,
                            notes: card.description,
                            kanbanStatus: col.id,
                            progressCurrent: card.progressCurrent,
                            progressTotal: card.progressTotal,
                            priority: card.priority,
                          })
                        }}
                        className={`rounded-xl p-4 transition-all duration-200 ease-out border transform will-change-transform group relative ${
                          isDragging
                            ? 'opacity-40 scale-95 border-dashed border-zinc-400 dark:border-zinc-600 cursor-grabbing shadow-none'
                            : isSelected
                            ? isDark
                              ? 'scale-[1.025] -translate-y-1 shadow-[0_16px_36px_-6px_rgba(0,0,0,0.8)] border-white/30 bg-[#1C1C20] ring-2 ring-white/10 z-20 cursor-grab'
                              : 'scale-[1.025] -translate-y-1 shadow-[0_16px_36px_-6px_rgba(0,0,0,0.12)] border-zinc-300 bg-white ring-2 ring-zinc-900/5 z-20 cursor-grab'
                            : isDark
                            ? 'scale-100 hover:scale-[1.015] hover:-translate-y-1 hover:shadow-lg hover:border-white/20 active:scale-[0.99] active:translate-y-0 bg-[#18181B] border-white/10 text-white z-0 cursor-grab'
                            : 'scale-100 hover:scale-[1.015] hover:-translate-y-1 hover:shadow-lg hover:border-zinc-200 active:scale-[0.99] active:translate-y-0 bg-white border-zinc-100 text-zinc-900 z-0 cursor-grab'
                        }`}
                      >
                        {/* Header Kartu: Judul, Subjudul Kategori, dan Tombol Opsi Titik Tiga (...) */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className={`font-semibold text-[14px] leading-snug truncate ${
                              isDark ? 'text-zinc-100 group-hover:text-white' : 'text-zinc-900'
                            }`}>
                              {card.title}
                            </h4>
                            <p className={`text-[12px] font-normal mt-0.5 truncate ${
                              isDark ? 'text-zinc-400' : 'text-zinc-500'
                            }`}>
                              {card.subtitle}
                            </p>
                            {card.description && (
                              <p className={`text-[11px] mt-1.5 line-clamp-2 leading-relaxed ${
                                isDark ? 'text-zinc-400/90' : 'text-zinc-500'
                              }`}>
                                {card.description}
                              </p>
                            )}
                          </div>

                          <div className="relative shrink-0">
                            {/* KATA KUNCI: BUTTON MENU KARTU - Ikon titik tiga (...) pada pojok kanan atas kartu Kanban */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setActiveCardMenuId(isCardMenuOpen ? null : card.id)
                              }}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                isDark
                                  ? 'border-white/10 text-zinc-400 hover:text-white hover:bg-white/5'
                                  : 'border-zinc-200 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50'
                              }`}
                            >
                              <MoreHorizontal size={13} />
                            </button>

                            {/* Menu Popover Kartu (Detail, Pindah Status, Hapus) */}
                            {isCardMenuOpen && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className={`absolute right-0 top-7 w-44 rounded-xl p-1 shadow-2xl border z-30 animate-in fade-in zoom-in-95 duration-100 ${
                                  isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-xl'
                                }`}
                              >
                                {/* KATA KUNCI: BUTTON DETAIL KARTU - Buka panel samping TaskDetailDrawer untuk edit judul & progress */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectTask({
                                      id: card.id,
                                      text: card.title,
                                      completed: col.id === 'done',
                                      dueDate: card.date,
                                      tag: card.subtitle,
                                      notes: card.description,
                                      kanbanStatus: col.id,
                                      progressCurrent: card.progressCurrent,
                                      progressTotal: card.progressTotal,
                                      priority: card.priority,
                                    })
                                    setActiveCardMenuId(null)
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                                >
                                  <ExternalLink size={12} />
                                  <span>Detail & Inspector</span>
                                </button>

                                {col.id !== 'todo' && (
                                  /* KATA KUNCI: BUTTON PINDAH KOLOM TODO - Pindahkan kartu ke kolom To Do & simpan ke MySQL */
                                  <button
                                    type="button"
                                    onClick={() => handleMoveCardToColumn(card.id, 'todo')}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <ArrowRight size={12} />
                                    <span>Pindah ke To Do</span>
                                  </button>
                                )}

                                {col.id !== 'in_progress' && (
                                  /* KATA KUNCI: BUTTON PINDAH KOLOM INPROGRESS - Pindahkan kartu ke kolom In Progress & simpan ke MySQL */
                                  <button
                                    type="button"
                                    onClick={() => handleMoveCardToColumn(card.id, 'in_progress')}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <ArrowRight size={12} />
                                    <span>Pindah ke In Progress</span>
                                  </button>
                                )}

                                {col.id !== 'done' && (
                                  /* KATA KUNCI: BUTTON PINDAH KOLOM DONE - Tandai selesai (Done 10/10) & simpan ke MySQL */
                                  <button
                                    type="button"
                                    onClick={() => handleMoveCardToColumn(card.id, 'done')}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <ArrowRight size={12} />
                                    <span>Tandai Selesai (Done)</span>
                                  </button>
                                )}

                                {/* KATA KUNCI: BUTTON HAPUS TUGAS KANBAN - Hapus permanen kartu tugas dari UI & database MySQL */}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCard(card.id)}
                                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Trash2 size={12} />
                                  <span>Hapus Tugas</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* KATA KUNCI: KANBAN PROGRESS BAR - Menampilkan skor 0/10 dan garis progress warna kartu */}
                        <div className="mt-3.5">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className={`flex items-center gap-1.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                              <AlignLeft size={12} className={isDark ? 'text-zinc-400' : 'text-zinc-400'} />
                              <span>Progress</span>
                            </span>
                            <span className={`text-[11px] font-semibold tabular-nums ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                              {card.progressCurrent}/{card.progressTotal}
                            </span>
                          </div>

                          <div className={`h-1 rounded-full mt-2 overflow-hidden ${
                            isDark ? 'bg-zinc-800' : 'bg-zinc-100'
                          }`}>
                            <div
                              style={{
                                width: `${percent}%`,
                              }}
                              className={`h-full rounded-full transition-all duration-300 ${getProgressColorClass(
                                card.progressCurrent,
                                card.progressTotal
                              )}`}
                            />
                          </div>
                        </div>

                        {/* Footer: Date pill + comments/attachments or avatars */}
                        <div className="flex items-center justify-between mt-4 pt-1">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${dateBadgeClass}`}
                          >
                            {card.date}
                          </span>

                          <div className="flex items-center gap-3">
                            {card.hasAvatars ? (
                              <div className="flex items-center -space-x-2">
                                <img
                                  src={CLASSMATES[0].avatarUrl}
                                  alt="User 1"
                                  className="w-5 h-5 rounded-full ring-2 ring-white dark:ring-[#18181B] object-cover"
                                />
                                <img
                                  src={CLASSMATES[1].avatarUrl}
                                  alt="User 2"
                                  className="w-5 h-5 rounded-full ring-2 ring-white dark:ring-[#18181B] object-cover"
                                />
                                <div className="w-5 h-5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-[10px] font-bold tabular-nums flex items-center justify-center ring-2 ring-white dark:ring-[#18181B]">
                                  +2
                                </div>
                              </div>
                            ) : (
                              <div className={`flex items-center gap-2.5 text-[11px] font-medium tabular-nums ${
                                isDark ? 'text-zinc-400' : 'text-zinc-500'
                              }`}>
                                {card.comments !== undefined && (
                                  <div className="flex items-center gap-1">
                                    <MessageSquare size={12} />
                                    <span>{card.comments}</span>
                                  </div>
                                )}
                                {card.attachments !== undefined && (
                                  <div className="flex items-center gap-1">
                                    <Paperclip size={12} />
                                    <span>{card.attachments}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}

                {/* Interactive Drop Indicator Slot when hovering with dragged card */}
                {isColumnHovered && (
                  <div className="border-2 border-dashed border-zinc-400 dark:border-white/20 rounded-xl h-24 flex items-center justify-center text-xs font-semibold text-zinc-500 dark:text-zinc-400 animate-in fade-in duration-150">
                    Lepaskan tugas di sini ({col.title})
                  </div>
                )}

                {/* KATA KUNCI: KANBAN DROPZONE - Kotak putus-putus Drag your task here di bawah kolom Done */}
                {col.id === 'done' && (
                  <div
                    onDragOver={(e) => handleDragOverColumn(e, 'done')}
                    onDrop={(e) => handleDropOnColumn(e, 'done')}
                    onClick={() => onOpenCreateModal?.('done')}
                    className={`border-2 border-dashed rounded-xl h-[130px] flex items-center justify-center text-xs font-medium transition-all cursor-pointer ${
                      isColumnHovered
                        ? isDark
                          ? 'border-white bg-white/10 text-white font-semibold scale-[1.01]'
                          : 'border-zinc-900 bg-zinc-100 text-zinc-900 font-semibold scale-[1.01]'
                        : isDark
                        ? 'border-white/10 hover:border-white/20 text-zinc-400 hover:text-zinc-200'
                        : 'border-zinc-200 hover:border-zinc-300 text-zinc-400 hover:text-zinc-600'
                    }`}
                  >
                    Drag your task here...
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
