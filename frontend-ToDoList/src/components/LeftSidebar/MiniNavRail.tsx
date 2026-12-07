/**
 * ============================================================================
 * BAR NAVIGASI IKON PALING KIRI (MINI NAVIGATION RAIL)
 * ============================================================================
 * File: frontend-ToDoList/src/components/LeftSidebar/MiniNavRail.tsx
 * Fungsi Utama:
 * Menampilkan bar navigasi utama yang responsif:
 * - Tablet & Desktop (md+): kolom vertikal hitam di sisi kiri (lebar 68px).
 * - Mobile (< md): bilah navigasi bawah (bottom bar) horizontal penuh.
 * ============================================================================
 */
import React from 'react'
import {
  LayoutGrid,
  User,
  Calendar,
  BarChart2,
  CloudUpload,
  Map,
  Sliders,
  LogOut,
  MoreHorizontal,
} from 'lucide-react'
import type { MainViewMode } from '../../types'

interface MiniNavRailProps {
  currentView: MainViewMode
  onChangeView: (view: MainViewMode) => void
  onOpenCommandPalette?: () => void
  onToggleInbox?: () => void
  isInboxActive?: boolean
  onLogout?: () => void
}

export const MiniNavRail: React.FC<MiniNavRailProps> = ({
  currentView,
  onChangeView,
  onLogout,
}) => {
  const navItems: {
    id: MainViewMode
    title: string
    Icon: React.ComponentType<{ size?: number; strokeWidth?: number }>
    active: boolean
    keyword: string
  }[] = [
    {
      id: 'kanban',
      title: 'Board View',
      Icon: LayoutGrid,
      active: currentView === 'kanban',
      keyword: 'BUTTON NAVIGASI BOARD VIEW',
    },
    {
      id: 'profile',
      title: 'My Profile',
      Icon: User,
      active: currentView === 'profile',
      keyword: 'BUTTON NAVIGASI PROFILE',
    },
    {
      id: 'calendar',
      title: 'Calendar Schedule',
      Icon: Calendar,
      active: currentView === 'calendar',
      keyword: 'BUTTON NAVIGASI CALENDAR',
    },
    {
      id: 'matrix',
      title: 'Analytics & Activity Matrix',
      Icon: BarChart2,
      active: currentView === 'matrix' || currentView === 'analytics',
      keyword: 'BUTTON NAVIGASI MATRIX ANALYTICS',
    },
    {
      id: 'cloud',
      title: 'Cloud Sync & Backup',
      Icon: CloudUpload,
      active: currentView === 'cloud',
      keyword: 'BUTTON NAVIGASI CLOUD SYNC',
    },
    {
      id: 'roadmap',
      title: 'Roadmap & Projects',
      Icon: Map,
      active: currentView === 'roadmap',
      keyword: 'BUTTON NAVIGASI ROADMAP',
    },
    {
      id: 'settings',
      title: 'Preferences & Settings',
      Icon: Sliders,
      active: currentView === 'settings',
      keyword: 'BUTTON NAVIGASI SETTINGS',
    },
  ]

  return (
    <aside
      className="fixed bottom-0 inset-x-0 h-14 px-2 border-t border-white/10 bg-[#1C1D22] flex flex-row items-center justify-around z-40 select-none md:static md:w-[68px] md:h-full md:flex-col md:py-6 md:px-0 md:justify-between md:border-t-0 md:shrink-0 md:z-30"
      aria-label="Left Icon Rail"
    >
      {/* Bagian Atas (Desktop & Tablet): Ikon Titik Tiga (...) & Logo Kubus 3D + 7 Navigasi Utama */}
      <div className="flex flex-row md:flex-col items-center justify-around md:justify-start w-full gap-0.5 md:gap-5">
        {/* Dekorasi kontrol jendela titik tiga (khusus md+) */}
        <div className="hidden md:flex items-center gap-1 text-gray-500 hover:text-gray-300 cursor-pointer transition-colors">
          <MoreHorizontal size={15} />
        </div>

        {/* KATA KUNCI: BUTTON LOGO KUBUS - Klik logo kubus 3D di kiri atas untuk kembali ke Papan Kanban */}
        <button
          type="button"
          onClick={() => onChangeView('kanban')}
          aria-label="Logo 3D Cube"
          className="hidden md:flex w-10 h-10 items-center justify-center cursor-pointer transition-transform hover:scale-105"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white drop-shadow-sm"
          >
            <path d="M12 2L20.5 7L12 12L3.5 7L12 2Z" fill="white" fillOpacity="0.95" />
            <path d="M3.5 7.5L11.5 12.2V21.5L3.5 16.5V7.5Z" fill="white" fillOpacity="0.65" />
            <path d="M12.5 12.2L20.5 7.5V16.5L12.5 21.5V12.2Z" fill="white" fillOpacity="0.8" />
          </svg>
        </button>

        <div className="hidden md:block w-6 h-[1px] bg-white/10 my-0.5" />

        {/* Navigasi Utama: Horizontal di Mobile, Vertikal di Tablet/Desktop */}
        <div className="flex flex-row md:flex-col items-center justify-around md:justify-center w-full md:w-auto gap-0.5 sm:gap-2 md:gap-3">
          {navItems.map(({ id, title, Icon, active, keyword }) => (
            /* KATA KUNCI: ${keyword} */
            <button
              key={id}
              type="button"
              title={title}
              aria-label={title}
              data-keyword={keyword}
              onClick={() => onChangeView(id)}
              className={`w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 flex items-center justify-center rounded-xl md:rounded-2xl transition-all cursor-pointer shrink-0 ${
                active
                  ? 'bg-[#2E3036] text-white shadow-xs'
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={18} strokeWidth={2} />
            </button>
          ))}

          {/* Tombol Logout khusus baris bawah mobile (< md) */}
          <button
            type="button"
            title="Sign Out / Keluar Akun"
            aria-label="Sign Out"
            onClick={onLogout ? onLogout : () => onChangeView('auth')}
            className="md:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer shrink-0"
          >
            <LogOut size={17} strokeWidth={2} className="rotate-180" />
          </button>
        </div>
      </div>

      {/* Bagian Bawah (Tablet & Desktop md+): Tombol Logout */}
      <div className="hidden md:flex flex-col items-center">
        {/* KATA KUNCI: BUTTON LOGOUT RAIL - Keluar dari akun dengan animasi loading lalu kembali ke halaman Login */}
        <button
          type="button"
          title="Sign Out / Keluar Akun"
          onClick={onLogout ? onLogout : () => onChangeView('auth')}
          className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer group"
        >
          <LogOut size={18} strokeWidth={2} className="rotate-180 group-hover:scale-110 transition-transform" />
        </button>
      </div>
    </aside>
  )
}
