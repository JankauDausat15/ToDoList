/**
 * ============================================================================
 * MODAL PENCARIAN & MENU PERINTAH CEPAT (COMMAND PALETTE ⌘K)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Overlays/CommandPalette.tsx
 * Fungsi Utama:
 * Modal navigasi cepat ala macOS Spotlight / Linear (dipicu lewat Ctrl+K, ⌘K,
 * ikon kaca pembesar di header, atau tombol bulat ⌘ di kanan bawah).
 * ============================================================================
 */
import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  Search,
  Calendar,
  PlusCircle,
  X,
  Bell,
  User,
  Sliders,
  Command,
  LayoutGrid,
  BarChart2,
  Moon,
  Sun,
  Shield,
} from 'lucide-react'
import type { AppTheme, MainViewMode } from '../../types'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onSelectToday: () => void
  onAddQuickTodo: () => void
  onOpenCreateEvent: () => void
  onOpenInbox: () => void
  onOpenProfile: () => void
  onOpenAuth?: () => void
  onOpenView?: (view: MainViewMode) => void
  onToggleTheme?: () => void
  theme?: AppTheme
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectToday,
  onAddQuickTodo,
  onOpenCreateEvent,
  onOpenInbox,
  onOpenProfile,
  onOpenAuth,
  onOpenView,
  onToggleTheme,
  theme = 'light',
}) => {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const isDark = theme === 'dark'

  const actions = useMemo(() => [
    {
      id: 'kanban-board',
      title: 'Buka Kanban Board & Semua Tugas',
      category: 'Navigasi',
      shortcut: 'B',
      icon: <LayoutGrid size={15} />,
      action: () => {
        if (onOpenView) onOpenView('kanban')
        onClose()
      },
    },
    {
      id: 'calendar-view',
      title: 'Buka Kalender & Timeline Jadwal',
      category: 'Navigasi',
      shortcut: 'C',
      icon: <Calendar size={15} />,
      action: () => {
        if (onOpenView) onOpenView('calendar')
        onClose()
      },
    },
    {
      id: 'today',
      title: 'Pergi ke Hari Ini (19 May 2022)',
      category: 'Navigasi',
      shortcut: 'T',
      icon: <Calendar size={15} />,
      action: () => {
        onSelectToday()
        onClose()
      },
    },
    {
      id: 'new-event',
      title: 'Buat Jadwal / Event Baru di Kalender',
      category: 'Kalender',
      shortcut: 'E',
      icon: <Calendar size={15} />,
      action: () => {
        onOpenCreateEvent()
        onClose()
      },
    },
    {
      id: 'matrix-view',
      title: 'Buka Matriks Prioritas (Eisenhower Matrix)',
      category: 'Prioritas',
      shortcut: 'M',
      icon: <Sliders size={15} />,
      action: () => {
        if (onOpenView) onOpenView('matrix')
        onClose()
      },
    },
    {
      id: 'analytics-view',
      title: 'Lihat Analitik & My Activity Widget',
      category: 'Analitik',
      shortcut: 'A',
      icon: <BarChart2 size={15} />,
      action: () => {
        if (onOpenView) onOpenView('analytics')
        onClose()
      },
    },
    {
      id: 'new-task',
      title: 'Tambah Tugas Baru ke Kanban Board',
      category: 'Tugas',
      shortcut: 'N',
      icon: <PlusCircle size={15} />,
      action: () => {
        onAddQuickTodo()
        onClose()
      },
    },
    {
      id: 'inbox',
      title: 'Buka Notifikasi & Inbox Masuk',
      category: 'Aktivitas',
      shortcut: 'I',
      icon: <Bell size={15} />,
      action: () => {
        onOpenInbox()
        onClose()
      },
    },
    {
      id: 'profile',
      title: 'Buka Halaman Profil (Vincent)',
      category: 'Akun',
      shortcut: 'P',
      icon: <User size={15} />,
      action: () => {
        onOpenProfile()
        onClose()
      },
    },
    {
      id: 'toggle-theme',
      title: isDark ? 'Beralih ke Mode Terang (Light Mode)' : 'Beralih ke Mode Gelap (Dark Mode)',
      category: 'Tampilan',
      shortcut: 'D',
      icon: isDark ? <Sun size={15} /> : <Moon size={15} />,
      action: () => {
        if (onToggleTheme) onToggleTheme()
        onClose()
      },
    },
    {
      id: 'auth-landing',
      title: 'Halaman Sign In / Sign Up (Celestial Orbit)',
      category: 'Akun',
      shortcut: 'L',
      icon: <Shield size={15} />,
      action: () => {
        if (onOpenAuth) onOpenAuth()
        onClose()
      },
    },
  ], [isDark, onClose, onOpenAuth, onOpenInbox, onOpenProfile, onOpenView, onToggleTheme, onAddQuickTodo, onSelectToday, onOpenCreateEvent])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
    )
  }, [actions, query])

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isOpen) onClose()
        return
      }
      if (!isOpen) return

      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, filtered, selectedIndex])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 bg-black/50 dark:bg-black/75 backdrop-blur-xs select-none transition-all"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl border transition-all animate-in fade-in zoom-in-95 duration-150 font-sans antialiased ${
          isDark
            ? 'bg-[#18181B] border-white/10 text-white shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)]'
            : 'bg-white border-zinc-200/90 text-zinc-900 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.15)]'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Workspace Command Palette"
        onClick={(e) => e.stopPropagation()}
      >
        {/* KATA KUNCI: INPUT SEARCH COMMAND PALETTE - Ketik perintah, proyek, atau fitur cepat (Ctrl+K) */}
        <div
          className={`flex items-center px-4 py-3.5 border-b gap-3 transition-colors ${
            isDark ? 'border-white/5' : 'border-zinc-100'
          }`}
        >
          <Search
            size={18}
            className={`shrink-0 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}
          />
          <input
            ref={inputRef}
            type="text"
            placeholder="Ketik perintah, nama proyek, atau cari fitur..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`flex-1 bg-transparent text-[14px] font-sans antialiased focus:outline-hidden ${
              isDark
                ? 'text-white placeholder-zinc-500'
                : 'text-zinc-900 placeholder-zinc-400'
            }`}
          />
          {/* KATA KUNCI: BUTTON TUTUP COMMAND PALETTE - Tombol ESC / X menutup Command Palette */}
          <button
            type="button"
            onClick={onClose}
            title="Tutup (ESC)"
            className={`flex items-center gap-1 text-[11px] font-mono px-2 py-1 rounded-md transition-colors cursor-pointer ${
              isDark
                ? 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 border border-white/5'
                : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/80 border border-zinc-200/60'
            }`}
          >
            <span>ESC</span>
            <X size={12} strokeWidth={2.4} />
          </button>
        </div>

        {/* Action / Command List */}
        <div className="p-2 max-h-84 overflow-y-auto no-scrollbar space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className={`text-xs font-medium ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Tidak ada perintah ditemukan untuk "{query}"
              </p>
              <p className={`text-[11px] ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>
                Coba cari "tugas", "kalender", "matrix", "analitik", atau "ai"
              </p>
            </div>
          ) : (
            filtered.map((act, idx) => {
              const isSelected = selectedIndex === idx

              return (
                /* KATA KUNCI: BUTTON AKSI COMMAND PALETTE - Item baris hasil pencarian yang menjalankan perintah saat diklik */
                <div
                  key={act.id}
                  onClick={act.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all cursor-pointer group ${
                    isSelected
                      ? isDark
                        ? 'bg-white/10 text-white border-white/10'
                        : 'bg-zinc-100 text-zinc-900 border-zinc-200/80'
                      : isDark
                      ? 'bg-transparent text-zinc-300 hover:bg-white/5 hover:text-white border-transparent'
                      : 'bg-transparent text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Monochrome Icon Badge */}
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? isDark
                            ? 'bg-white text-zinc-950 font-bold shadow-xs'
                            : 'bg-zinc-900 text-white font-bold shadow-xs'
                          : isDark
                          ? 'bg-white/5 text-zinc-300 border border-white/5 group-hover:bg-white group-hover:text-zinc-950'
                          : 'bg-zinc-100 text-zinc-700 border border-zinc-200/60 group-hover:bg-zinc-900 group-hover:text-white'
                      }`}
                    >
                      {act.icon}
                    </div>

                    <div className="min-w-0">
                      <span
                        className={`text-[13px] font-semibold block truncate tracking-tight ${
                          isSelected
                            ? isDark
                              ? 'text-white'
                              : 'text-zinc-950'
                            : isDark
                            ? 'text-zinc-200 group-hover:text-white'
                            : 'text-zinc-800 group-hover:text-zinc-950'
                        }`}
                      >
                        {act.title}
                      </span>
                      <span
                        className={`text-[10px] font-medium block truncate ${
                          isDark ? 'text-zinc-500' : 'text-zinc-400'
                        }`}
                      >
                        {act.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    {act.shortcut && (
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-semibold border tabular-nums ${
                          isDark
                            ? 'bg-zinc-800 text-zinc-300 border-zinc-700'
                            : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                        }`}
                      >
                        {act.shortcut}
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-mono transition-opacity ${
                        isSelected
                          ? 'opacity-100'
                          : 'opacity-40 group-hover:opacity-100'
                      } ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}
                    >
                      ↵
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div
          className={`px-4 py-2.5 border-t flex items-center justify-between text-[11px] transition-colors ${
            isDark
              ? 'bg-[#141416] border-white/5 text-zinc-400'
              : 'bg-zinc-50/90 border-zinc-100 text-zinc-500'
          }`}
        >
          <div className="flex items-center gap-2">
            <Command
              size={13}
              className={isDark ? 'text-zinc-300' : 'text-zinc-700'}
            />
            <span className="font-medium tracking-tight">
              Projects & Workflow System
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px]">
            <span className="flex items-center gap-1">
              <kbd
                className={`px-1.5 py-0.5 rounded font-mono font-semibold ${
                  isDark
                    ? 'bg-white/10 text-zinc-300'
                    : 'bg-zinc-200/80 text-zinc-700'
                }`}
              >
                ↑↓
              </kbd>
              <span>navigasi</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd
                className={`px-1.5 py-0.5 rounded font-mono font-semibold ${
                  isDark
                    ? 'bg-white/10 text-zinc-300'
                    : 'bg-zinc-200/80 text-zinc-700'
                }`}
              >
                ↵
              </kbd>
              <span>pilih</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd
                className={`px-1.5 py-0.5 rounded font-mono font-semibold ${
                  isDark
                    ? 'bg-white/10 text-zinc-300'
                    : 'bg-zinc-200/80 text-zinc-700'
                }`}
              >
                ESC
              </kbd>
              <span>tutup</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
