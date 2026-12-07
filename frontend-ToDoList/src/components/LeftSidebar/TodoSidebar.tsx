/**
 * ============================================================================
 * SIDEBAR PROYEK & NAVIGASI KIRI (PROJECTS TREE SIDEBAR)
 * ============================================================================
 * File: frontend-ToDoList/src/components/LeftSidebar/TodoSidebar.tsx
 * Fungsi Utama:
 * Sidebar kedua di samping kanan MiniNavRail (muncul saat di halaman Board View).
 * Menampilkan:
 * 1. Header "Projects" + Tombol "+" (Tambah Tugas Baru)
 * 2. Daftar Accordion: Team, Projects (filter proyek), Tasks (filter status),
 *    Reminders (checklist pengingat), dan Messengers (modal chat tim).
 * 3. Tombol Switch Tema Light / Dark Mode di paling bawah sidebar.
 *
 * Panduan Cepat Ubah:
 * - Ubah lebar sidebar: cari `w-[250px]` di tag `<aside>`.
 * - Ubah tulisan "Projects" atau nama user di bawahnya: lihat bagian Header Sidebar.
 * ============================================================================
 */
import React, { useState, useEffect } from 'react'
import {
  Plus,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  Check,
  Send,
  X,
  MessageSquare,
} from 'lucide-react'
import type { TaskGroupData, TodoItemData, AppTheme, TaskPriority } from '../../types'
import { CLASSMATES, CURRENT_USER } from '../../data/mockData'

interface TodoSidebarProps {
  groups: TaskGroupData[]
  onToggleGroup: (groupId: string) => void
  onToggleTodo: (groupId: string, todoId: string) => void
  onAddTodo: (
    groupId: string,
    text: string,
    metadata?: {
      tag?: string
      priority?: TaskPriority
      estimateMinutes?: number
      dueDate?: string
    }
  ) => void
  onDeleteTodo?: (groupId: string, todoId: string) => void
  onOpenCreateTodoModal?: () => void
  onQuickScheduleTask?: (task: TodoItemData) => void
  onSelectTask?: (task: TodoItemData) => void
  onStartFocus?: (task: TodoItemData) => void
  theme?: AppTheme
  onToggleTheme?: (theme: AppTheme) => void
  currentWeekIndex?: number
  selectedDayNumber?: string
  onSelectDate?: (dayNum: string) => void
  isVisible?: boolean
  isMobileOpen?: boolean
  onCloseMobile?: () => void
  activeProject?: string
  onSelectProject?: (project: string) => void
  activeTaskFilter?: string
  onSelectTaskFilter?: (taskFilter: string) => void
  isNewUser?: boolean
  userName?: string
}

interface ReminderItem {
  id: string
  text: string
  completed: boolean
}

interface ChatMessage {
  id: string
  sender: string
  avatar: string
  text: string
  time: string
  isSelf?: boolean
}

const INITIAL_REMINDERS: ReminderItem[] = [
  { id: 'r1', text: 'Review design system tokens', completed: false },
  { id: 'r2', text: 'Sync backlog with Oreo client', completed: true },
  { id: 'r3', text: 'Export presentation slides', completed: false },
]

const TEAM_MEMBERS = [
  { id: 'tm-1', name: 'Vincent Kurnia', role: 'Lead Designer', avatar: CURRENT_USER.avatarUrl, online: true },
  { id: 'tm-2', name: 'Pristia Candra', role: 'UI Designer', avatar: CLASSMATES[0].avatarUrl, online: true },
  { id: 'tm-3', name: 'Sarah Amanda', role: 'UX Researcher', avatar: CLASSMATES[1].avatarUrl, online: false },
  { id: 'tm-4', name: 'Alex Turner', role: 'Front-end Dev', avatar: CLASSMATES[2].avatarUrl, online: true },
]

export const TodoSidebar: React.FC<TodoSidebarProps> = ({
  groups = [],
  onOpenCreateTodoModal,
  theme = 'light',
  onToggleTheme,
  isVisible = true,
  isMobileOpen = false,
  onCloseMobile,
  activeProject = 'all',
  onSelectProject,
  activeTaskFilter = 'all',
  onSelectTaskFilter,
  isNewUser = false,
  userName = '',
}) => {
  const isDark = theme === 'dark'
  const [isProjectsExpanded, setIsProjectsExpanded] = useState(true)
  const [isTasksExpanded, setIsTasksExpanded] = useState(true)
  const [isTeamExpanded, setIsTeamExpanded] = useState(true)
  const [isRemindersExpanded, setIsRemindersExpanded] = useState(false)
  const [isMessengersExpanded, setIsMessengersExpanded] = useState(false)

  // Interactive Reminders state: blank slate for newly registered users
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    isNewUser ? [] : INITIAL_REMINDERS
  )

  useEffect(() => {
    if (isNewUser) {
      setReminders([])
    } else {
      setReminders(INITIAL_REMINDERS)
    }
  }, [isNewUser])

  // Team: empty for new users
  const displayTeam = isNewUser ? [] : TEAM_MEMBERS

  // Calculate dynamic task metrics from groups
  const allTasksList = groups.flatMap((g) => g.items)
  const totalTasksCount = allTasksList.length
  const todoCount = allTasksList.filter(
    (t) => t.kanbanStatus === 'todo' || (!t.kanbanStatus && !t.completed)
  ).length
  const inProgressCount = allTasksList.filter((t) => t.kanbanStatus === 'in_progress').length
  const doneCount = allTasksList.filter((t) => t.kanbanStatus === 'done' || t.completed).length
  const projectsCount = groups.length
  const [newReminderText, setNewReminderText] = useState('')
  const [isAddingReminder, setIsAddingReminder] = useState(false)

  // Interactive Messenger state
  const [activeChannel, setActiveChannel] = useState<string | null>(null)
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    'design-system': [
      { id: 'm1', sender: 'Pristia', avatar: CLASSMATES[0].avatarUrl, text: 'Hi Vincent, kartu kanban monokrom sudah diupdate!', time: '10:14 AM' },
      { id: 'm2', sender: 'Vincent', avatar: CURRENT_USER.avatarUrl, text: 'Keren, drag & drop nya juga sudah smooth!', time: '10:15 AM', isSelf: true },
    ],
    'general': [
      { id: 'm3', sender: 'Sarah', avatar: CLASSMATES[1].avatarUrl, text: 'Sprint review dijadwalkan besok jam 2 siang ya tim.', time: '09:30 AM' },
    ],
  })
  const [messageInput, setMessageInput] = useState('')

  const handleToggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    )
  }

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newReminderText.trim()) return
    setReminders((prev) => [
      ...prev,
      { id: `r-${Date.now()}`, text: newReminderText.trim(), completed: false },
    ])
    setNewReminderText('')
    setIsAddingReminder(false)
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageInput.trim() || !activeChannel) return
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'Vincent',
      avatar: CURRENT_USER.avatarUrl,
      text: messageInput.trim(),
      time: 'Just now',
      isSelf: true,
    }
    setChatMessages((prev) => ({
      ...prev,
      [activeChannel]: [...(prev[activeChannel] || []), newMsg],
    }))
    setMessageInput('')
  }

  return (
    <>
      {/* Backdrop mobile/tablet drawer */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden animate-in fade-in duration-150"
          aria-hidden="true"
        />
      )}

      <aside
        className={`h-full select-none transition-all duration-300 ease-in-out shrink-0 flex-col justify-between overflow-hidden ${
          isMobileOpen
            ? 'fixed inset-y-0 left-0 md:left-[68px] z-50 w-[275px] max-w-[85vw] p-6 opacity-100 border-r shadow-2xl flex'
            : 'hidden lg:flex relative'
        } ${
          isVisible
            ? 'lg:w-[250px] lg:p-6 lg:opacity-100 lg:border-r lg:shadow-none'
            : 'lg:w-0 lg:p-0 lg:opacity-0 lg:border-r-0 lg:pointer-events-none'
        } ${
          isDark
            ? 'bg-[#151518] text-zinc-200 border-white/5'
            : 'bg-white text-gray-900 border-gray-100'
        }`}
        aria-label="Secondary Sidebar"
      >
        <div className="w-full lg:w-[202px] flex flex-col justify-between h-full">
          {/* Top Section: Header & Tree Navigation */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
            {/* Header Sidebar: Judul "Projects", Nama User Login, dan Tombol (+) Tambah Tugas */}
            <div className="flex items-center justify-between pb-5 gap-2">
              <div className="min-w-0">
                <h2 className={`text-2xl font-bold tracking-tight leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Projects
                </h2>
                {userName && (
                  <p className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate max-w-[150px] font-medium leading-tight mt-0.5">
                    {userName}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {/* KATA KUNCI: BUTTON SIDEBAR TAMBAH TUGAS - Tombol + di sidebar kiri untuk buka modal Create New Task */}
                <button
                  type="button"
                  title="Tambah Tugas / Proyek Baru"
                  onClick={() => {
                    onCloseMobile?.()
                    onOpenCreateTodoModal?.()
                  }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    isDark
                      ? 'bg-zinc-800 text-white hover:bg-zinc-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                  }`}
                >
                  <Plus size={14} strokeWidth={2.4} />
                </button>
                {onCloseMobile && (
                  <button
                    type="button"
                    aria-label="Tutup panel proyek"
                    onClick={onCloseMobile}
                    className={`lg:hidden w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isDark
                        ? 'bg-zinc-800 text-zinc-300 hover:text-white'
                        : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

          {/* Menu Pohon (Tree Navigation) berbentuk Accordion Buka-Tutup */}
          <div className="space-y-4">
            {/* 1. Accordion TEAM */}
            <div>
              {/* KATA KUNCI: BUTTON ACCORDION TEAM - Buka/tutup daftar anggota tim di sidebar */}
              <button
                type="button"
                onClick={() => setIsTeamExpanded((prev) => !prev)}
                className={`w-full flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                  isDark ? 'text-zinc-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>Team ({displayTeam.length})</span>
                {isTeamExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>

              {isTeamExpanded && (
                <div className={`border-l ml-2 pl-3 py-2 space-y-2 mt-1 animate-in fade-in duration-150 ${
                  isDark ? 'border-zinc-800' : 'border-gray-200'
                }`}>
                  {displayTeam.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic py-0.5">
                      Belum ada rekan tim
                    </p>
                  ) : (
                    displayTeam.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-2 group cursor-pointer"
                      >
                        <div className="relative">
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-5 h-5 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
                          />
                          {member.online && (
                            <span className="absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-zinc-900" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-xs truncate ${
                            isDark ? 'text-zinc-300 group-hover:text-white' : 'text-zinc-700 group-hover:text-zinc-950 font-medium'
                          }`}>
                            {member.name}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* 2. Accordion PROJECTS (Filter Papan Kanban berdasarkan Proyek) */}
            <div>
              {/* KATA KUNCI: BUTTON ACCORDION PROJECTS - Buka/tutup daftar proyek aktif di sidebar */}
              <button
                type="button"
                onClick={() => setIsProjectsExpanded((prev) => !prev)}
                className={`w-full flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}
              >
                <span>Projects</span>
                {isProjectsExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>

              {isProjectsExpanded && (
                <div className={`border-l ml-2 pl-3 py-2 space-y-1.5 mt-1 animate-in fade-in duration-150 ${
                  isDark ? 'border-zinc-800' : 'border-gray-200'
                }`}>
                  <div>
                    {/* KATA KUNCI: BUTTON FILTER PROYEK ALL - Tampilkan semua proyek di Papan Kanban */}
                    <button
                      type="button"
                      onClick={() => onSelectProject?.('all')}
                      className={`text-xs block text-left transition-all cursor-pointer ${
                        activeProject === 'all'
                          ? isDark
                            ? 'bg-zinc-800 text-white font-semibold px-3 py-1.5 rounded-full'
                            : 'bg-gray-100 text-gray-900 font-semibold px-3 py-1.5 rounded-full'
                          : isDark
                          ? 'text-zinc-400 hover:text-white px-1'
                          : 'text-gray-500 hover:text-gray-900 px-1'
                      }`}
                    >
                      All projects ({projectsCount})
                    </button>
                  </div>

                  {groups.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic py-1 px-1">
                      Belum ada proyek aktif.
                    </p>
                  ) : (
                    groups.map((g) => (
                      <div key={g.id}>
                        {/* KATA KUNCI: BUTTON FILTER PROYEK ITEM - Klik nama proyek untuk menyaring kartu Kanban */}
                        <button
                          type="button"
                          onClick={() => onSelectProject?.(g.id)}
                          className={`text-xs block text-left transition-all cursor-pointer truncate max-w-full ${
                            activeProject === g.id
                              ? isDark
                                ? 'bg-zinc-800 text-white font-semibold px-3 py-1.5 rounded-full'
                                : 'bg-gray-100 text-gray-900 font-semibold px-3 py-1.5 rounded-full'
                              : isDark
                              ? 'text-zinc-400 hover:text-white px-1'
                              : 'text-gray-500 hover:text-gray-900 px-1'
                          }`}
                        >
                          {g.title}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* 3. Accordion TASKS (Filter Kolom Status Kanban) */}
            <div>
              {/* KATA KUNCI: BUTTON ACCORDION TASKS - Buka/tutup filter status tugas di sidebar */}
              <button
                type="button"
                onClick={() => setIsTasksExpanded((prev) => !prev)}
                className={`w-full flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}
              >
                <span>Tasks</span>
                {isTasksExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>

              {isTasksExpanded && (
                <div className={`border-l ml-2 pl-3 py-2 space-y-1.5 mt-1 animate-in fade-in duration-150 ${
                  isDark ? 'border-zinc-800' : 'border-gray-200'
                }`}>
                  <div>
                    {/* KATA KUNCI: BUTTON FILTER STATUS ALL - Tampilkan semua kolom tugas (All tasks) */}
                    <button
                      type="button"
                      onClick={() => onSelectTaskFilter?.('all')}
                      className={`text-xs block text-left transition-all cursor-pointer ${
                        activeTaskFilter === 'all'
                          ? isDark
                            ? 'bg-zinc-800 text-white font-semibold px-3 py-1.5 rounded-full'
                            : 'bg-gray-100 text-gray-900 font-semibold px-3 py-1.5 rounded-full'
                          : isDark
                          ? 'text-zinc-400 hover:text-white px-1'
                          : 'text-gray-500 hover:text-gray-900 px-1'
                      }`}
                    >
                      All tasks ({totalTasksCount})
                    </button>
                  </div>

                  <div>
                    {/* KATA KUNCI: BUTTON FILTER STATUS TODO - Fokus hanya kolom To do */}
                    <button
                      type="button"
                      onClick={() => onSelectTaskFilter?.('todo')}
                      className={`text-xs block text-left transition-all cursor-pointer ${
                        activeTaskFilter === 'todo'
                          ? isDark
                            ? 'bg-zinc-800 text-white font-semibold px-3 py-1.5 rounded-full'
                            : 'bg-gray-100 text-gray-900 font-semibold px-3 py-1.5 rounded-full'
                          : isDark
                          ? 'text-zinc-400 hover:text-white px-1'
                          : 'text-gray-500 hover:text-gray-900 px-1'
                      }`}
                    >
                      To do ({todoCount})
                    </button>
                  </div>

                  <div>
                    {/* KATA KUNCI: BUTTON FILTER STATUS INPROGRESS - Fokus hanya kolom In progress */}
                    <button
                      type="button"
                      onClick={() => onSelectTaskFilter?.('in_progress')}
                      className={`text-xs block text-left transition-all cursor-pointer ${
                        activeTaskFilter === 'in_progress'
                          ? isDark
                            ? 'bg-zinc-800 text-white font-semibold px-3 py-1.5 rounded-full'
                            : 'bg-gray-100 text-gray-900 font-semibold px-3 py-1.5 rounded-full'
                          : isDark
                          ? 'text-zinc-400 hover:text-white px-1'
                          : 'text-gray-500 hover:text-gray-900 px-1'
                      }`}
                    >
                      In progress ({inProgressCount})
                    </button>
                  </div>

                  <div>
                    {/* KATA KUNCI: BUTTON FILTER STATUS DONE - Fokus hanya kolom Done */}
                    <button
                      type="button"
                      onClick={() => onSelectTaskFilter?.('done')}
                      className={`text-xs block text-left transition-all cursor-pointer ${
                        activeTaskFilter === 'done'
                          ? isDark
                            ? 'bg-zinc-800 text-white font-semibold px-3 py-1.5 rounded-full'
                            : 'bg-gray-100 text-gray-900 font-semibold px-3 py-1.5 rounded-full'
                          : isDark
                          ? 'text-zinc-400 hover:text-white px-1'
                          : 'text-gray-500 hover:text-gray-900 px-1'
                      }`}
                    >
                      Done ({doneCount})
                    </button>
                  </div>

                  {isNewUser && totalTasksCount === 0 && (
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic py-1 px-1">
                      Belum ada tugas.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 4. Accordion REMINDERS (Checklist Pengingat Cepat) */}
            <div>
              {/* KATA KUNCI: BUTTON ACCORDION REMINDERS - Buka/tutup daftar pengingat di sidebar */}
              <button
                type="button"
                onClick={() => setIsRemindersExpanded((prev) => !prev)}
                className={`w-full flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                  isDark ? 'text-zinc-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>Reminders ({reminders.length})</span>
                {isRemindersExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>

              {isRemindersExpanded && (
                <div className={`border-l ml-2 pl-3 py-2 space-y-2 mt-1 animate-in fade-in duration-150 ${
                  isDark ? 'border-zinc-800' : 'border-gray-200'
                }`}>
                  {reminders.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic py-0.5">
                      Belum ada pengingat.
                    </p>
                  ) : (
                    reminders.map((rem) => (
                      <div
                        key={rem.id}
                        onClick={() => handleToggleReminder(rem.id)}
                        className="flex items-start gap-2 cursor-pointer group"
                      >
                        <div className={`w-3.5 h-3.5 rounded mt-0.5 border flex items-center justify-center shrink-0 transition-all ${
                          rem.completed
                            ? isDark
                              ? 'bg-white border-white text-zinc-900'
                              : 'bg-zinc-900 border-zinc-900 text-white'
                            : isDark
                            ? 'border-zinc-600 group-hover:border-zinc-400'
                            : 'border-zinc-300 group-hover:border-zinc-500'
                        }`}>
                          {rem.completed && <Check size={10} strokeWidth={3} />}
                        </div>
                        <span className={`text-xs leading-snug truncate ${
                          rem.completed
                            ? 'line-through text-zinc-400'
                            : isDark ? 'text-zinc-300 group-hover:text-white' : 'text-zinc-700 group-hover:text-zinc-900'
                        }`}>
                          {rem.text}
                        </span>
                      </div>
                    ))
                  )}

                  {/* Input Tambah Pengingat */}
                  {isAddingReminder ? (
                    <form onSubmit={handleAddReminder} className="mt-2">
                      {/* KATA KUNCI: INPUT PENGINGAT BARU - Kolom ketik pengingat baru lalu tekan Enter untuk simpan */}
                      <input
                        type="text"
                        autoFocus
                        placeholder="Tulis pengingat..."
                        value={newReminderText}
                        onChange={(e) => setNewReminderText(e.target.value)}
                        onBlur={() => !newReminderText && setIsAddingReminder(false)}
                        className={`w-full text-xs px-2 py-1 rounded-lg border outline-none ${
                          isDark
                            ? 'bg-zinc-900 border-zinc-700 text-white'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                        }`}
                      />
                    </form>
                  ) : (
                    /* KATA KUNCI: BUTTON TAMBAH PENGINGAT - Menampilkan kolom input pengingat baru di sidebar */
                    <button
                      type="button"
                      onClick={() => setIsAddingReminder(true)}
                      className={`text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                        isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      <Plus size={11} />
                      <span>Tambah pengingat</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 5. Accordion MESSENGERS (Saluran Chat Tim) */}
            <div>
              {/* KATA KUNCI: BUTTON ACCORDION MESSENGERS - Buka/tutup daftar channel chat tim */}
              <button
                type="button"
                onClick={() => setIsMessengersExpanded((prev) => !prev)}
                className={`w-full flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                  isDark ? 'text-zinc-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>Messengers</span>
                {isMessengersExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>

              {isMessengersExpanded && (
                <div className={`border-l ml-2 pl-3 py-2 space-y-1.5 mt-1 animate-in fade-in duration-150 ${
                  isDark ? 'border-zinc-800' : 'border-gray-200'
                }`}>
                  {/* KATA KUNCI: BUTTON CHANNEL CHAT DESIGN - Buka popup chat channel #design-system */}
                  <button
                    type="button"
                    onClick={() => setActiveChannel('design-system')}
                    className={`w-full text-left flex items-center justify-between text-xs px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                      activeChannel === 'design-system'
                        ? isDark ? 'bg-zinc-800 text-white font-semibold' : 'bg-zinc-100 text-zinc-900 font-semibold'
                        : isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    <span># design-system</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-white" />
                  </button>

                  {/* KATA KUNCI: BUTTON CHANNEL CHAT GENERAL - Buka popup chat channel #general */}
                  <button
                    type="button"
                    onClick={() => setActiveChannel('general')}
                    className={`w-full text-left flex items-center justify-between text-xs px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                      activeChannel === 'general'
                        ? isDark ? 'bg-zinc-800 text-white font-semibold' : 'bg-zinc-100 text-zinc-900 font-semibold'
                        : isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    <span># general</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Saklar Tema Light / Dark Mode di Bagian Bawah Sidebar */}
        <div className="pt-4">
          <div
            className={`p-1 rounded-full grid grid-cols-2 text-xs ${
              isDark ? 'bg-zinc-900 border border-zinc-800' : 'bg-gray-100'
            }`}
          >
            {/* KATA KUNCI: BUTTON TEMA LIGHT SIDEBAR - Ubah tampilan aplikasi menjadi Mode Terang */}
            <button
              type="button"
              onClick={() => onToggleTheme?.('light')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full transition-all cursor-pointer font-medium ${
                !isDark
                  ? 'bg-white shadow-xs text-gray-900 font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Sun size={13} className={!isDark ? 'text-zinc-900' : 'text-zinc-400'} />
              <span>Light</span>
            </button>

            {/* KATA KUNCI: BUTTON TEMA DARK SIDEBAR - Ubah tampilan aplikasi menjadi Mode Gelap */}
            <button
              type="button"
              onClick={() => onToggleTheme?.('dark')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full transition-all cursor-pointer font-medium ${
                isDark
                  ? 'bg-zinc-800 shadow-xs text-white font-semibold'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Moon size={13} className={isDark ? 'text-white' : 'text-gray-500'} />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Team Chat Modal when channel is opened */}
      {activeChannel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 select-none animate-in fade-in duration-150">
          <div
            className={`w-full max-w-sm rounded-2xl p-4 border shadow-2xl flex flex-col h-[400px] animate-in zoom-in-95 duration-150 ${
              isDark
                ? 'bg-[#18181B] border-white/10 text-white shadow-2xl'
                : 'bg-white border-zinc-200 text-zinc-900 shadow-xl'
            }`}
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-white/5">
              <div className="flex items-center gap-2">
                <MessageSquare size={16} />
                <h4 className="text-xs font-bold">#{activeChannel}</h4>
              </div>
              {/* KATA KUNCI: BUTTON TUTUP CHAT - Tutup popup modal obrolan tim */}
              <button
                type="button"
                onClick={() => setActiveChannel(null)}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 custom-scrollbar">
              {(chatMessages[activeChannel] || []).map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2 ${msg.isSelf ? 'flex-row-reverse' : ''}`}
                >
                  <img
                    src={msg.avatar}
                    alt={msg.sender}
                    className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                  />
                  <div
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-xs ${
                      msg.isSelf
                        ? isDark
                          ? 'bg-white text-zinc-950 font-medium'
                          : 'bg-zinc-900 text-white font-medium'
                        : isDark
                        ? 'bg-zinc-800 text-zinc-200'
                        : 'bg-zinc-100 text-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-semibold text-[10px] opacity-75">{msg.sender}</span>
                      <span className="text-[9px] opacity-50">{msg.time}</span>
                    </div>
                    <p className="leading-relaxed">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* KATA KUNCI: MODAL CHAT TIM - Form kirim pesan di dalam popup channel chat */}
            <form onSubmit={handleSendMessage} className="pt-2 border-t border-zinc-100 dark:border-white/5 flex gap-2">
              {/* KATA KUNCI: INPUT PESAN CHAT - Ketik isi pesan untuk tim */}
              <input
                type="text"
                autoFocus
                placeholder="Kirim pesan ke tim..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                className={`flex-1 text-xs px-3 py-2 rounded-xl border outline-none ${
                  isDark
                    ? 'bg-zinc-900 border-zinc-700 text-white placeholder-zinc-500'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                }`}
              />
              {/* KATA KUNCI: BUTTON KIRIM CHAT - Kirim pesan ke daftar chat channel */}
              <button
                type="submit"
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isDark ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-black'
                }`}
              >
                <Send size={13} />
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Bottom Section & Modals */}
    </aside>
    </>
  )
}
