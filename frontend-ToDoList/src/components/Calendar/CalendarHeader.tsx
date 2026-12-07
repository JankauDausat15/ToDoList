/**
 * ============================================================================
 * HEADER GLOBAL WORKSPACE & SUB-BAR NAVIGASI (CALENDAR & BOARD HEADER)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Calendar/CalendarHeader.tsx
 * Fungsi Utama:
 * Menampilkan bar atas di seluruh halaman utama aplikasi:
 * 1. Sapaan dinamis ("Welcome back, <username> 👋")
 * 2. Tombol Tema (jika di luar Board View), Tombol Pencarian (Search),
 *    Tombol Lonceng Notifikasi (Inbox Popover), Jam & Tanggal Real-Time
 *    (klik untuk ke Kalender), dan Foto Profil (klik untuk ke halaman Profil).
 * 3. Sub-Bar: Tab "Board view", Dropdown "+ Add view", Filter, Sort, Opsi (...),
 *    dan Tombol CTA "New template".
 *
 * Panduan Cepat Ubah:
 * - Ubah format jam/tanggal real-time: cari `formattedLiveDate` & `formattedLiveTime`.
 * - Ubah opsi Filter/Sort: edit konstanta `FILTER_OPTIONS` dan `SORT_OPTIONS`.
 * ============================================================================
 */
import React, { useState, useRef, useEffect } from 'react'
import {
  Search,
  Bell,
  Calendar as CalendarIcon,
  Plus,
  MoreHorizontal,
  Kanban,
  Sun,
  Moon,
  Check,
  Download,
  Sliders,
  BarChart2,
  PanelLeft,
} from 'lucide-react'
import type { AppTheme, CalendarViewMode, MainViewMode } from '../../types'
import { CURRENT_USER } from '../../data/mockData'
import { InboxPopover } from '../Overlays/InboxPopover'

interface CalendarHeaderProps {
  currentMonth: string
  currentWeek: string
  onPrevWeek?: () => void
  onNextWeek?: () => void
  onToday?: () => void
  theme: AppTheme
  onToggleTheme: (theme?: AppTheme) => void
  calendarView: CalendarViewMode
  onChangeCalendarView: (view: CalendarViewMode) => void
  currentMainView: MainViewMode
  onChangeMainView: (view: MainViewMode) => void
  onOpenCreateEvent?: () => void
  onOpenSearch?: () => void
  isInboxOpen?: boolean
  onToggleInbox?: () => void
  onCloseInbox?: () => void
  activeFilter?: string
  onFilterChange?: (filter: string) => void
  activeSort?: string
  onSortChange?: (sort: string) => void
  userName?: string
  isNewUser?: boolean
  unreadNotificationCount?: number
  onUnreadCountChange?: (count: number) => void
  onExportData?: () => void
  showSidebarToggle?: boolean
  onToggleMobileSidebar?: () => void
}

const FILTER_OPTIONS = [
  { id: 'all', label: 'Semua Tugas (Default)' },
  { id: 'urgent', label: 'Hanya Tugas Urgent' },
  { id: 'dribbble', label: 'Dribbble marketing' },
  { id: 'oreo', label: 'Oreo website project' },
  { id: 'pinterest', label: 'Pinterest promotion' },
  { id: 'Hobi', label: 'Hobi' },
]

const SORT_OPTIONS = [
  { id: 'default', label: 'Urutan Standar' },
  { id: 'due_date', label: 'Batas Waktu (Due Date)' },
  { id: 'progress_desc', label: 'Progres Tertinggi' },
  { id: 'progress_asc', label: 'Progres Terendah' },
  { id: 'title', label: 'Judul Tugas (A - Z)' },
]

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  theme,
  onToggleTheme,
  currentMainView,
  onChangeMainView,
  onOpenCreateEvent,
  onOpenSearch,
  isInboxOpen,
  onToggleInbox,
  onCloseInbox,
  activeFilter = 'all',
  onFilterChange,
  activeSort = 'default',
  onSortChange,
  userName = 'Muhammad Jankau Dausat Al Amin',
  isNewUser = false,
  unreadNotificationCount = 2,
  onUnreadCountChange,
  onExportData,
  showSidebarToggle = false,
  onToggleMobileSidebar,
}) => {
  const isDark = theme === 'dark'

  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false)
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false)
  const [isOptionsDropdownOpen, setIsOptionsDropdownOpen] = useState(false)
  const [isAddViewDropdownOpen, setIsAddViewDropdownOpen] = useState(false)

  const filterRef = useRef<HTMLDivElement>(null)
  const sortRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const addViewRef = useRef<HTMLDivElement>(null)

  // Real-Time Live Clock & Date
  const [liveDate, setLiveDate] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveDate(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formattedLiveDate = liveDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const formattedLiveTime = liveDate.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setIsFilterDropdownOpen(false)
      }
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortDropdownOpen(false)
      }
      if (optionsRef.current && !optionsRef.current.contains(e.target as Node)) {
        setIsOptionsDropdownOpen(false)
      }
      if (addViewRef.current && !addViewRef.current.contains(e.target as Node)) {
        setIsAddViewDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header
      className={`px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8 lg:pt-7 select-none transition-colors shrink-0 ${
        isDark ? 'bg-[#151518] text-white' : 'bg-white text-gray-900'
      }`}
    >
      {/* 1. BARIS ATAS HEADER: Sapaan User & Tombol Aksi Kanan */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {showSidebarToggle && onToggleMobileSidebar && (
            /* KATA KUNCI: BUTTON SIDEBAR MOBILE - Buka panel Projects/Filter di layar Mobile & Tablet */
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              aria-label="Buka panel proyek"
              title="Projects & Filter"
              className={`lg:hidden w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                isDark
                  ? 'border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              <PanelLeft size={16} />
            </button>
          )}

          {/* KATA KUNCI: HEADER SAPAAN USER - Menampilkan sapaan Welcome back + username akun login */}
          <h1 className={`text-base sm:text-xl font-bold tracking-tight flex items-center gap-1.5 min-w-0 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>
            <span className="truncate">Welcome back, {userName}</span>
            <span className="text-base sm:text-xl shrink-0">👋</span>
          </h1>
        </div>

        {/* Kanan: Toggle Tema, Search, Lonceng Notifikasi, Tanggal & Jam Real-Time, Avatar Profil */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Saklar Tema Light/Dark: selalu tersedia di Mobile/Tablet, serta di Desktop luar Kanban */}
          <div
            className={`p-1 rounded-full grid-cols-2 text-xs transition-all duration-300 animate-in fade-in zoom-in-95 ${
              currentMainView !== 'kanban' ? 'grid' : 'grid lg:hidden'
            } ${isDark ? 'bg-zinc-900 border border-zinc-800' : 'bg-gray-100'}`}
          >
            {/* KATA KUNCI: BUTTON TEMA LIGHT HEADER - Pill pemilih Mode Terang di header kanan */}
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              className={`flex items-center justify-center gap-1 px-2 sm:px-3 py-1 rounded-full transition-all cursor-pointer font-medium text-[11px] sm:text-xs ${
                !isDark
                  ? 'bg-white shadow-xs text-gray-900 font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
              title="Light Mode"
            >
              <Sun size={12} className={!isDark ? 'text-zinc-900' : 'text-zinc-400'} />
              <span className="hidden sm:inline">Light</span>
            </button>

            {/* KATA KUNCI: BUTTON TEMA DARK HEADER - Pill pemilih Mode Gelap di header kanan */}
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              className={`flex items-center justify-center gap-1 px-2 sm:px-3 py-1 rounded-full transition-all cursor-pointer font-medium text-[11px] sm:text-xs ${
                isDark
                  ? 'bg-zinc-800 shadow-xs text-white font-semibold'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
              title="Dark Mode"
            >
              <Moon size={12} className={isDark ? 'text-white' : 'text-gray-500'} />
              <span className="hidden sm:inline">Dark</span>
            </button>
          </div>

          {/* KATA KUNCI: BUTTON SEARCH HEADER - Ikon kaca pembesar untuk buka Command Palette (Ctrl+K) */}
          <button
            type="button"
            title="Pencarian & Menu Perintah (⌘K)"
            onClick={onOpenSearch}
            className={`transition-colors cursor-pointer p-1.5 rounded-lg ${
              isDark ? 'text-zinc-400 hover:text-white hover:bg-white/5' : 'text-gray-500 hover:text-gray-900 hover:bg-zinc-100'
            }`}
          >
            <Search size={17} strokeWidth={2} />
          </button>

          {/* KATA KUNCI: BUTTON NOTIFIKASI LONCENG - Buka/tutup popup daftar notifikasi InboxPopover */}
          <div className="relative">
            <button
              type="button"
              title="Notifikasi"
              onClick={onToggleInbox}
              className={`transition-colors cursor-pointer relative flex items-center justify-center p-1.5 rounded-lg ${
                isDark
                  ? 'text-zinc-400 hover:text-white hover:bg-white/5'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-zinc-100'
              }`}
            >
              <Bell size={17} strokeWidth={2} />
              {unreadNotificationCount > 0 && (
                <span className={`absolute top-1 right-1 w-2 h-2 rounded-full ring-2 ${
                  isDark ? 'bg-white ring-[#151518]' : 'bg-zinc-900 ring-white'
                }`} />
              )}
            </button>

            {/* Popup Daftar Notifikasi di bawah ikon lonceng */}
            <InboxPopover
              isOpen={Boolean(isInboxOpen)}
              onClose={() => {
                if (onCloseInbox) onCloseInbox()
                else if (onToggleInbox) onToggleInbox()
              }}
              theme={theme}
              onUnreadCountChange={onUnreadCountChange}
            />
          </div>

          {/* KATA KUNCI: KALENDER JAM REALTIME - Pill tanggal & jam hidup real-time di header (klik ke kalender) */}
          <button
            type="button"
            onClick={() => onChangeMainView('calendar')}
            className={`flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium cursor-pointer transition-colors px-2 sm:px-2.5 py-1 rounded-xl border tabular-nums ${
              isDark
                ? 'border-white/10 bg-white/5 text-zinc-200 hover:text-white hover:bg-white/10'
                : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100'
            }`}
            title="Waktu Real-Time • Klik untuk buka kalender"
          >
            <CalendarIcon size={13} className={isDark ? 'text-zinc-400' : 'text-zinc-500'} />
            <span className="font-semibold hidden sm:inline">{formattedLiveDate}</span>
            <span className="text-[10px] text-zinc-400 font-mono tracking-tight hidden md:inline">{formattedLiveTime}</span>
          </button>

          {/* KATA KUNCI: BUTTON AVATAR PROFIL HEADER - Klik foto/inisial profil di pojok kanan untuk buka My Profile */}
          <button
            type="button"
            title="Buka Halaman Profil"
            onClick={() => onChangeMainView('profile')}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border transition-all cursor-pointer shrink-0 flex items-center justify-center ${
              isDark ? 'border-white/20 hover:ring-2 hover:ring-white/40' : 'border-gray-200 hover:ring-2 hover:ring-gray-300'
            }`}
          >
            {isNewUser ? (
              <div className="w-full h-full flex items-center justify-center font-bold text-xs bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 select-none">
                {(userName || 'U').charAt(0).toUpperCase()}
              </div>
            ) : (
              <img
                src={CURRENT_USER.avatarUrl}
                alt={userName}
                className="w-full h-full object-cover"
              />
            )}
          </button>
        </div>
      </div>

      {/* 2. SUB-BAR NAVIGASI & KONTROL PAPAN KANBAN */}
      <div
        className={`flex flex-wrap justify-between items-center gap-y-2.5 gap-x-3 border-b mt-4 sm:mt-6 pb-3 relative ${
          isDark ? 'border-white/10' : 'border-gray-100'
        }`}
      >
        {/* Kiri: Tab Aktif "Board view" & Dropdown "+ Add view" */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* KATA KUNCI: BUTTON TAB BOARD VIEW - Kembali ke tampilan utama Papan Kanban */}
          <button
            type="button"
            onClick={() => onChangeMainView('kanban')}
            className={`flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer pb-3 -mb-3 ${
              currentMainView === 'kanban'
                ? isDark
                  ? 'border-b-2 border-white text-white'
                  : 'border-b-2 border-gray-900 text-gray-900'
                : isDark
                ? 'text-zinc-400 hover:text-zinc-200'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Kanban size={15} strokeWidth={2.2} />
            <span>Board view</span>
          </button>

          {/* Dropdown "+ Add view" untuk berpindah cepat ke Kanban, Calendar, Matrix, Analytics */}
          <div className="relative" ref={addViewRef}>
            {/* KATA KUNCI: BUTTON ADD VIEW DROPDOWN - Buka menu pilihan ganti tampilan (Kanban/Calendar/Matrix/Analytics) */}
            <button
              type="button"
              onClick={() => setIsAddViewDropdownOpen((prev) => !prev)}
              className={`text-xs sm:text-sm font-medium flex items-center gap-1 cursor-pointer transition-colors pb-3 -mb-3 ${
                isDark ? 'text-zinc-400 hover:text-white' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Plus size={14} strokeWidth={2.4} />
              <span>Add view</span>
            </button>

            {isAddViewDropdownOpen && (
              <div
                className={`absolute left-0 top-10 w-52 max-w-[calc(100vw-2rem)] rounded-2xl p-1.5 shadow-2xl border z-40 animate-in fade-in zoom-in-95 duration-150 ${
                  isDark
                    ? 'bg-[#18181B] border-white/10 text-white shadow-2xl'
                    : 'bg-white border-zinc-200/90 text-zinc-900 shadow-xl'
                }`}
              >
                {/* KATA KUNCI: BUTTON VIEW KANBAN - Pilih tampilan Kanban Board */}
                <button
                  type="button"
                  onClick={() => {
                    onChangeMainView('kanban')
                    setIsAddViewDropdownOpen(false)
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentMainView === 'kanban'
                      ? isDark ? 'bg-white/10 text-white' : 'bg-zinc-100 text-zinc-900'
                      : isDark ? 'hover:bg-white/5 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <Kanban size={14} />
                  <span>Kanban Board</span>
                </button>

                {/* KATA KUNCI: BUTTON VIEW CALENDAR - Pilih tampilan Calendar Timeline */}
                <button
                  type="button"
                  onClick={() => {
                    onChangeMainView('calendar')
                    setIsAddViewDropdownOpen(false)
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentMainView === 'calendar'
                      ? isDark ? 'bg-white/10 text-white' : 'bg-zinc-100 text-zinc-900'
                      : isDark ? 'hover:bg-white/5 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <CalendarIcon size={14} />
                  <span>Calendar Timeline</span>
                </button>

                {/* KATA KUNCI: BUTTON VIEW MATRIX - Pilih tampilan Eisenhower Matrix */}
                <button
                  type="button"
                  onClick={() => {
                    onChangeMainView('matrix')
                    setIsAddViewDropdownOpen(false)
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentMainView === 'matrix'
                      ? isDark ? 'bg-white/10 text-white' : 'bg-zinc-100 text-zinc-900'
                      : isDark ? 'hover:bg-white/5 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <Sliders size={14} />
                  <span>Eisenhower Matrix</span>
                </button>

                {/* KATA KUNCI: BUTTON VIEW ANALYTICS - Pilih tampilan Activity & Analytics */}
                <button
                  type="button"
                  onClick={() => {
                    onChangeMainView('analytics')
                    setIsAddViewDropdownOpen(false)
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    currentMainView === 'analytics'
                      ? isDark ? 'bg-white/10 text-white' : 'bg-zinc-100 text-zinc-900'
                      : isDark ? 'hover:bg-white/5 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <BarChart2 size={14} />
                  <span>Activity & Analytics</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Kanan: Filter, Sort, Opsi (...), dan Tombol "New template" */}
        <div className="flex items-center gap-2.5 sm:gap-4 ml-auto">
          {/* Dropdown Filter Tugas */}
          <div className="relative" ref={filterRef}>
            {/* KATA KUNCI: BUTTON FILTER HEADER - Buka dropdown penyaring kartu Kanban */}
            <button
              type="button"
              onClick={() => setIsFilterDropdownOpen((prev) => !prev)}
              className={`text-xs sm:text-sm font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeFilter !== 'all'
                  ? isDark ? 'text-white' : 'text-zinc-950 font-bold'
                  : isDark ? 'text-zinc-200 hover:text-white' : 'text-gray-800 hover:text-gray-900'
              }`}
            >
              <span>Filter</span>
              {activeFilter !== 'all' && (
                <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-white' : 'bg-zinc-900'}`} />
              )}
            </button>

            {isFilterDropdownOpen && (
              <div
                className={`absolute right-0 top-8 w-56 max-w-[calc(100vw-2rem)] rounded-2xl p-1.5 shadow-2xl border z-40 animate-in fade-in zoom-in-95 duration-150 ${
                  isDark
                    ? 'bg-[#18181B] border-white/10 text-white shadow-2xl'
                    : 'bg-white border-zinc-200/90 text-zinc-900 shadow-xl'
                }`}
              >
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Filter Berdasarkan
                </div>
                {FILTER_OPTIONS.map((opt) => {
                  const isActive = activeFilter === opt.id

                  return (
                    /* KATA KUNCI: BUTTON OPSI FILTER - Terapkan salah satu opsi filter terpilih */
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onFilterChange?.(opt.id)
                        setIsFilterDropdownOpen(false)
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                        isActive
                          ? isDark ? 'bg-white/10 text-white font-semibold' : 'bg-zinc-100 text-zinc-950 font-semibold'
                          : isDark ? 'hover:bg-white/5 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isActive && <Check size={13} className="shrink-0 ml-2" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Dropdown Sort (Pengurutan Tugas) */}
          <div className="relative" ref={sortRef}>
            {/* KATA KUNCI: BUTTON SORT HEADER - Buka dropdown pengurutan kartu Kanban */}
            <button
              type="button"
              onClick={() => setIsSortDropdownOpen((prev) => !prev)}
              className={`text-xs sm:text-sm cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeSort !== 'default'
                  ? isDark ? 'text-white font-semibold' : 'text-zinc-950 font-semibold'
                  : isDark ? 'text-zinc-400 hover:text-white font-medium' : 'text-gray-400 hover:text-gray-600 font-medium'
              }`}
            >
              <span>Sort</span>
              {activeSort !== 'default' && (
                <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-white' : 'bg-zinc-900'}`} />
              )}
            </button>

            {isSortDropdownOpen && (
              <div
                className={`absolute right-0 top-8 w-56 rounded-2xl p-1.5 shadow-2xl border z-40 animate-in fade-in zoom-in-95 duration-150 ${
                  isDark
                    ? 'bg-[#18181B] border-white/10 text-white shadow-2xl'
                    : 'bg-white border-zinc-200/90 text-zinc-900 shadow-xl'
                }`}
              >
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Urutkan Berdasarkan
                </div>
                {SORT_OPTIONS.map((opt) => {
                  const isActive = activeSort === opt.id

                  return (
                    /* KATA KUNCI: BUTTON OPSI SORT - Terapkan salah satu metode urutan terpilih */
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onSortChange?.(opt.id)
                        setIsSortDropdownOpen(false)
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                        isActive
                          ? isDark ? 'bg-white/10 text-white font-semibold' : 'bg-zinc-100 text-zinc-950 font-semibold'
                          : isDark ? 'hover:bg-white/5 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isActive && <Check size={13} className="shrink-0 ml-2" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Tombol Bulat Opsi (...) */}
          <div className="relative" ref={optionsRef}>
            {/* KATA KUNCI: BUTTON OPSI PAPAN - Tombol titik tiga (...) untuk ekspor JSON atau reset filter */}
            <button
              type="button"
              title="Opsi Papan"
              onClick={() => setIsOptionsDropdownOpen((prev) => !prev)}
              className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                isDark
                  ? 'border-white/10 text-zinc-400 hover:text-white hover:bg-white/5'
                  : 'border-gray-200 text-gray-500 hover:text-gray-700'
              }`}
            >
              <MoreHorizontal size={14} />
            </button>

            {isOptionsDropdownOpen && (
              <div
                className={`absolute right-0 top-9 w-52 rounded-2xl p-1.5 shadow-2xl border z-40 animate-in fade-in zoom-in-95 duration-150 ${
                  isDark
                    ? 'bg-[#18181B] border-white/10 text-white shadow-2xl'
                    : 'bg-white border-zinc-200/90 text-zinc-900 shadow-xl'
                }`}
              >
                {/* KATA KUNCI: BUTTON EKSPOR JSON - Download seluruh data proyek menjadi file JSON */}
                <button
                  type="button"
                  onClick={() => {
                    onExportData?.()
                    setIsOptionsDropdownOpen(false)
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    isDark ? 'hover:bg-white/5 text-zinc-300 hover:text-white' : 'hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950'
                  }`}
                >
                  <Download size={13} />
                  <span>Ekspor Data Proyek</span>
                </button>

                {/* KATA KUNCI: BUTTON RESET FILTER - Kembalikan filter dan urutan kartu ke bawaan awal */}
                <button
                  type="button"
                  onClick={() => {
                    onFilterChange?.('all')
                    onSortChange?.('default')
                    setIsOptionsDropdownOpen(false)
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    isDark ? 'hover:bg-white/5 text-zinc-300 hover:text-white' : 'hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950'
                  }`}
                >
                  <span>Reset Filter & Urutan</span>
                </button>
              </div>
            )}
          </div>

          {/* KATA KUNCI: BUTTON NEW TEMPLATE - Tombol hitam/putih New template untuk membuka modal buat tugas */}
          <button
            type="button"
            onClick={onOpenCreateEvent}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs transition-all cursor-pointer shadow-xs font-semibold shrink-0 ${
              isDark
                ? 'bg-white text-zinc-950 hover:bg-zinc-200 active:scale-95'
                : 'bg-[#1C1D22] text-white hover:bg-black active:scale-95'
            }`}
          >
            New template
          </button>
        </div>
      </div>
    </header>
  )
}
