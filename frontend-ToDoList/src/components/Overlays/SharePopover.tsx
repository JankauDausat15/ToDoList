import React, { useState } from 'react'
import { Search, X, Check, Copy } from 'lucide-react'
import { CLASSMATES } from '../../data/mockData'

interface SharePopoverProps {
  isOpen: boolean
  onClose: () => void
}

export const SharePopover: React.FC<SharePopoverProps> = ({ isOpen, onClose }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  if (!isOpen) return null

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard?.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div
      role="dialog"
      aria-label="Share with"
      className="absolute top-14 right-6 w-[285px] bg-white rounded-3xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-zinc-100 z-40 select-none animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Header with Close */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-zinc-900 tracking-tight">Share with</h3>
        <button
          type="button"
          onClick={onClose}
          className="text-zinc-400 hover:text-zinc-700 transition-colors p-1 rounded-full hover:bg-zinc-100 cursor-pointer"
          title="Tutup"
        >
          <X size={14} />
        </button>
      </div>

      {/* Avatar Row */}
      <div className="flex items-center gap-2.5 mt-3">
        {CLASSMATES.map((student) => (
          <img
            key={student.id}
            src={student.avatarUrl}
            alt={student.name}
            title={student.name}
            className="w-9 h-9 rounded-full ring-2 ring-white object-cover cursor-pointer hover:scale-105 transition-transform"
            onError={(e) => {
              const target = e.currentTarget
              target.style.display = 'none'
            }}
          />
        ))}

        {/* Search button */}
        <button
          type="button"
          title="Cari teman sekelas"
          className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 transition-all cursor-pointer"
        >
          <Search size={15} strokeWidth={2.2} />
        </button>
      </div>

      {/* Shared Link Items */}
      <div className="space-y-3 mt-4">
        {/* Item 1: Half-circle contrast icon + Title + Subtitle */}
        <div
          onClick={() => handleCopy('link-1', 'https://jadwal.id/kel-praktikum')}
          className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-zinc-50 transition-colors cursor-pointer group"
        >
          {/* Half-circle contrast icon */}
          <div className="w-7 h-7 rounded-full border border-zinc-300 flex items-center justify-center overflow-hidden shrink-0 group-hover:border-zinc-500 transition-colors">
            <div className="w-3.5 h-7 bg-zinc-900 ml-auto" />
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-zinc-900 leading-tight">
              Kelompok Praktikum
            </h4>
            <p className="text-[11px] text-zinc-400 truncate mt-0.5">
              30m — jadwal.id/kel-praktikum...
            </p>
          </div>

          <div className="text-zinc-400 group-hover:text-zinc-700">
            {copiedId === 'link-1' ? (
              <Check size={14} className="text-emerald-500" />
            ) : (
              <Copy size={13} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </div>
        </div>

        {/* Item 2: Radio target icon + Title + Subtitle */}
        <div
          onClick={() => handleCopy('link-2', 'https://jadwal.id/belajar-bareng')}
          className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-zinc-50 transition-colors cursor-pointer group"
        >
          {/* Radio target icon */}
          <div className="w-7 h-7 rounded-full border border-zinc-300 flex items-center justify-center shrink-0 group-hover:border-zinc-500 transition-colors">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-900" />
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-zinc-900 leading-tight">
              Jadwal Belajar Bareng
            </h4>
            <p className="text-[11px] text-zinc-400 truncate mt-0.5">
              60m — jadwal.id/belajar-bareng...
            </p>
          </div>

          <div className="text-zinc-400 group-hover:text-zinc-700">
            {copiedId === 'link-2' ? (
              <Check size={14} className="text-emerald-500" />
            ) : (
              <Copy size={13} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Box */}
      <div className="mt-4 bg-zinc-100 rounded-2xl p-1.5 pl-3 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold text-zinc-800 leading-tight">
            Buat link jadwal
          </p>
          <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">
            Bagikan slot kosong
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Link jadwal baru berhasil dibuat & disalin ke clipboard!')}
          className="bg-[#111111] hover:bg-zinc-800 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer active:scale-95 shadow-xs"
        >
          New
        </button>
      </div>
    </div>
  )
}
