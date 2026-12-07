/**
 * ============================================================================
 * VALIDASI & FORMAT TANGGAL DEADLINE (DATE VALIDATION HELPERS)
 * ============================================================================
 * File: frontend-ToDoList/src/utils/dateValidation.ts
 * Fungsi Utama:
 * Mencegah pengguna memilih atau menyimpan tanggal deadline/agenda yang sudah
 * lewat (sebelum hari ini). Dipakai oleh:
 * - CreateTodoModal.tsx (Modal "+ Add new task" / tombol "+")
 * - CreateEventModal.tsx (Modal "New template")
 * - CalendarMonthView.tsx (Form Quick Add agenda di halaman Kalender)
 * ============================================================================
 */

/**
 * KATA KUNCI: VALIDASI TANGGAL DEADLINE - Ambil tanggal hari ini format YYYY-MM-DD (waktu lokal)
 * Mengapa pakai waktu lokal (.getFullYear/.getMonth/.getDate), bukan .toISOString()?
 * Karena .toISOString() memakai jam UTC (London). Di Indonesia (WIB UTC+7),
 * jam 00:00 sampai 06:59 pagi .toISOString() masih mengembalikan tanggal kemarin!
 */
export function getTodayInputValue(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * KATA KUNCI: VALIDASI DEADLINE LEWAT - Cek apakah input tanggal (YYYY-MM-DD) sebelum hari ini
 * Mengembalikan `true` jika tanggal sudah lewat (tidak boleh dipakai),
 * dan `false` jika tanggalnya hari ini atau ke depan (boleh dipakai).
 */
export function isPastDateInput(dateStr: string): boolean {
  const trimmed = (dateStr || '').trim()
  if (!trimmed) return true

  // Format standar dari <input type="date"> adalah 'YYYY-MM-DD'
  // Karena urutannya Tahun -> Bulan -> Hari, perbandingan teks (<) langsung akurat
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed < getTodayInputValue()
  }

  // Fallback jika tanggal berbentuk teks lain (misal '24 Nov 2026')
  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return true

  const today = new Date()
  today.setHours(0, 0, 0, 0) // Nol-kan jam supaya tanggal HARI INI tetap diperbolehkan
  parsed.setHours(0, 0, 0, 0)
  return parsed < today
}

/**
 * KATA KUNCI: FORMAT TANGGAL DEADLINE - Ubah 'YYYY-MM-DD' menjadi tampilan kartu (misal '25 Nov 2026')
 * Memecah tahun, bulan, tanggal secara manual agar tidak bergeser hari akibat zona waktu UTC.
 */
export function formatDateInputToDisplay(dateStr: string): string {
  const trimmed = (dateStr || '').trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split('-').map(Number)
    return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }
  return trimmed
}

/**
 * KATA KUNCI: VALIDASI TANGGAL KALENDER - Cek apakah sel tanggal kalender berada sebelum hari ini
 * Membandingkan tanggal yang diklik di kalender bulanan terhadap jam 00:00 hari ini.
 */
export function isCalendarCellPast(year: number, monthIndex: number, day: number): boolean {
  const chosenDate = new Date(year, monthIndex, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0) // Penting: jam dinol-kan agar hari ini tidak dianggap masa lalu
  chosenDate.setHours(0, 0, 0, 0)
  return chosenDate < today
}
