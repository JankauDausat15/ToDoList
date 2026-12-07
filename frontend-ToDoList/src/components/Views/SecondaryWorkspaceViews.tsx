/**
 * ============================================================================
 * HALAMAN SEKUNDER WORKSPACE (CLOUD SYNC, ROADMAP, & SETTINGS)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Views/SecondaryWorkspaceViews.tsx
 * Fungsi Utama:
 * Berisi 3 komponen halaman yang diakses dari MiniNavRail kiri:
 * 1. `CloudSyncView`: Status sinkronisasi cloud, tombol "Sync Now", & info penyimpanan.
 * 2. `RoadmapView`: Timeline target & milestone kuartalan (PSAJ, PKL, UKK).
 * 3. `SettingsView`: Pengaturan tema aplikasi (Light/Dark), notifikasi, dan keamanan.
 * ============================================================================
 */
import React, { useState } from 'react'
import {
  Cloud,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Sliders,
  Bell,
  Lock,
  ChevronRight,
  Shield,
  Laptop,
} from 'lucide-react'
import type { AppTheme } from '../../types'

// 1. Cloud Sync View
export const CloudSyncView: React.FC<{ theme?: AppTheme; isNewUser?: boolean }> = ({ theme = 'light', isNewUser = false }) => {
  const isDark = theme === 'dark'
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastSync, setLastSync] = useState('Just now')

  const handleSync = () => {
    setIsSyncing(true)
    setTimeout(() => {
      setIsSyncing(false)
      setLastSync('Just now')
    }, 1200)
  }

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-8 select-none transition-colors ${
        isDark ? 'bg-[#151518] text-white' : 'bg-[#FAFAFA] text-gray-900'
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-white/5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Cloud Sync &amp; Backup
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Real-time synchronization across devices and cloud backup
            </p>
          </div>

          {/* KATA KUNCI: BUTTON SYNC NOW - Tombol Sync Now di halaman Cloud Sync & Backup */}
          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing}
            className="self-start sm:self-auto bg-[#1C1D22] text-white hover:bg-black px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
          >
            <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>

        {/* Sync Status Banner */}
        <div
          className={`p-4 sm:p-6 rounded-2xl border transition-all flex items-center justify-between ${
            isDark
              ? 'bg-[#18181B] border-white/10 shadow-sm'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Cloud size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span>Everything is up to date</span>
                <CheckCircle2 size={16} className="text-emerald-500" />
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Last synced: {lastSync} • {isNewUser ? '0 tasks & 0 schedules' : '11 tasks & 4 schedules'} secured in encrypted storage
              </p>
            </div>
          </div>
        </div>

        {/* Storage & Connected Devices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div
            className={`p-6 rounded-2xl border ${
              isDark ? 'bg-[#18181B] border-white/10' : 'bg-white border-gray-100'
            }`}
          >
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
              Storage Usage
            </h4>
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>{isNewUser ? '0 MB of 5 GB used' : '12.4 MB of 5 GB used'}</span>
              <span className="font-bold text-gray-900 dark:text-white">{isNewUser ? '0%' : '0.2%'}</span>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1C1D22] dark:bg-white rounded-full transition-all duration-300"
                style={{ width: isNewUser ? '0%' : '2%' }}
              />
            </div>
          </div>

          <div
            className={`p-6 rounded-2xl border ${
              isDark ? 'bg-[#18181B] border-white/10' : 'bg-white border-gray-100'
            }`}
          >
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
              Connected Devices
            </h4>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <Laptop size={16} className="text-gray-400" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">MacBook Pro 16" (This Device)</p>
                  <p className="text-[10px] text-gray-400">Active now</p>
                </div>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// 2. Roadmap View
export const RoadmapView: React.FC<{ theme?: AppTheme; isNewUser?: boolean }> = ({ theme = 'light', isNewUser = false }) => {
  const isDark = theme === 'dark'

  // Roadmap for Muhammad Jankau Dausat Al Amin (PSAJ, PKL, UKK 2026-2027)
  const ISAT_MILESTONES = [
    { title: 'Pelaksanaan & Monitoring PKL Industri Mitra', quarter: 'Q4 2026', progress: 60, status: 'In Progress' },
    { title: 'Simulasi CBT Teori PSAJ & Uji Coba Pra-UKK', quarter: 'Q1 2027', progress: 30, status: 'In Progress' },
    { title: 'Pelaksanaan UKK Mandiri bersama Asesor BNSP', quarter: 'Q1 2027', progress: 10, status: 'Planned' },
    { title: 'Pelaksanaan PSAJ Utama & Pleno Kelulusan', quarter: 'Q1 2027', progress: 0, status: 'Upcoming' },
  ]

  const milestones = isNewUser ? [] : ISAT_MILESTONES

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-8 select-none transition-colors ${
        isDark ? 'bg-[#151518] text-white' : 'bg-[#FAFAFA] text-gray-900'
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        <div className="pb-2 border-b border-gray-100 dark:border-white/5">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Project Roadmap
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Quarterly goals and major product development milestones
          </p>
        </div>

        {milestones.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border-2 border-dashed border-zinc-200 dark:border-white/10 flex flex-col items-center justify-center p-6">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Belum ada roadmap proyek aktif
            </p>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm">
              Roadmap akan otomatis tersusun saat Anda menambahkan target kuartal dan kegiatan baru.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {milestones.map((m, idx) => (
              <div
                key={idx}
                className={`p-6 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isDark ? 'bg-[#18181B] border-white/10' : 'bg-white border-gray-100 shadow-xs'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/10 flex items-center justify-center font-bold text-xs text-zinc-900 dark:text-white">
                    {m.quarter}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {m.title}
                    </h4>
                    <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                      <MapPin size={12} /> {m.status} • {m.progress}% complete
                    </p>
                  </div>
                </div>

                <div className="w-full md:w-48">
                  <div className="w-full h-1.5 bg-zinc-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${m.progress}%` }}
                      className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// 3. Settings View
export const SettingsView: React.FC<{ theme?: AppTheme; onToggleTheme?: () => void }> = ({
  theme = 'light',
  onToggleTheme,
}) => {
  const isDark = theme === 'dark'

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-8 select-none transition-colors ${
        isDark ? 'bg-[#151518] text-white' : 'bg-[#FAFAFA] text-gray-900'
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        <div className="pb-2 border-b border-gray-100 dark:border-white/5">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Preferences &amp; Settings
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Configure application theme, notifications, and security
          </p>
        </div>

        <div className="space-y-4">
          {/* KATA KUNCI: BUTTON TOGGLE TEMA SETTINGS - Kartu Appearance di Settings untuk ganti Mode Terang/Gelap */}
          <div
            onClick={onToggleTheme}
            className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
              isDark ? 'bg-[#18181B] border-white/10' : 'bg-white border-gray-100 hover:border-gray-200 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-700 dark:text-white">
                <Sliders size={16} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">Appearance</h4>
                <p className="text-xs text-gray-400 mt-0.5">Currently using {isDark ? 'Dark Mode' : 'Light Mode'}</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-white">
              Toggle Theme
            </span>
          </div>

          {/* Notifications setting */}
          <div
            className={`p-5 rounded-2xl border flex items-center justify-between ${
              isDark ? 'bg-[#18181B] border-white/10' : 'bg-white border-gray-100 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-700 dark:text-white">
                <Bell size={16} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">Notifications & Alerts</h4>
                <p className="text-xs text-gray-400 mt-0.5">Remind 15 minutes before deadline</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-400" />
          </div>

          {/* Privacy & Security */}
          <div
            className={`p-5 rounded-2xl border flex items-center justify-between ${
              isDark ? 'bg-[#18181B] border-white/10' : 'bg-white border-gray-100 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-700 dark:text-white">
                <Lock size={16} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">Privacy & Security</h4>
                <p className="text-xs text-gray-400 mt-0.5">End-to-end encrypted storage enabled</p>
              </div>
            </div>
            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
              <Shield size={12} /> Protected
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
