import React, { useState } from 'react'
import { Calendar, Tag, AlertCircle, Clock, CornerDownLeft } from 'lucide-react'
import { parseNaturalLanguageInput } from '../../utils/naturalLanguageParser'
import type { TaskPriority } from '../../types'

interface SmartQuickInputProps {
  onAddTask: (task: {
    title: string
    tag?: string
    priority?: TaskPriority
    estimateMinutes?: number
    dueDate?: string
  }) => void
}

export const SmartQuickInput: React.FC<SmartQuickInputProps> = ({ onAddTask }) => {
  const [value, setValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const parsed = parseNaturalLanguageInput(value)
  const hasRecognizedChips = Boolean(
    parsed.dueDate || parsed.tag || parsed.priority || parsed.estimateMinutes
  )

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!value.trim()) return

    onAddTask({
      title: parsed.title || value.trim(),
      tag: parsed.tag,
      priority: parsed.priority || 'medium',
      estimateMinutes: parsed.estimateMinutes,
      dueDate: parsed.dueDate,
    })

    setValue('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    } else if (e.key === 'Escape') {
      setValue('')
    }
  }

  return (
    <div
      className={`rounded-xl transition-all duration-150 border ${
        isFocused
          ? 'bg-[#18233C] border-rose-500/60 shadow-md ring-1 ring-rose-500/30'
          : 'bg-[#131B2E] border-white/[0.08] hover:border-white/15'
      } px-3 py-2`}
    >
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder="+ Tambah tugas baru (contoh: Laporan besok #Kuliah !urgent ~45m)..."
          className="w-full bg-transparent text-xs text-white placeholder-slate-400 focus:outline-hidden font-medium"
        />

        {value.trim() && (
          <button
            type="button"
            onClick={() => handleSubmit()}
            title="Simpan (Enter)"
            className="w-5.5 h-5.5 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 text-white flex items-center justify-center shrink-0 hover:from-rose-600 hover:to-red-700 transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <CornerDownLeft size={11} strokeWidth={2.6} />
          </button>
        )}
      </div>

      {/* Real-time Dynamic Detection Chips (colorful, vivid pills) */}
      {hasRecognizedChips && (
        <div className="flex items-center gap-1.5 flex-wrap mt-2 pt-1.5 border-t border-white/[0.08] animate-in fade-in duration-100">
          {parsed.tag && (
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1.5 py-0.5 rounded-md">
              <Tag size={8} className="text-sky-400" />
              #{parsed.tag}
            </span>
          )}

          {parsed.priority && (
            <span
              className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${
                parsed.priority === 'urgent'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  : parsed.priority === 'high'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-slate-700/50 text-slate-300 border-slate-600/50'
              }`}
            >
              <AlertCircle size={8} />
              !{parsed.priority}
            </span>
          )}

          {parsed.dueDate && (
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded-md border border-purple-500/30">
              <Calendar size={8} className="text-purple-400" />
              {parsed.dueDate}
            </span>
          )}

          {parsed.estimateMinutes && (
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-md border border-amber-500/30">
              <Clock size={8} className="text-amber-400" />
              ~{parsed.estimateMinutes}m
            </span>
          )}
        </div>
      )}
    </div>
  )
}
