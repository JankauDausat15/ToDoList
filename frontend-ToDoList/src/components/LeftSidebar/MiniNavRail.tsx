/**
 * ============================================================================
 * BAR NAVIGASI IKON PALING KIRI (MINI NAVIGATION RAIL)
 * ============================================================================
 * File: frontend-ToDoList/src/components/LeftSidebar/MiniNavRail.tsx
 * Fungsi Utama:
 * Menampilkan kolom ikon hitam vertikal di paling kiri aplikasi (lebar 68px).
 * Berisi 7 tombol utama berpindah halaman + tombol Logout di bagian paling bawah.
 *
 * Panduan Cepat Ubah (Jika Diminta Guru/Asesor):
 * - Ubah warna background bar kiri: cari class `bg-[#1C1D22]` pada tag `<aside>`.
 * - Tambah/kurangi ikon menu: edit bagian "Center Nav: 7 Icons" dan tipe `MainViewMode` di `types.ts`.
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
  return (
    <aside
      className="w-[68px] bg-[#1C1D22] flex flex-col items-center py-6 justify-between h-full shrink-0 select-none z-30"
      aria-label="Left Icon Rail"
    >
      {/* Bagian Atas: Ikon Titik Tiga (...) & Logo Kubus 3D */}
      <div className="flex flex-col items-center w-full gap-5">
        {/* Dekorasi kontrol jendela titik tiga */}
        <div className="flex items-center gap-1 text-gray-500 hover:text-gray-300 cursor-pointer transition-colors">
          <MoreHorizontal size={15} />
        </div>

        {/* KATA KUNCI: BUTTON LOGO KUBUS - Klik logo kubus 3D di kiri atas untuk kembali ke Papan Kanban */}
        <button
          type="button"
          onClick={() => onChangeView('kanban')}
          aria-label="Logo 3D Cube"
          className="w-10 h-10 flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white drop-shadow-sm"
          >
            {/* Sisi Atas Kubus */}
            <path
              d="M12 2L20.5 7L12 12L3.5 7L12 2Z"
              fill="white"
              fillOpacity="0.95"
            />
            {/* Sisi Kiri Kubus */}
            <path
              d="M3.5 7.5L11.5 12.2V21.5L3.5 16.5V7.5Z"
              fill="white"
              fillOpacity="0.65"
            />
            {/* Sisi Kanan Kubus */}
            <path
              d="M12.5 12.2L20.5 7.5V16.5L12.5 21.5V12.2Z"
              fill="white"
              fillOpacity="0.8"
            />
          </svg>
        </button>

        <div className="w-6 h-[1px] bg-white/10 my-0.5" />

        {/* Navigasi Tengah: 7 Tombol Ikon Menu Utama */}
        <div className="flex flex-col items-center gap-3">
          {/* KATA KUNCI: BUTTON NAVIGASI BOARD VIEW - Pindah ke halaman utama Papan Kanban */}
          <button
            type="button"
            title="Board View"
            onClick={() => onChangeView('kanban')}
            className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all cursor-pointer ${
              currentView === 'kanban'
                ? 'bg-[#2E3036] text-white shadow-xs'
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutGrid size={19} strokeWidth={2} />
          </button>

          {/* KATA KUNCI: BUTTON NAVIGASI PROFILE - Pindah ke halaman Profil Pengguna */}
          <button
            type="button"
            title="My Profile"
            onClick={() => onChangeView('profile')}
            className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all cursor-pointer ${
              currentView === 'profile'
                ? 'bg-[#2E3036] text-white shadow-xs'
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <User size={19} strokeWidth={2} />
          </button>

          {/* KATA KUNCI: BUTTON NAVIGASI CALENDAR - Pindah ke halaman Kalender Bulanan */}
          <button
            type="button"
            title="Calendar Schedule"
            onClick={() => onChangeView('calendar')}
            className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all cursor-pointer ${
              currentView === 'calendar'
                ? 'bg-[#2E3036] text-white shadow-xs'
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <Calendar size={19} strokeWidth={2} />
          </button>

          {/* KATA KUNCI: BUTTON NAVIGASI MATRIX ANALYTICS - Pindah ke halaman Eisenhower Matrix & Grafik Aktivitas */}
          <button
            type="button"
            title="Analytics & Activity Matrix"
            onClick={() => onChangeView('matrix')}
            className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all cursor-pointer ${
              currentView === 'matrix' || currentView === 'analytics'
                ? 'bg-[#2E3036] text-white shadow-xs'
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <BarChart2 size={19} strokeWidth={2} />
          </button>

          {/* KATA KUNCI: BUTTON NAVIGASI CLOUD SYNC - Pindah ke halaman Status Sinkronisasi Cloud & Backup */}
          <button
            type="button"
            title="Cloud Sync & Backup"
            onClick={() => onChangeView('cloud')}
            className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all cursor-pointer ${
              currentView === 'cloud'
                ? 'bg-[#2E3036] text-white shadow-xs'
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <CloudUpload size={19} strokeWidth={2} />
          </button>

          {/* KATA KUNCI: BUTTON NAVIGASI ROADMAP - Pindah ke halaman Target & Milestone Proyek */}
          <button
            type="button"
            title="Roadmap & Projects"
            onClick={() => onChangeView('roadmap')}
            className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all cursor-pointer ${
              currentView === 'roadmap'
                ? 'bg-[#2E3036] text-white shadow-xs'
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <Map size={19} strokeWidth={2} />
          </button>

          {/* KATA KUNCI: BUTTON NAVIGASI SETTINGS - Pindah ke halaman Pengaturan Tema & Keamanan */}
          <button
            type="button"
            title="Preferences & Settings"
            onClick={() => onChangeView('settings')}
            className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all cursor-pointer ${
              currentView === 'settings'
                ? 'bg-[#2E3036] text-white shadow-xs'
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sliders size={19} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Bagian Bawah: Tombol Logout */}
      <div className="flex flex-col items-center">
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
