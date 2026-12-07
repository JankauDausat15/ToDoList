import React from 'react'
import { X, Keyboard, Command } from 'lucide-react'

interface ShortcutsModalProps {
  isOpen: boolean
  onClose: () => void
}

const SHORTCUT_GROUPS = [
  {
    category: 'Navigasi Kalender',
    items: [
      { key: 'T', desc: 'Lompat ke Hari Ini (Selasa, 08 Nov)' },
      { key: '← / →', desc: 'Pindah minggu sebelumnya / berikutnya' },
      { key: '1 - 5', desc: 'Pilih hari Senin s/d Jumat' },
      { key: 'C', desc: 'Tambah jadwal baru pada jam aktif' },
    ],
  },
  {
    category: 'Tugas & To-Do',
    items: [
      { key: 'N', desc: 'Tambah tugas to-do baru' },
      { key: 'Drag', desc: 'Tarik tugas ke kalender untuk menjadwalkan' },
      { key: 'Click row', desc: 'Buka detail & sub-tugas inspector' },
    ],
  },
  {
    category: 'Produktivitas & Fitur Cerdas',
    items: [
      { key: '⌘ K', desc: 'Buka Command Menu & pencarian instan' },
      { key: 'B', desc: 'Buka Kanban Board & Semua Tugas' },
      { key: 'C', desc: 'Buka Kalender & Jadwal' },
      { key: 'M', desc: 'Buka Eisenhower Priority Matrix' },
      { key: 'F', desc: 'Mulai Sesi Fokus Pomodoro (25m)' },
      { key: '?', desc: 'Buka panduan shortcut ini' },
    ],
  },
]

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs select-none p-4">
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#161619] border border-white/10 rounded-3xl p-4 sm:p-6 shadow-2xl text-white animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
      >
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-zinc-300">
              <Keyboard size={15} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Keyboard Shortcuts
              </h3>
              <p className="text-[11px] text-zinc-400">
                Pintasan navigasi cepat ala desktop productivity
              </p>
            </div>
          </div>
          {/* KATA KUNCI: BUTTON TUTUP MODAL SHORTCUT - Tombol silang (X) menutup modal daftar keyboard shortcut */}
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        <div className="mt-4 space-y-4 max-h-96 overflow-y-auto no-scrollbar">
          {SHORTCUT_GROUPS.map((group, gIdx) => (
            <div key={gIdx} className="space-y-2">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                {group.category}
              </h4>
              <div className="space-y-1.5">
                {group.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs"
                  >
                    <span className="text-zinc-300">{item.desc}</span>
                    <span className="font-mono text-[10px] font-semibold bg-white/10 text-white px-2 py-0.5 rounded-md border border-white/10 shadow-2xs">
                      {item.key}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-500">
          <span className="flex items-center gap-1">
            <Command size={12} /> Desain terinspirasi dari Linear & Things 3
          </span>
          <span className="font-mono text-[10px]">ESC untuk menutup</span>
        </div>
      </div>
    </div>
  )
}
