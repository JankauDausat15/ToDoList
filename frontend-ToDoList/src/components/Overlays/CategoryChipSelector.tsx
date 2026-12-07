/**
 * ============================================================================
 * PEMILIH KATEGORI PROYEK KLIK-KLIK + TOMBOL TAMBAH (+)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Overlays/CategoryChipSelector.tsx
 * Fungsi Utama:
 * Menggantikan kotak input teks manual menjadi deretan tombol kategori siap klik
 * (Hobi, Olahraga, Bermain, Belajar, Kerja, dll) disertai tombol tanda "+"
 * untuk menambah kategori baru buatan sendiri yang tersimpan di localStorage.
 *
 * Dipakai oleh:
 * - CreateTodoModal.tsx (Modal "+" sidebar, "+ Add new task" Kanban, Kalender)
 * - CreateEventModal.tsx (Modal "New template" di header kanan atas)
 * ============================================================================
 */
import React, { useState, useEffect } from 'react'
import { Plus, Check, X } from 'lucide-react'

// KATA KUNCI: PRESET KATEGORI BAWAAN - Daftar kategori awal siap klik di modal Create New Task
export const DEFAULT_CATEGORIES = [
  'Hobi',
  'Olahraga',
  'Bermain',
  'Belajar',
  'Kerja',
]

// Kunci penyimpanan localStorage agar kategori tambahan buatan user tidak hilang saat modal ditutup/refresh
const CUSTOM_CATEGORIES_STORAGE_KEY = 'todolist_custom_categories_v1'

/**
 * Mengambil daftar kategori tambahan yang pernah dibuat user lewat tombol "+".
 */
function loadCustomCategories(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CATEGORIES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x.trim()) : []
  } catch {
    return []
  }
}

/**
 * Menyimpan daftar kategori tambahan ke localStorage browser.
 */
function saveCustomCategories(categories: string[]) {
  try {
    localStorage.setItem(CUSTOM_CATEGORIES_STORAGE_KEY, JSON.stringify(categories))
  } catch {
    // Abaikan jika penyimpanan browser penuh / mode privat
  }
}

interface CategoryChipSelectorProps {
  label: string
  selectedCategory: string
  onSelectCategory: (category: string) => void
  existingGroupTitles?: string[]
  isModalOpen?: boolean
}

export const CategoryChipSelector: React.FC<CategoryChipSelectorProps> = ({
  label,
  selectedCategory,
  onSelectCategory,
  existingGroupTitles = [],
  isModalOpen = true,
}) => {
  // Daftar kategori kustom yang ditambahkan user lewat tombol "+"
  const [customCategories, setCustomCategories] = useState<string[]>(() => loadCustomCategories())
  // Status apakah kotak input tambah kategori baru sedang terbuka
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  // Teks nama kategori baru yang sedang diketik setelah menekan tombol "+"
  const [newCategoryName, setNewCategoryName] = useState('')

  // Reset form mini tambah kategori tiap kali modal dibuka ulang
  useEffect(() => {
    if (isModalOpen) {
      setCustomCategories(loadCustomCategories())
      setIsAddingCategory(false)
      setNewCategoryName('')
    }
  }, [isModalOpen])

  // Gabungkan kategori bawaan + kategori dari proyek user saat ini + kategori buatan sendiri (tanpa duplikat huruf besar/kecil)
  const allCategories: string[] = []
  const seenLower = new Set<string>()
  for (const cat of [...DEFAULT_CATEGORIES, ...existingGroupTitles, ...customCategories]) {
    const clean = cat.trim()
    if (!clean) continue
    const lower = clean.toLowerCase()
    if (!seenLower.has(lower)) {
      seenLower.add(lower)
      allCategories.push(clean)
    }
  }

  /**
   * KATA KUNCI: FUNGSI SIMPAN KATEGORI BARU
   * Menyimpan kategori baru dari input "+" ke daftar chip, menyimpan ke localStorage,
   * lalu otomatis memilih kategori baru tersebut.
   */
  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim()
    if (!trimmed) return

    // Cek apakah kategori dengan nama sama sudah ada (tidak sensitif huruf besar/kecil)
    const existingMatch = allCategories.find(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    )

    if (existingMatch) {
      // Jika sudah ada, langsung aktifkan kategori yang sudah ada
      onSelectCategory(existingMatch)
    } else {
      const updated = [...customCategories, trimmed]
      setCustomCategories(updated)
      saveCustomCategories(updated)
      onSelectCategory(trimmed)
    }

    setNewCategoryName('')
    setIsAddingCategory(false)
  }

  return (
    <div>
      <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-2">
        {label}
      </label>

      {/* Deretan Tombol Kategori Siap Klik + Tombol Tanda Tambah (+) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {allCategories.map((cat) => {
          const isSelected = selectedCategory.trim().toLowerCase() === cat.toLowerCase()
          return (
            /* KATA KUNCI: BUTTON CHIP KATEGORI - Klik tombol kategori untuk memilih proyek tugas */
            <button
              type="button"
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`text-[11px] font-medium px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-gray-900 shadow-2xs font-semibold'
                  : 'bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-zinc-300 border-gray-200 dark:border-white/10 hover:border-gray-400 dark:hover:border-white/30'
              }`}
            >
              {cat}
            </button>
          )
        })}

        {/* KATA KUNCI: BUTTON TAMBAH KATEGORI BARU - Tombol "+" untuk membuka input tambah kategori */}
        {!isAddingCategory && (
          <button
            type="button"
            onClick={() => setIsAddingCategory(true)}
            title="Add new category"
            aria-label="Add new category"
            className="w-7 h-7 rounded-full border border-dashed border-gray-300 dark:border-white/25 flex items-center justify-center text-gray-500 dark:text-zinc-300 hover:border-gray-900 hover:text-gray-900 dark:hover:border-white dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            <Plus size={13} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Form Mini Tambah Kategori Baru (Muncul hanya ketika tombol "+" diklik) */}
      {isAddingCategory && (
        <div className="mt-2.5 flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150">
          {/* KATA KUNCI: INPUT NAMA KATEGORI BARU - Ketik nama kategori baru lalu tekan Enter / klik Add */}
          <input
            type="text"
            autoFocus
            maxLength={30}
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault() // Mencegah submit form utama modal sebelum selesai pilih
                handleAddCategory()
              } else if (e.key === 'Escape') {
                setIsAddingCategory(false)
                setNewCategoryName('')
              }
            }}
            placeholder="New category name (e.g. Music)..."
            className="flex-1 bg-[#F9FAFB] dark:bg-white/5 border border-gray-200 dark:border-white/15 rounded-xl px-3 py-1.5 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-hidden focus:border-gray-900 dark:focus:border-white"
          />

          {/* KATA KUNCI: BUTTON SIMPAN KATEGORI BARU - Tambahkan kategori baru menjadi tombol klik */}
          <button
            type="button"
            onClick={handleAddCategory}
            title="Save category"
            className="px-2.5 py-1.5 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 text-[11px] font-semibold flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <Check size={12} strokeWidth={2.5} />
            <span>Add</span>
          </button>

          {/* Tombol Batal Tambah Kategori */}
          <button
            type="button"
            onClick={() => {
              setIsAddingCategory(false)
              setNewCategoryName('')
            }}
            title="Cancel"
            className="p-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  )
}
