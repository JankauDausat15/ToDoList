/**
 * ============================================================================
 * VALIDASI & BATAS JUMLAH KATA TEKS (TEXT WORD LIMIT HELPERS)
 * ============================================================================
 * File: frontend-ToDoList/src/utils/textValidation.ts
 * Fungsi Utama:
 * Menghitung jumlah kata dan membatasi panjang teks Description di modal
 * "Create New Task" agar maksimal 60 kata (tidak kepanjangan di kartu Kanban).
 *
 * Panduan Cepat Ubah (Jika Diminta Guru/Asesor):
 * - Ubah batas maksimal kata (misal dari 60 menjadi 30 atau 100 kata):
 *   cukup ubah angka pada konstanta `MAX_DESCRIPTION_WORDS`.
 * ============================================================================
 */

// KATA KUNCI: LIMIT KATA DESKRIPSI - Batas maksimal jumlah kata pada kolom Description
export const MAX_DESCRIPTION_WORDS = 60

/**
 * Menghitung jumlah kata pada sebuah teks (memisahkan berdasarkan spasi/baris baru).
 */
export function countWords(text: string): number {
  const trimmed = (text || '').trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

/**
 * KATA KUNCI: FUNGSI BATAS 60 KATA - Memotong otomatis teks jika melebihi batas maksimal kata
 * Menjaga spasi/enter tetap rapi di bawah batas, serta memberi tanda `exceeded = true`
 * apabila user mengetik atau mem-paste teks melebihi batas kata.
 */
export function clampToMaxWords(
  text: string,
  maxWords: number = MAX_DESCRIPTION_WORDS
): { value: string; exceeded: boolean } {
  const tokens = text.match(/\S+|\s+/g) || []
  let wordCount = 0
  let result = ''
  let exceeded = false

  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      if (wordCount < maxWords) {
        result += token
      } else {
        exceeded = true
      }
    } else if (wordCount < maxWords) {
      wordCount += 1
      result += token
    } else {
      exceeded = true
      break
    }
  }

  return { value: result, exceeded }
}
