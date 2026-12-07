/**
 * ============================================================================
 * TOMBOL PINTASAN COMMAND PALETTE (⌘) POJOK KANAN BAWAH
 * ============================================================================
 * File: frontend-ToDoList/src/components/Overlays/CommandButton.tsx
 * Fungsi Utama:
 * Tombol bulat mengambang berlogo simbol Command (⌘) di kanan bawah layar.
 * Saat diklik, membuka popup CommandPalette (sama seperti menekan Ctrl+K / ⌘K).
 * ============================================================================
 */
import React from 'react'

interface CommandButtonProps {
  onClick: () => void
}

export const CommandButton: React.FC<CommandButtonProps> = ({ onClick }) => {
  return (
    /* KATA KUNCI: BUTTON COMMAND FLOATING - Tombol bulat simbol Command di pojok kanan bawah untuk buka Ctrl+K */
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Command Menu (⌘K)"
      title="Buka Menu Perintah (⌘K)"
      className="fixed bottom-16 right-4 md:bottom-5 md:right-6 w-10 h-10 rounded-full bg-white dark:bg-[#18181B] shadow-lg border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-700 dark:text-zinc-200 text-sm font-semibold z-40 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:scale-105 active:scale-95 transition-all cursor-pointer"
    >
      <span className="leading-none text-base">⌘</span>
    </button>
  )
}
