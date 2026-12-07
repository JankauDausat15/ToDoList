/**
 * ============================================================================
 * POPUP KOTAK MASUK & NOTIFIKASI (INBOX POPOVER)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Overlays/InboxPopover.tsx
 * Fungsi Utama:
 * Muncul tepat di bawah ikon lonceng (Bell) di header atas saat diklik.
 * Menampilkan daftar notifikasi terbaru, tombol tandai sudah dibaca, dan hapus.
 * ============================================================================
 */
import React, { useState } from 'react'
import { Bell, CheckCheck, X, FileText, Video, AlertCircle, BookOpen, Trash2 } from 'lucide-react'
import type { AppTheme } from '../../types'

interface InboxPopoverProps {
  isOpen: boolean
  onClose: () => void
  theme?: AppTheme
  onUnreadCountChange?: (count: number) => void
}

interface NotificationItem {
  id: string
  title: string
  desc: string
  time: string
  icon: React.ElementType
  unread: boolean
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Design System Update',
    desc: 'Oreo website project v2.4 telah disetujui klien',
    time: '15m lalu',
    icon: FileText,
    unread: true,
  },
  {
    id: 'n2',
    title: 'Sync Tim UI/UX',
    desc: 'Sarah Amanda membagikan tautan review wireframe',
    time: '35m lalu',
    icon: Video,
    unread: true,
  },
  {
    id: 'n3',
    title: 'Pengingat Sprint Deadline',
    desc: 'Mobile UI Flow & Prototypes jatuh tempo lusa',
    time: '2j lalu',
    icon: AlertCircle,
    unread: false,
  },
  {
    id: 'n4',
    title: 'Arsip Aset Desain',
    desc: 'Paket ikon 3D telah diunggah ke cloud workspace',
    time: 'Kemarin',
    icon: BookOpen,
    unread: false,
  },
]

export const InboxPopover: React.FC<InboxPopoverProps> = ({
  isOpen,
  onClose,
  theme = 'light',
  onUnreadCountChange,
}) => {
  const isDark = theme === 'dark'
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS)

  const unreadCount = items.filter((i) => i.unread).length

  const handleToggleRead = (id: string) => {
    setItems((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, unread: !item.unread } : item
      )
      const count = updated.filter((i) => i.unread).length
      onUnreadCountChange?.(count)
      return updated
    })
  }

  const handleMarkAllRead = () => {
    setItems((prev) => {
      const updated = prev.map((item) => ({ ...item, unread: false }))
      onUnreadCountChange?.(0)
      return updated
    })
  }

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setItems((prev) => {
      const updated = prev.filter((item) => item.id !== id)
      const count = updated.filter((i) => i.unread).length
      onUnreadCountChange?.(count)
      return updated
    })
  }

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-label="Workspace Notifications"
      className={`absolute right-0 sm:-right-24 top-10 w-[min(330px,calc(100vw-2rem))] rounded-2xl p-4 shadow-2xl z-50 select-none font-sans antialiased border transition-all animate-in fade-in zoom-in-95 duration-150 ${
        isDark
          ? 'bg-[#18181B] border-white/10 text-white shadow-[0_20px_50px_rgba(0,0,0,0.8)]'
          : 'bg-white border-zinc-200/90 text-zinc-900 shadow-xl'
      }`}
    >
      {/* Header */}
      <div className={`flex items-center justify-between pb-3 border-b ${
        isDark ? 'border-white/10' : 'border-zinc-100'
      }`}>
        <div className="flex items-center gap-2">
          <Bell size={15} className={isDark ? 'text-white' : 'text-zinc-900'} />
          <h3 className={`text-[13px] font-bold tracking-tight ${
            isDark ? 'text-white' : 'text-zinc-900'
          }`}>
            Notifikasi & Inbox
          </h3>
          {unreadCount > 0 ? (
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold tabular-nums transition-all ${
              isDark ? 'bg-white text-zinc-950' : 'bg-zinc-900 text-white'
            }`}>
              {unreadCount} baru
            </span>
          ) : (
            <span className="text-[10px] text-zinc-400 font-medium">Semua dibaca</span>
          )}
        </div>

        {/* KATA KUNCI: BUTTON TUTUP NOTIFIKASI - Tombol silang (X) menutup popup lonceng notifikasi */}
        <button
          type="button"
          onClick={onClose}
          className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isDark
              ? 'text-zinc-400 hover:text-white hover:bg-white/10'
              : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'
          }`}
        >
          <X size={13} strokeWidth={2.4} />
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-2 mt-3 max-h-72 overflow-y-auto no-scrollbar pr-0.5">
        {items.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-400">
            Tidak ada notifikasi
          </div>
        ) : (
          items.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.id}
                onClick={() => handleToggleRead(item.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer group relative ${
                  item.unread
                    ? isDark
                      ? 'bg-zinc-900/90 border-white/10 hover:border-white/20'
                      : 'bg-zinc-50/80 border-zinc-200/70 hover:border-zinc-300'
                    : isDark
                    ? 'bg-transparent border-transparent hover:bg-white/5 opacity-60'
                    : 'bg-transparent border-transparent hover:bg-zinc-100/60 opacity-60'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    isDark ? 'bg-white/5 text-zinc-300' : 'bg-zinc-100 text-zinc-700'
                  }`}>
                    <Icon size={14} />
                  </div>

                  <div className="flex-1 min-w-0 pr-6">
                    <div className="flex items-center justify-between">
                      <h4 className={`text-[12px] font-semibold truncate ${
                        isDark ? 'text-zinc-100' : 'text-zinc-900'
                      }`}>
                        {item.title}
                      </h4>
                      <span className="text-[10px] text-zinc-400 whitespace-nowrap ml-1 tabular-nums">
                        {item.time}
                      </span>
                    </div>
                    <p className={`text-[11px] leading-snug mt-0.5 ${
                      isDark ? 'text-zinc-400' : 'text-zinc-500'
                    }`}>
                      {item.desc}
                    </p>
                  </div>

                  {/* KATA KUNCI: BUTTON HAPUS SATU NOTIFIKASI - Ikon tong sampah untuk hapus 1 item notifikasi */}
                  <button
                    type="button"
                    title="Hapus Notifikasi"
                    onClick={(e) => handleDeleteItem(item.id, e)}
                    className="absolute right-2 top-2.5 opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-zinc-700 dark:hover:text-white p-1 rounded-md transition-all cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer Popover Notifikasi */}
      <div className={`pt-3 mt-2 border-t flex items-center justify-between ${
        isDark ? 'border-white/10' : 'border-zinc-100'
      }`}>
        {/* KATA KUNCI: BUTTON TANDAI DIBACA SEMUA - Tandai semua notifikasi menjadi sudah dibaca */}
        <button
          type="button"
          onClick={handleMarkAllRead}
          className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
            isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <CheckCheck size={14} />
          <span>Tandai semua telah dibaca</span>
        </button>

        {items.length > 0 && (
          /* KATA KUNCI: BUTTON BERSIHKAN NOTIFIKASI - Kosongkan seluruh daftar notifikasi */
          <button
            type="button"
            onClick={() => {
              setItems([])
              onUnreadCountChange?.(0)
            }}
            className="text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
          >
            Bersihkan
          </button>
        )}
      </div>
    </div>
  )
}
