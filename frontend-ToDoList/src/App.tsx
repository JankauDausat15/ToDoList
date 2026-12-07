/**
 * ============================================================================
 * KOMPONEN UTAMA APLIKASI (ROOT APPLICATION CONTROLLER)
 * ============================================================================
 * File: frontend-ToDoList/src/App.tsx
 * Fungsi Utama:
 * Mengatur seluruh state global, perpindahan halaman (`mainView`), koneksi CRUD
 * ke REST API Backend Express (`http://localhost:5000/api/tasks`), serta merender
 * seluruh sidebar, header, halaman konten, modal, dan overlay notifikasi.
 *
 * Panduan Cepat Saat Presentasi ke Guru / Asesor:
 * 1. Halaman pertama saat buka web: `mainView` disetel ke `'auth'` (Login/Sign Up).
 * 2. Ambil data dari MySQL saat login: fungsi `fetchTasksForUser(userId)`.
 * 3. Tambah tugas ke MySQL: `handleAddTodo()`.
 * 4. Ubah status/progress ke MySQL: `handleMoveKanbanStatus()` & `handleUpdateTask()`.
 * 5. Hapus tugas dari MySQL: `handleDeleteTodo()`.
 * ============================================================================
 */
import { useState, useEffect } from 'react'
import { MiniNavRail } from './components/LeftSidebar/MiniNavRail'
import { TodoSidebar } from './components/LeftSidebar/TodoSidebar'
import { TaskDetailDrawer } from './components/LeftSidebar/TaskDetailDrawer'
import { CalendarHeader } from './components/Calendar/CalendarHeader'
import type { DayInfo } from './components/Calendar/DayHeaders'
import { KanbanView } from './components/Views/KanbanView'
import { EisenhowerMatrixView } from './components/Views/EisenhowerMatrixView'
import { ProductivityHeatmapView } from './components/Views/ProductivityHeatmapView'
import { CalendarMonthView } from './components/Views/CalendarMonthView'
import { ProfilePageView } from './components/Views/ProfilePageView'
import { CloudSyncView, RoadmapView, SettingsView } from './components/Views/SecondaryWorkspaceViews'
import { AuthLandingView } from './components/Views/AuthLandingView'
import { CommandButton } from './components/Overlays/CommandButton'
import { CommandPalette } from './components/Overlays/CommandPalette'
import { EventDetailModal } from './components/Overlays/EventDetailModal'
import { CreateTodoModal } from './components/Overlays/CreateTodoModal'
import { CreateEventModal } from './components/Calendar/CreateEventModal'
import { ShortcutsModal } from './components/Overlays/ShortcutsModal'
import { FocusMiniDock } from './components/Focus/FocusMiniDock'
import { soundFX } from './utils/soundEffects'
import {
  CALENDAR_EVENTS,
  INITIAL_TASK_GROUPS,
  ISAT_TASK_GROUPS,
  EMPTY_TASK_GROUPS,
} from './data/mockData'
import type {
  CalendarEventData,
  TaskGroupData,
  TodoItemData,
  FocusSessionState,
  AppTheme,
  CalendarViewMode,
  MainViewMode,
  TaskPriority,
  KanbanStatus,
} from './types'

// Helper to calculate weekdays based on week number and view mode
const getWeekDays = (weekIndex: number, viewMode: CalendarViewMode): DayInfo[] => {
  const baseDays5: Record<number, { num: string; name: string }[]> = {
    8: [
      { num: '31', name: 'Mon' },
      { num: '01', name: 'Tue' },
      { num: '02', name: 'Wed' },
      { num: '03', name: 'Thu' },
      { num: '04', name: 'Fri' },
    ],
    9: [
      { num: '07', name: 'Mon' },
      { num: '08', name: 'Tue' },
      { num: '09', name: 'Wed' },
      { num: '10', name: 'Thu' },
      { num: '11', name: 'Fri' },
    ],
    10: [
      { num: '14', name: 'Mon' },
      { num: '15', name: 'Tue' },
      { num: '16', name: 'Wed' },
      { num: '17', name: 'Thu' },
      { num: '18', name: 'Fri' },
    ],
    11: [
      { num: '21', name: 'Mon' },
      { num: '22', name: 'Tue' },
      { num: '23', name: 'Wed' },
      { num: '24', name: 'Thu' },
      { num: '25', name: 'Fri' },
    ],
    12: [
      { num: '28', name: 'Mon' },
      { num: '29', name: 'Tue' },
      { num: '30', name: 'Wed' },
      { num: '01', name: 'Thu' },
      { num: '02', name: 'Fri' },
    ],
  }

  const baseDays7: Record<number, { num: string; name: string }[]> = {
    8: [
      { num: '31', name: 'Mon' },
      { num: '01', name: 'Tue' },
      { num: '02', name: 'Wed' },
      { num: '03', name: 'Thu' },
      { num: '04', name: 'Fri' },
      { num: '05', name: 'Sat' },
      { num: '06', name: 'Sun' },
    ],
    9: [
      { num: '07', name: 'Mon' },
      { num: '08', name: 'Tue' },
      { num: '09', name: 'Wed' },
      { num: '10', name: 'Thu' },
      { num: '11', name: 'Fri' },
      { num: '12', name: 'Sat' },
      { num: '13', name: 'Sun' },
    ],
    10: [
      { num: '14', name: 'Mon' },
      { num: '15', name: 'Tue' },
      { num: '16', name: 'Wed' },
      { num: '17', name: 'Thu' },
      { num: '18', name: 'Fri' },
      { num: '19', name: 'Sat' },
      { num: '20', name: 'Sun' },
    ],
    11: [
      { num: '21', name: 'Mon' },
      { num: '22', name: 'Tue' },
      { num: '23', name: 'Wed' },
      { num: '24', name: 'Thu' },
      { num: '25', name: 'Fri' },
      { num: '26', name: 'Sat' },
      { num: '27', name: 'Sun' },
    ],
    12: [
      { num: '28', name: 'Mon' },
      { num: '29', name: 'Tue' },
      { num: '30', name: 'Wed' },
      { num: '01', name: 'Thu' },
      { num: '02', name: 'Fri' },
      { num: '03', name: 'Sat' },
      { num: '04', name: 'Sun' },
    ],
  }

  const list = (viewMode === '7days' ? baseDays7[weekIndex] : baseDays5[weekIndex]) || baseDays5[9]

  return list.map((item) => ({
    dayNumber: item.num,
    dayName: item.name,
    isActive: false,
  }))
}

export function App() {
  const [taskGroups, setTaskGroups] = useState<TaskGroupData[]>(INITIAL_TASK_GROUPS)
  const [events, setEvents] = useState<CalendarEventData[]>(CALENDAR_EVENTS)
  const [currentWeekIndex, setCurrentWeekIndex] = useState(9) // W9
  const [selectedDayIndex, setSelectedDayIndex] = useState(1) // Tuesday 08 is active
  const [theme, setTheme] = useState<AppTheme>('light') // 'light' or 'dark'

  // Enforce dark mode class on document element & root
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
      document.documentElement.classList.remove('light')
      document.documentElement.style.colorScheme = 'dark'
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.classList.add('light')
      document.documentElement.style.colorScheme = 'light'
    }
  }, [theme])
  // Mode Tampilan Kalender (5 hari kerja, 7 hari penuh, atau 1 hari)
  const [calendarView, setCalendarView] = useState<CalendarViewMode>('5days')

  /**
   * KONTROL HALAMAN AWAL (LANDING VIEW)
   * Nilai default disetel ke 'auth' agar setiap kali aplikasi dibuka atau direfresh,
   * pengguna selalu diarahkan ke Halaman Login / Registrasi terlebih dahulu.
   */
  const [mainView, setMainView] = useState<MainViewMode>('auth')

  /**
   * IDENTIFIKASI PENGGUNA AKTIF (ACTIVE USER ID)
   * Menyimpan ID pengguna yang sedang login (misal: 'user-isat' atau 'user-mikail').
   * Digunakan sebagai foreign key saat mengirim query CRUD ke tabel 'tasks' di MySQL.
   */
  const [currentUserId, setCurrentUserId] = useState<string>('user-isat')

  const [isCommandOpen, setIsCommandOpen] = useState(false)
  const [isCreateTodoOpen, setIsCreateTodoOpen] = useState(false)
  const [createTodoInitialStatus, setCreateTodoInitialStatus] = useState<KanbanStatus>('todo')

  const handleOpenCreateTodo = (status: KanbanStatus = 'todo') => {
    setCreateTodoInitialStatus(status)
    setIsCreateTodoOpen(true)
  }
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false)
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false)
  const [selectedTaskForDrawer, setSelectedTaskForDrawer] = useState<TodoItemData | null>(null)

  const [createEventSlot] = useState<{ dayIndex: number; hour: number }>({
    dayIndex: 1,
    hour: 10,
  })
  const [isInboxOpen, setIsInboxOpen] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventData | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Status Filter, Sort, dan Profil Pengguna Aktif
  const [activeFilter, setActiveFilter] = useState('all')
  const [activeSort, setActiveSort] = useState('default')
  const [activeProjectFilter, setActiveProjectFilter] = useState('all')
  const [activeTaskFilter, setActiveTaskFilter] = useState('all')
  const [userName, setUserName] = useState('Muhammad Jankau Dausat Al Amin')
  const [userEmail, setUserEmail] = useState('Isatdausat@gmail.com')
  const [isNewUser, setIsNewUser] = useState(false)
  const [unreadCount, setUnreadCount] = useState(2)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Focus Pomodoro Session State (Integrated Focus Dock)
  const [focusSession, setFocusSession] = useState<FocusSessionState>({
    isActive: false,
    isPaused: false,
    taskId: null,
    taskTitle: '',
    totalSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    sessionType: 'work',
  })

  const currentDays = getWeekDays(currentWeekIndex, calendarView)

  const showToast = (msg: string) => {
    setToastMessage(msg)
  }

  // Auto-dismiss toast after 3 seconds
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [toastMessage])

  // Complete focus session & log directly into the calendar
  const handleCompleteFocusSession = () => {
    const scheduledEvent: CalendarEventData = {
      id: `event-focus-${Date.now()}`,
      title: `Fokus: ${focusSession.taskTitle || 'Studi Mandiri'}`,
      startTime: '3 PM',
      endTime: '3:25 PM',
      dayIndex: selectedDayIndex,
      startMinute: 360,
      durationMinute: 25,
      type: 'urgent-red',
      location: 'Sesi Fokus Selesai (Pomodoro)',
      status: 'completed',
    }

    setEvents((prev) => [...prev, scheduledEvent])
    setFocusSession((prev) => ({ ...prev, isActive: false }))
    soundFX.playScheduleDrop()
    showToast(`🎉 Sesi fokus 25m selesai & otomatis dicatat ke kalender!`)
  }

  // Quick complete from Focus Dock
  const handleCompleteTaskFromDock = (taskId: string | null) => {
    if (taskId) {
      setTaskGroups((prev) =>
        prev.map((g) => ({
          ...g,
          items: g.items.map((i) => (i.id === taskId ? { ...i, completed: true } : i)),
        }))
      )
    }
    handleCompleteFocusSession()
  }

  // Start focus session
  const handleStartFocus = (task: TodoItemData) => {
    setFocusSession({
      isActive: true,
      isPaused: false,
      taskId: task.id,
      taskTitle: task.text,
      totalSeconds: 25 * 60,
      remainingSeconds: 25 * 60,
      sessionType: 'work',
    })
    showToast(`🎯 Sesi fokus dimulai di Dock: "${task.text}"`)
  }

  const handleStartFocusFromShortcut = () => {
    const firstTask = taskGroups[0]?.items.find((i) => !i.completed)
    if (firstTask) {
      handleStartFocus(firstTask)
    } else {
      setFocusSession({
        isActive: true,
        isPaused: false,
        taskId: null,
        taskTitle: 'Sesi Fokus Mandiri',
        totalSeconds: 25 * 60,
        remainingSeconds: 25 * 60,
        sessionType: 'work',
      })
      showToast('🎯 Sesi fokus 25m dimulai!')
    }
  }

  // Jump to Today
  const handleGoToToday = () => {
    setSelectedDayIndex(1) // Tuesday 08
    setCurrentWeekIndex(9)
    setMainView('calendar')
    showToast('Kembali ke Hari Ini (Selasa, 08 Nov)')
  }

  // Select Date from Mini Calendar Picker
  const handleSelectDateFromMiniCalendar = (dayNum: string) => {
    const dayInt = parseInt(dayNum, 10)
    let targetWeek = 9
    if (dayInt <= 6) targetWeek = 8
    else if (dayInt <= 13) targetWeek = 9
    else if (dayInt <= 20) targetWeek = 10
    else if (dayInt <= 27) targetWeek = 11
    else targetWeek = 12

    setCurrentWeekIndex(targetWeek)
    const targetDays = getWeekDays(targetWeek, calendarView)
    const foundIdx = targetDays.findIndex((d) => d.dayNumber === dayNum)
    if (foundIdx !== -1) {
      setSelectedDayIndex(foundIdx)
    }
    setMainView('calendar')
    showToast(`Tanggal ${dayNum} November 2026 (W${targetWeek}) dipilih`)
  }

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsCommandOpen((prev) => !prev)
      }
      if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault()
        setIsShortcutsOpen((prev) => !prev)
      }
      if (e.key === 't' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        handleGoToToday()
      }
      if (e.key === 'f' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        handleStartFocusFromShortcut()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [taskGroups, calendarView])

  // Pomodoro countdown timer tick
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null

    if (focusSession.isActive && !focusSession.isPaused && focusSession.remainingSeconds > 0) {
      timer = setInterval(() => {
        setFocusSession((prev) => {
          if (prev.remainingSeconds <= 1) {
            handleCompleteFocusSession()
            return {
              ...prev,
              remainingSeconds: 0,
              isActive: false,
            }
          }
          return {
            ...prev,
            remainingSeconds: prev.remainingSeconds - 1,
          }
        })
      }, 1000)
    }

    return () => {
      if (timer) clearInterval(timer)
    }
  }, [focusSession.isActive, focusSession.isPaused, focusSession.remainingSeconds])

  // Export Workspace Data as JSON
  const handleExportData = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      userName,
      userEmail,
      taskGroups,
      events,
    }
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute('href', dataStr)
    downloadAnchor.setAttribute('download', `monochrome-workspace-${Date.now()}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
    showToast('📥 Data workspace berhasil diekspor sebagai file JSON!')
  }

  // Smooth animated logout handler
  const handleLogout = () => {
    setIsLoggingOut(true)
    soundFX.click()
    setTimeout(() => {
      setMainView('auth')
      setIsLoggingOut(false)
      showToast('Anda telah keluar dari workspace.')
    }, 450)
  }

  // Toggle Task Group accordion
  const handleToggleGroup = (groupId: string) => {
    setTaskGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, isExpanded: !g.isExpanded } : g
      )
    )
  }

  // Toggle Todo completion
  // KATA KUNCI: API TOGGLE TUGAS - Centang selesai/belum selesai & sinkron PUT ke MySQL
  const handleToggleTodo = (groupId: string, todoId: string) => {
    setTaskGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g
        return {
          ...g,
          items: g.items.map((item) =>
            item.id === todoId ? { ...item, completed: !item.completed } : item
          ),
        }
      })
    )
  }

  /**
   * ==========================================================================
   * KATA KUNCI: DATABASE FETCH TUGAS - Ambil daftar tugas & progress user dari MySQL (GET /api/tasks)
   * ==========================================================================
   */

  /**
   * fetchTasksForUser(userId)
   * Mengambil data kartu to-do milik user aktif dari server REST API Express
   * (GET http://localhost:5000/api/tasks?userId=...).
   *
   * Penjelasan Alur:
   * 1. Browser mengirim HTTP GET dengan query parameter ?userId=...
   * 2. Backend menjalankan query SQL: `SELECT * FROM tasks WHERE user_id = ?`
   * 3. Data array baris database dikelompokkan (group by subtitle) menjadi
   *    struktur TaskGroupData[] untuk ditampilkan rapi pada kolom Kanban & Sidebar.
   * 4. Jika user belum memiliki tugas di MySQL, Kanban ditampilkan dalam keadaan bersih/kosong.
   */
  const fetchTasksForUser = async (userId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/tasks?userId=${encodeURIComponent(userId)}`)
      if (res.ok) {
        const data = await res.json()
        if (data.success && Array.isArray(data.tasks)) {
          if (data.tasks.length > 0) {
            // Kelompokkan data dari tabel MySQL ke dalam TaskGroup
            const groupsMap = new Map<string, TaskGroupData>()
            for (const t of data.tasks) {
              const groupName = t.subtitle?.trim() || 'Aktivitas Utama'
              const groupId = 'group-' + groupName.toLowerCase().replace(/[^a-z0-9]/g, '-')
              if (!groupsMap.has(groupId)) {
                groupsMap.set(groupId, {
                  id: groupId,
                  title: groupName,
                  isExpanded: true,
                  items: [],
                })
              }
              groupsMap.get(groupId)!.items.push({
                id: t.id,
                text: t.title,
                completed: t.status === 'done',
                priority: (t.priority as TaskPriority) || 'medium',
                tag: groupName,
                dueDate: t.due_date || '',
                notes: t.description || '',
                kanbanStatus: (t.status as KanbanStatus) || 'todo',
                progressCurrent: t.progress_current ?? 0,
                progressTotal: t.progress_total ?? 10,
                comments: t.comments_count ?? 0,
                attachments: t.attachments_count ?? 0,
                estimateMinutes: 45,
                createdAt: t.created_at || '',
                updatedAt: t.updated_at || '',
              })
            }
            setTaskGroups(Array.from(groupsMap.values()))
            return
          }
        }
      }
      // Fallback jika tidak ada tugas di DB
      if (userId === 'user-isat') {
        setTaskGroups(ISAT_TASK_GROUPS)
      } else {
        setTaskGroups(EMPTY_TASK_GROUPS)
      }
    } catch (err) {
      console.warn('Gagal memuat tugas dari server backend, menggunakan fallback lokal:', err)
      if (userId === 'user-isat') {
        setTaskGroups(ISAT_TASK_GROUPS)
      } else {
        setTaskGroups(EMPTY_TASK_GROUPS)
      }
    }
  }

  /**
   * KATA KUNCI: DATABASE HAPUS TUGAS - Fungsi hapus tugas dari tampilan & database MySQL (DELETE /api/tasks/:id)
   * Menghapus tugas dari state React UI sekaligus mengirim HTTP DELETE ke MySQL.
   * Query SQL di backend: `DELETE FROM tasks WHERE id = ?`
   */
  const handleDeleteTodo = (groupId: string, todoId: string) => {
    // 1. Update State UI lokal secara instan (Optimistic UI Update)
    setTaskGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g
        return {
          ...g,
          items: g.items.filter((item) => item.id !== todoId),
        }
      })
    )

    // 2. Sinkronisasi penghapusan ke database MySQL
    fetch(`http://localhost:5000/api/tasks/${todoId}`, {
      method: 'DELETE',
    }).catch((err) => console.warn('Sinkronisasi DELETE ke backend gagal:', err))

    showToast('Tugas dihapus')
  }

  /**
   * handleUpdateTask(updated)
   * Memperbarui detail tugas (catatan, progres, status) dari Drawer ke MySQL.
   * Query SQL di backend: `UPDATE tasks SET status = ?, progress_current = ? WHERE id = ?`
   */
  const handleUpdateTask = (updated: TodoItemData) => {
    setTaskGroups((prev) =>
      prev.map((g) => ({
        ...g,
        items: g.items.map((item) => (item.id === updated.id ? updated : item)),
      }))
    )
    setSelectedTaskForDrawer(updated)

    // KATA KUNCI: DATABASE UPDATE TUGAS - Kirim perubahan judul, kolom status, & progress ke MySQL (PUT /api/tasks/:id)
    fetch(`http://localhost:5000/api/tasks/${updated.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: updated.text,
        status: updated.kanbanStatus,
        progress_current: updated.progressCurrent,
        progressCurrent: updated.progressCurrent,
        priority: updated.priority,
        dueDate: updated.dueDate,
        subtitle: updated.tag,
        description: updated.notes ?? '',
      }),
    }).catch((err) => console.warn('Sinkronisasi PUT ke backend gagal:', err))
  }

  /**
   * KATA KUNCI: DATABASE TAMBAH TUGAS - Fungsi tambah tugas baru ke tampilan & MySQL (POST /api/tasks)
   * Membuat kartu to-do baru, menampilkannya di UI Kanban, dan menyimpannya ke MySQL.
   * Query SQL di backend: `INSERT INTO tasks (id, user_id, title, subtitle, status, ...) VALUES (...)`
   */
  const handleAddTodo = (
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
  ) => {
    const status: KanbanStatus = metadata?.status || 'todo'
    const projectTitle = metadata?.tag?.trim() || 'Aktivitas Baru'
    const taskDescription = metadata?.notes?.trim() || ''
    const initialProg = status === 'done' ? 10 : status === 'in_progress' ? 5 : 0
    const newTodo: TodoItemData = {
      id: `task-${Date.now()}`,
      text,
      completed: status === 'done',
      priority: metadata?.priority || 'medium',
      tag: projectTitle,
      notes: taskDescription,
      courseCode:
        metadata?.tag === 'Kuliah'
          ? 'IF-204'
          : metadata?.tag === 'Skripsi'
          ? 'IF-600'
          : metadata?.tag === 'Praktikum'
          ? 'IF-301'
          : undefined,
      dueDate:
        metadata?.dueDate ||
        new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      estimateMinutes: metadata?.estimateMinutes || 45,
      kanbanStatus: status,
      progressCurrent: initialProg,
      progressTotal: 10,
      createdAt: new Date().toISOString(),
    }

    // 1. Tambahkan ke state React UI
    setTaskGroups((prev) => {
      const existingGroupIndex = prev.findIndex(
        (g) => g.id === groupId || g.title.toLowerCase() === projectTitle.toLowerCase()
      )

      if (existingGroupIndex !== -1) {
        return prev.map((g, idx) =>
          idx === existingGroupIndex
            ? { ...g, isExpanded: true, items: [...g.items, newTodo] }
            : g
        )
      } else {
        const newGroup: TaskGroupData = {
          id: `group-${Date.now()}`,
          title: projectTitle,
          isExpanded: true,
          items: [newTodo],
        }
        return [...prev, newGroup]
      }
    })

    // 2. Simpan permanen ke tabel 'tasks' di MySQL Laragon
    fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: newTodo.id,
        userId: currentUserId, // Menyimpan dengan relasi user yang sedang login
        title: text,
        subtitle: projectTitle,
        description: taskDescription,
        status,
        dueDate: newTodo.dueDate,
        priority: newTodo.priority,
        progressCurrent: initialProg,
        progress_current: initialProg,
        progressTotal: 10,
      }),
    }).catch((err) => console.warn('Sinkronisasi POST task ke backend gagal:', err))

    showToast(`✓ Tugas baru ditambahkan: "${text}"`)
  }

  /**
   * handleMoveKanbanStatus(todoId, targetStatus)
   * Memindahkan kartu antar kolom Kanban (To Do -> In Progress -> Done)
   * dan meng-update kolom 'status' serta progress di MySQL.
   */
  const handleMoveKanbanStatus = (todoId: string, targetStatus: KanbanStatus) => {
    const nextProg = targetStatus === 'done' ? 10 : targetStatus === 'in_progress' ? 5 : 0

    // 1. Update State UI Kanban
    setTaskGroups((prev) =>
      prev.map((g) => ({
        ...g,
        items: g.items.map((i) =>
          i.id === todoId
            ? {
                ...i,
                kanbanStatus: targetStatus,
                completed: targetStatus === 'done',
                progressCurrent:
                  targetStatus === 'done'
                    ? 10
                    : targetStatus === 'in_progress'
                    ? (typeof i.progressCurrent === 'number' && i.progressCurrent > 0 ? i.progressCurrent : 5)
                    : 0,
              }
            : i
        ),
      }))
    )

    // 2. Update kolom status di tabel 'tasks' MySQL
    fetch(`http://localhost:5000/api/tasks/${todoId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: targetStatus,
        progress_current: nextProg,
        progressCurrent: nextProg,
      }),
    }).catch((err) => console.warn('Sinkronisasi perpindahan status ke backend gagal:', err))

    if (targetStatus === 'done') {
      soundFX.playTaskComplete()
    }
  }

  // Add Event to Calendar
  const handleAddEvent = (newEventData: Omit<CalendarEventData, 'id'>) => {
    const createdEvent: CalendarEventData = {
      ...newEventData,
      id: `event-${Date.now()}`,
    }
    setEvents((prev) => [...prev, createdEvent])
    setSelectedDayIndex(newEventData.dayIndex)
    setMainView('calendar')
    showToast(`📅 Jadwal ditambahkan: "${newEventData.title}"`)
  }

  // Delete Event from Calendar
  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
    showToast('Jadwal berhasil dihapus')
  }

  // Drag and Drop Task onto Calendar Column/Slot
  const handleDropTaskToCalendar = (dayIndex: number, hour: number, task: TodoItemData) => {
    const hourLabel = hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`
    const endHour = hour + 1.5
    const endHourInt = Math.floor(endHour)
    const endMin = (endHour % 1) * 60
    const endHourLabel =
      endHourInt > 12
        ? `${endHourInt - 12}:${endMin === 0 ? '00' : endMin} PM`
        : `${endHourInt}:${endMin === 0 ? '00' : endMin} ${endHourInt === 12 ? 'PM' : 'AM'}`

    const startMin = Math.max(0, (hour - 9) * 60)

    const scheduledEvent: CalendarEventData = {
      id: `event-drop-${Date.now()}`,
      title: task.text,
      startTime: hourLabel,
      endTime: endHourLabel,
      dayIndex,
      startMinute: startMin,
      durationMinute: 90,
      type: 'urgent-red',
      courseCode: task.courseCode || 'AKAD-101',
      sks: 3,
      location: 'Area Belajar Mahasiswa / Lab',
    }

    setEvents((prev) => [...prev, scheduledEvent])
    setSelectedDayIndex(dayIndex)

    // Mark task as completed
    setTaskGroups((prev) =>
      prev.map((g) => ({
        ...g,
        items: g.items.map((i) =>
          i.id === task.id ? { ...i, completed: true, kanbanStatus: 'done' } : i
        ),
      }))
    )

    const dayName = currentDays[dayIndex]?.dayName || 'Kalender'
    showToast(`✓ "${task.text}" dijadwalkan ke ${dayName} pukul ${hourLabel}!`)
  }

  // Quick schedule button from todo item
  const handleQuickScheduleTask = (task: TodoItemData) => {
    handleDropTaskToCalendar(selectedDayIndex, 15, task)
  }

  // Next / Prev Week
  const handlePrevWeek = () => {
    setCurrentWeekIndex((prev) => Math.max(8, prev - 1))
  }
  const handleNextWeek = () => {
    setCurrentWeekIndex((prev) => Math.min(12, prev + 1))
  }

  /**
   * 0. HALAMAN AUTENTIKASI / LANDING VIEW
   * Ditampilkan pertama kali saat user membuka web.
   * Setelah login berhasil:
   * - Menyimpan identitas user (nama, email, userId)
   * - Memuat data tugas dari MySQL (fetchTasksForUser)
   * - Menampilkan greeting selamat datang dan membuka workspace Kanban
   */
  if (mainView === 'auth') {
    return (
      <AuthLandingView
        onEnterWorkspace={() => setMainView('kanban')}
        onLoginSuccess={(email, name, newlyRegistered, userId) => {
          const isNewlyReg = Boolean(newlyRegistered)
          const resolvedUserId = userId || (isNewlyReg ? `user-${Date.now()}` : 'user-isat')
          const finalName = name || (resolvedUserId === 'user-isat' ? 'Muhammad Jankau Dausat Al Amin' : 'Pengguna')
          setUserName(finalName)
          setUserEmail(email || (resolvedUserId === 'user-isat' ? 'Isatdausat@gmail.com' : 'user@workspace.io'))
          setCurrentUserId(resolvedUserId)
          setIsNewUser(resolvedUserId !== 'user-isat')

          // Selalu muat data tugas & progress milik user dari database MySQL
          fetchTasksForUser(resolvedUserId)

          if (isNewlyReg) {
            setEvents([])
            showToast(`Akun ${finalName} berhasil didaftarkan! To-do list Anda dalam keadaan bersih.`)
          } else {
            if (resolvedUserId === 'user-isat') {
              setEvents(CALENDAR_EVENTS)
            } else {
              setEvents([])
            }
            showToast(`Welcome back, ${finalName}!`)
          }
          setMainView('kanban')
        }}
      />
    )
  }

  return (
    <main className={`h-dvh w-screen overflow-hidden flex flex-col md:flex-row select-none font-sans antialiased relative transition-colors ${
      theme === 'dark' ? 'dark bg-[#111113] text-zinc-100' : 'bg-[#FAFAFA] text-zinc-900'
    }`}>
      {/* 2. LEFT PANEL: NAVIGATION RAIL & PROJECTS TREE */}
      <section
        aria-label="Navigation & Project Todos"
        className={`flex shrink-0 z-30 relative transition-all duration-300 ease-in-out w-0 md:w-[68px] ${
          mainView === 'kanban' ? 'lg:w-[318px]' : ''
        }`}
      >
        {/* A. Far-Left Mini Navigation Rail (Bottom bar on Mobile, Rail 68px on Tablet/Desktop) */}
        <MiniNavRail
          currentView={mainView}
          onChangeView={(v) => {
            setMainView(v)
            setIsMobileSidebarOpen(false)
          }}
          onOpenCommandPalette={() => setIsCommandOpen(true)}
          onToggleInbox={() => setIsInboxOpen((prev) => !prev)}
          isInboxActive={isInboxOpen}
          onLogout={handleLogout}
        />

        {/* B. Secondary Projects Sidebar (Drawer on Mobile/Tablet, Inline 250px on Desktop Kanban) */}
        <TodoSidebar
          groups={taskGroups}
          onToggleGroup={handleToggleGroup}
          onToggleTodo={handleToggleTodo}
          onAddTodo={handleAddTodo}
          onDeleteTodo={handleDeleteTodo}
          onOpenCreateTodoModal={() => handleOpenCreateTodo('todo')}
          onQuickScheduleTask={handleQuickScheduleTask}
          onSelectTask={(task) => setSelectedTaskForDrawer(task)}
          onStartFocus={handleStartFocus}
          theme={theme}
          onToggleTheme={(t) => setTheme(t)}
          currentWeekIndex={currentWeekIndex}
          selectedDayNumber={currentDays[selectedDayIndex]?.dayNumber || '08'}
          onSelectDate={handleSelectDateFromMiniCalendar}
          isVisible={mainView === 'kanban'}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          activeProject={activeProjectFilter}
          onSelectProject={(proj) => {
            setActiveProjectFilter(proj)
            setIsMobileSidebarOpen(false)
          }}
          activeTaskFilter={activeTaskFilter}
          onSelectTaskFilter={(tf) => {
            setActiveTaskFilter(tf)
            setIsMobileSidebarOpen(false)
          }}
          isNewUser={isNewUser}
          userName={userName}
        />
      </section>

      {/* 3. RIGHT PANEL: MULTI-VIEW WORKSPACE CANVAS */}
      <section
        aria-label="Main Productivity Canvas"
        className={`flex-1 flex flex-col relative overflow-hidden pb-14 md:pb-0 transition-colors ${
          theme === 'dark' ? 'bg-[#151518]' : 'bg-white'
        }`}
      >
        {/* A. Global Workspace Header (Matches Reference Image) */}
        <CalendarHeader
          currentMonth="November 2026"
          currentWeek={`W${currentWeekIndex}`}
          onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek}
          onToday={handleGoToToday}
          theme={theme}
          onToggleTheme={(t) => setTheme(t ? t : (prev) => (prev === 'dark' ? 'light' : 'dark'))}
          calendarView={calendarView}
          onChangeCalendarView={(view) => setCalendarView(view)}
          currentMainView={mainView}
          onChangeMainView={(view) => {
            setMainView(view)
            setIsMobileSidebarOpen(false)
          }}
          onOpenCreateEvent={() => setIsCreateEventOpen(true)}
          onOpenSearch={() => setIsCommandOpen(true)}
          isInboxOpen={isInboxOpen}
          onToggleInbox={() => setIsInboxOpen((prev) => !prev)}
          onCloseInbox={() => setIsInboxOpen(false)}
          activeFilter={activeFilter}
          onFilterChange={(f) => setActiveFilter(f)}
          activeSort={activeSort}
          onSortChange={(s) => setActiveSort(s)}
          userName={userName}
          isNewUser={isNewUser}
          unreadNotificationCount={unreadCount}
          onUnreadCountChange={(c) => setUnreadCount(c)}
          onExportData={handleExportData}
          showSidebarToggle={mainView === 'kanban'}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
        />

        {/* B. Dynamic View Rendering with Smooth Transition */}
        {mainView === 'kanban' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <KanbanView
              groups={taskGroups}
              theme={theme}
              onToggleTodo={handleToggleTodo}
              onSelectTask={(task) => setSelectedTaskForDrawer(task)}
              onStartFocus={handleStartFocus}
              onMoveKanbanStatus={handleMoveKanbanStatus}
              onOpenCreateModal={(status) => handleOpenCreateTodo(status || 'todo')}
              onDeleteTodo={handleDeleteTodo}
              activeFilter={activeFilter}
              activeSort={activeSort}
              activeProjectFilter={activeProjectFilter}
              activeTaskFilter={activeTaskFilter}
              isNewUser={isNewUser}
            />
          </div>
        )}

        {mainView === 'calendar' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <CalendarMonthView
              theme={theme}
              groups={taskGroups}
              onSelectTask={(task) => setSelectedTaskForDrawer(task)}
              onOpenCreateTask={() => handleOpenCreateTodo('todo')}
              isNewUser={isNewUser}
            />
          </div>
        )}

        {mainView === 'profile' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <ProfilePageView
              theme={theme}
              userId={currentUserId}
              userName={userName}
              userEmail={userEmail}
              isNewUser={isNewUser}
              onUpdateProfile={(data) => {
                if (data.firstName) {
                  setUserName(data.lastName ? `${data.firstName} ${data.lastName}` : data.firstName)
                }
                if (data.email) {
                  setUserEmail(data.email)
                }
                showToast(`Profil ${data.firstName} ${data.lastName} berhasil diperbarui!`)
              }}
              onPasswordChanged={(msg) => showToast(msg)}
              onLogout={handleLogout}
            />
          </div>
        )}

        {mainView === 'matrix' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <EisenhowerMatrixView
              groups={taskGroups}
              theme={theme}
              onToggleTodo={handleToggleTodo}
              onSelectTask={(task) => setSelectedTaskForDrawer(task)}
              onStartFocus={handleStartFocus}
              isNewUser={isNewUser}
            />
          </div>
        )}

        {mainView === 'analytics' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <ProductivityHeatmapView theme={theme} isNewUser={isNewUser} />
          </div>
        )}

        {mainView === 'cloud' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <CloudSyncView theme={theme} isNewUser={isNewUser} />
          </div>
        )}

        {mainView === 'roadmap' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <RoadmapView theme={theme} isNewUser={isNewUser} />
          </div>
        )}

        {mainView === 'settings' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-150">
            <SettingsView
              theme={theme}
              onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            />
          </div>
        )}

        {/* Floating Overlays: Elemen Melayang di Atas Canvas Utama */}
        {/* KATA KUNCI: BUTTON FLOATING COMMAND APP - Mount tombol bulat Command pojok kanan bawah di App.tsx */}
        <CommandButton onClick={() => setIsCommandOpen(true)} />
      </section>

      {/* [PANEL DRAWER KANAN] Muncul saat kartu Kanban diklik untuk ubah progress, subtugas, atau catatan */}
      <TaskDetailDrawer
        task={selectedTaskForDrawer}
        isOpen={Boolean(selectedTaskForDrawer)}
        onClose={() => setSelectedTaskForDrawer(null)}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={(taskId) => {
          const group = taskGroups.find((g) => g.items.some((i) => i.id === taskId))
          if (group) handleDeleteTodo(group.id, taskId)
        }}
        onStartFocus={handleStartFocus}
        onScheduleTask={(t) => handleDropTaskToCalendar(selectedDayIndex, 15, t)}
      />

      {/* [DOCK TIMER FOKUS] Mini player Pomodoro 25 menit di kanan bawah */}
      <FocusMiniDock
        session={focusSession}
        onPlayPause={() => setFocusSession((prev) => ({ ...prev, isPaused: !prev.isPaused }))}
        onReset={() =>
          setFocusSession((prev) => ({ ...prev, remainingSeconds: prev.totalSeconds }))
        }
        onClose={() => setFocusSession((prev) => ({ ...prev, isActive: false }))}
        onCompleteTask={handleCompleteTaskFromDock}
      />

      {/* KATA KUNCI: MODAL SHORTCUT KEYBOARD - Popup daftar shortcut keyboard saat menekan '?' */}
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />

      {/* KATA KUNCI: MODAL COMMAND PALETTE - Mount popup pencarian cepat Ctrl+K di App.tsx */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onSelectToday={handleGoToToday}
        onAddQuickTodo={() => handleOpenCreateTodo('todo')}
        onOpenCreateEvent={() => setIsCreateEventOpen(true)}
        onOpenInbox={() => setIsInboxOpen(true)}
        onOpenProfile={() => setMainView('profile')}
        onOpenAuth={handleLogout}
        onOpenView={(v) => setMainView(v)}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        theme={theme}
      />

      {/* KATA KUNCI: MODAL DETAIL EVENT KALENDER - Mount popup EventDetailModal di App.tsx */}
      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onDeleteEvent={handleDeleteEvent}
      />

      {/* KATA KUNCI: MODAL TAMBAH TUGAS UTAMA - Mount modal CreateTodoModal di App.tsx */}
      <CreateTodoModal
        isOpen={isCreateTodoOpen}
        onClose={() => setIsCreateTodoOpen(false)}
        groups={taskGroups}
        initialStatus={createTodoInitialStatus}
        onAddTodo={handleAddTodo}
      />

      {/* KATA KUNCI: MODAL TEMPLATE UTAMA - Mount modal CreateEventModal di App.tsx */}
      <CreateEventModal
        isOpen={isCreateEventOpen}
        onClose={() => setIsCreateEventOpen(false)}
        groups={taskGroups}
        initialDayIndex={createEventSlot.dayIndex}
        initialHour={createEventSlot.hour}
        onAddEvent={handleAddEvent}
        onAddTask={(newTask) => {
          handleAddTodo('', newTask.title, {
            tag: newTask.subtitle,
            dueDate: newTask.dueDate,
            status: newTask.column,
            notes: newTask.description,
          })
        }}
      />

      {/* [TOAST NOTIFIKASI] Banner hitam kecil di bawah layar yang otomatis hilang setelah 3 detik */}
      {toastMessage && (
        <div
          onClick={() => setToastMessage(null)}
          title="Klik untuk menutup"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-60 bg-[#161619] text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-2 cursor-pointer animate-in fade-in slide-in-from-bottom-3 duration-200 hover:opacity-80 transition-all select-none"
        >
          <span>{toastMessage}</span>
        </div>
      )}

      {/* KATA KUNCI: MODAL LOADING LOGOUT - Layar animasi loading gelap saat user menekan Logout */}
      {isLoggingOut && (
        <div className="fixed inset-0 z-70 bg-[#09090B]/95 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
          <div className="w-9 h-9 border-2 border-zinc-800 border-t-white rounded-full animate-spin mb-4" />
          <p className="text-xs font-semibold tracking-[0.25em] text-zinc-200 uppercase">
            LOGGING OUT...
          </p>
          <p className="text-[11px] text-zinc-500 mt-1 tracking-wider">
            Securing workspace session
          </p>
        </div>
      )}
    </main>
  )
}

export default App
