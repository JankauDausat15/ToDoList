/**
 * ============================================================================
 * LAYANAN AUTENTIKASI PENGGUNA (AUTHENTICATION SERVICE)
 * ============================================================================
 * File: frontend-ToDoList/src/services/authService.ts
 * Deskripsi:
 * Mengelola proses autentikasi (Login, Registrasi, Validasi Password Ketat),
 * serta menjembatani penyimpanan data user antara Frontend (localStorage)
 * dan Backend Database MySQL (http://localhost:5000/api/auth).
 *
 * Konsep untuk Penjelasan Ujian / Asesor:
 * 1. Hybrid Persistence:
 *    - Mengutamakan sinkronisasi real-time ke MySQL via REST API Express.
 *    - Menyediakan cache lokal di browser (localStorage) sebagai fallback resilien.
 * 2. Strict Credential Verification:
 *    - Validasi password dilakukan oleh server database MySQL.
 *    - Jika password tidak cocok, server mengembalikan status HTTP 401 dan
 *      pengguna ditolak masuk (shake alert & notifikasi merah).
 * 3. Fresh State untuk Pengguna Baru:
 *    - Akun baru yang mendaftar diatur dengan state to-do list bersih/kosong.
 * ============================================================================
 */

export interface UserAccount {
  id: string
  username: string
  email: string
  password?: string
  name: string
  isNewUser: boolean
  createdAt?: string
}

// Akun Utama Siswa (Muhammad Jankau Dausat Al Amin)
export const ISAT_USER: UserAccount = {
  id: 'user-isat',
  username: 'Muhammad Jankau',
  email: 'Isatdausat@gmail.com',
  password: 'Isat123',
  name: 'Muhammad Jankau Dausat Al Amin',
  isNewUser: false,
}

// Kunci penyimpanan localStorage & Base URL REST API
const STORAGE_KEY = 'monochrome_registered_users'
// KATA KUNCI: API URL BACKEND - Alamat endpoint server Backend Express (port 5000)
const API_BASE_URL = 'http://localhost:5000/api'

/**
 * getRegisteredUsers()
 * Mengambil daftar user tersimpan dari localStorage browser (fallback offline).
 */
export function getRegisteredUsers(): UserAccount[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * saveRegisteredUser()
 * Menyimpan data user baru ke localStorage browser.
 */
function saveRegisteredUser(user: UserAccount): void {
  if (typeof window === 'undefined') return
  try {
    const users = getRegisteredUsers()
    const filtered = users.filter(
      (u) =>
        u.email.toLowerCase() !== user.email.toLowerCase() &&
        u.username.toLowerCase() !== user.username.toLowerCase()
    )
    filtered.push(user)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
  } catch (e) {
    console.error('Gagal menyimpan user ke localStorage:', e)
  }
}

/**
 * isIsatAccount()
 * Memeriksa apakah identifier (username atau email) merujuk ke akun utama Muhammad Jankau.
 */
export function isIsatAccount(identifier: string): boolean {
  const lower = (identifier || '').trim().toLowerCase()
  return (
    lower === 'isatdausat@gmail.com' ||
    lower === 'muhammad jankau' ||
    lower === 'muhammad jankau dausat al amin' ||
    lower === 'jankau' ||
    lower === 'isat'
  )
}

/**
 * registerAccount()
 * Mendaftarkan akun baru:
 * 1. Validasi input (username, email, password minimal 4 karakter).
 * 2. Mengirim request POST ke Backend Express (http://localhost:5000/api/auth/register).
 * 3. Menyimpan data ke tabel 'users' di MySQL Laragon.
 * 4. Menyimpan cadangan ke localStorage browser.
 */
// KATA KUNCI: DATABASE REGISTER AKUN - Daftar akun baru & simpan ke MySQL via POST /api/auth/register
export async function registerAccount(
  username: string,
  email: string,
  password: string
): Promise<{ success: boolean; message: string; user?: UserAccount }> {
  const trimmedUser = (username || '').trim()
  const trimmedEmail = (email || '').trim()
  const trimmedPass = (password || '').trim()

  if (!trimmedUser) {
    return { success: false, message: 'Username wajib diisi.' }
  }
  if (!trimmedEmail) {
    return { success: false, message: 'Email address wajib diisi.' }
  }
  if (!trimmedPass) {
    return { success: false, message: 'Password wajib diisi.' }
  }
  if (trimmedPass.length < 4) {
    return { success: false, message: 'Password minimal 4 karakter.' }
  }

  // Cek apakah konflik dengan akun utama
  if (isIsatAccount(trimmedUser) || isIsatAccount(trimmedEmail)) {
    return {
      success: false,
      message: 'Username atau email ini sudah terdaftar sebagai akun utama.',
    }
  }

  // Cek duplikasi di penyimpanan lokal
  const existingUsers = getRegisteredUsers()
  const duplicate = existingUsers.find(
    (u) =>
      u.email.toLowerCase() === trimmedEmail.toLowerCase() ||
      u.username.toLowerCase() === trimmedUser.toLowerCase()
  )

  if (duplicate) {
    return {
      success: false,
      message: 'Username atau email sudah terdaftar. Silakan gunakan yang lain atau masuk.',
    }
  }

  let finalId = `user-${Date.now()}`

  // Sinkronisasi langsung ke MySQL via Backend REST API
  try {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: finalId,
        name: trimmedUser,
        email: trimmedEmail,
        password: trimmedPass,
      }),
    })

    if (!res.ok) {
      if (res.status === 409) {
        return {
          success: false,
          message: 'Username atau email sudah terdaftar di database MySQL.',
        }
      }
      const errData = await res.json().catch(() => null)
      if (errData?.message) {
        return { success: false, message: errData.message }
      }
    } else {
      const data = await res.json()
      if (data.user?.id) {
        finalId = data.user.id
      }
    }
  } catch (e) {
    console.warn('Backend offline, pendaftaran dicatat pada cache lokal:', e)
  }

  const newUser: UserAccount = {
    id: finalId,
    username: trimmedUser,
    email: trimmedEmail,
    password: trimmedPass,
    name: trimmedUser,
    isNewUser: true,
    createdAt: new Date().toISOString(),
  }

  // Simpan ke localStorage browser
  saveRegisteredUser(newUser)

  const { password: _p, ...safeUser } = newUser
  return {
    success: true,
    message: `Akun ${trimmedUser} berhasil didaftarkan!`,
    user: safeUser,
  }
}

/**
 * authenticateUser()
 * Memvalidasi proses Login pengguna:
 * 1. Mengirim request POST ke Backend Express (http://localhost:5000/api/auth/login).
 * 2. Backend memverifikasi data di tabel 'users' MySQL.
 * 3. Jika password salah, langsung mengembalikan status gagal (401).
 * 4. Jika backend offline, menggunakan verifikasi lokal ketat.
 */
// KATA KUNCI: DATABASE LOGIN AKUN - Verifikasi username/email & password ke MySQL via POST /api/auth/login
export async function authenticateUser(
  identifier: string,
  password: string
): Promise<{ success: boolean; message: string; user?: UserAccount }> {
  const trimmedIdent = (identifier || '').trim()
  const trimmedPass = (password || '').trim()

  if (!trimmedIdent) {
    return { success: false, message: 'Masukkan Username atau Email Anda.' }
  }
  if (!trimmedPass) {
    return { success: false, message: 'Masukkan kata sandi Anda.' }
  }

  // 1. Prioritaskan autentikasi ke MySQL Database via Backend API
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: trimmedIdent,
        password: trimmedPass,
      }),
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    if (res.ok) {
      const data = await res.json()
      if (data.success && data.user) {
        const isNew = data.user.email?.toLowerCase() !== ISAT_USER.email.toLowerCase()
        return {
          success: true,
          message: 'Login berhasil.',
          user: {
            id: data.user.id,
            username: data.user.name,
            email: data.user.email,
            name: data.user.name,
            isNewUser: isNew,
          },
        }
      }
    } else if (res.status >= 400 && res.status < 500) {
      // Password salah atau user tidak ditemukan di database: Tolak login!
      const errData = await res.json().catch(() => null)
      return {
        success: false,
        message: errData?.message || 'Kata sandi atau identitas tidak sesuai.',
      }
    }
  } catch (e) {
    console.warn('Backend API tidak merespons, mencoba validasi fallback lokal:', e)
  }

  // 2. Fallback untuk Akun Utama Muhammad Jankau (jika backend offline)
  if (isIsatAccount(trimmedIdent)) {
    if (trimmedPass !== ISAT_USER.password) {
      return {
        success: false,
        message: 'Kata sandi salah! Periksa kembali kata sandi akun Muhammad Jankau.',
      }
    }

    const { password: _p, ...safeUser } = ISAT_USER
    return {
      success: true,
      message: 'Login berhasil.',
      user: safeUser,
    }
  }

  // 3. Fallback untuk Akun Terdaftar di Browser (jika backend offline)
  const localUsers = getRegisteredUsers()
  const matchedUser = localUsers.find(
    (u) =>
      u.email.toLowerCase() === trimmedIdent.toLowerCase() ||
      u.username.toLowerCase() === trimmedIdent.toLowerCase()
  )

  if (!matchedUser) {
    return {
      success: false,
      message: 'Akun tidak ditemukan. Periksa kembali username/email atau daftar akun baru.',
    }
  }

  // Validasi Password Ketat pada fallback lokal
  if (matchedUser.password !== trimmedPass) {
    return {
      success: false,
      message: 'Kata sandi salah! Periksa kembali kata sandi Anda.',
    }
  }

  const { password: _p, ...safeUser } = matchedUser
  return {
    success: true,
    message: 'Login berhasil.',
    user: safeUser,
  }
}

/**
 * changeAccountPassword()
 * Mengganti kata sandi akun di tabel 'users' database MySQL via Backend Express.
 */
// KATA KUNCI: DATABASE GANTI PASSWORD - Verifikasi kata sandi lama & simpan kata sandi baru ke MySQL
export async function changeAccountPassword(params: {
  userId: string
  email: string
  currentPassword: string
  newPassword: string
  confirmPassword: string
}): Promise<{ success: boolean; message: string }> {
  const trimmedCurrent = (params.currentPassword || '').trim()
  const trimmedNew = (params.newPassword || '').trim()
  const trimmedConfirm = (params.confirmPassword || '').trim()

  if (!trimmedCurrent) {
    return { success: false, message: 'Kata sandi saat ini wajib diisi.' }
  }
  if (!trimmedNew) {
    return { success: false, message: 'Kata sandi baru wajib diisi.' }
  }
  if (trimmedNew.length < 4) {
    return { success: false, message: 'Kata sandi baru minimal 4 karakter.' }
  }
  if (trimmedNew !== trimmedConfirm) {
    return { success: false, message: 'Konfirmasi kata sandi baru tidak sama.' }
  }
  if (trimmedNew === trimmedCurrent) {
    return {
      success: false,
      message: 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.',
    }
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: params.userId,
        email: params.email,
        currentPassword: trimmedCurrent,
        newPassword: trimmedNew,
      }),
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    const data = await res.json().catch(() => null)

    if (!res.ok || !data?.success) {
      return {
        success: false,
        message: data?.message || 'Gagal mengganti kata sandi di database.',
      }
    }

    // Sinkronkan kata sandi baru ke cache lokal browser bila akun tersimpan di localStorage
    if (typeof window !== 'undefined') {
      try {
        const users = getRegisteredUsers()
        const idx = users.findIndex(
          (u) =>
            u.id === params.userId ||
            u.email.toLowerCase() === (params.email || '').trim().toLowerCase()
        )
        if (idx !== -1) {
          users[idx] = { ...users[idx], password: trimmedNew }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
        }
      } catch (e) {
        console.warn('Gagal menyinkronkan cache password lokal:', e)
      }
    }

    return {
      success: true,
      message:
        data.message ||
        'Kata sandi berhasil diperbarui di database! Silakan login dengan password baru.',
    }
  } catch {
    return {
      success: false,
      message:
        'Tidak dapat terhubung ke server database. Pastikan backend dan MySQL aktif.',
    }
  }
}
