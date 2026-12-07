/**
 * ============================================================================
 * SERVER BACKEND REST API (EXPRESS.JS & MYSQL)
 * ============================================================================
 * File: backend/src/server.js
 * Deskripsi:
 * File utama server backend berbasis Express.js yang menyediakan RESTful API
 * untuk menghubungkan antarmuka Frontend (React/Vite) dengan Database MySQL (Laragon).
 *
 * Konsep untuk Penjelasan Ujian / Asesor:
 * 1. Arsitektur Client-Server:
 *    - Client (Frontend React) di http://localhost:5173
 *    - Server (REST API Express) di http://localhost:5000
 *    - Database (MySQL Laragon) di localhost:3306 (database: todolist_db)
 * 2. HTTP Methods (CRUD):
 *    - GET: Mengambil data dari database (misal: GET /api/tasks)
 *    - POST: Membuat data baru (misal: POST /api/tasks, POST /api/auth/register)
 *    - PUT: Memperbarui data yang ada (misal: PUT /api/tasks/:id)
 *    - DELETE: Menghapus data dari database (misal: DELETE /api/tasks/:id)
 * 3. Keamanan & Sanitasi:
 *    - Menggunakan Prepared Statements (?) untuk pencegahan SQL Injection.
 *    - Validasi password ketat pada proses autentikasi (HTTP 401 jika salah).
 * ============================================================================
 */

const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')
const { query, isDbConnected, getPool } = require('./db')
const { initializeDatabase } = require('./initDb')

// Muat variabel environment dari .env
dotenv.config({ path: path.join(__dirname, '../.env') })

const app = express()
const PORT = process.env.PORT || 5000

// Middleware: Mengizinkan Cross-Origin Resource Sharing (CORS) agar Frontend dapat memanggil API
app.use(cors())

// Middleware: Parsing body request bertipe JSON secara otomatis
app.use(express.json())

// Cadangan data In-Memory jika MySQL offline atau saat inisialisasi awal
const memoryStore = {
  users: [
    {
      id: 'user-isat',
      name: 'Muhammad Jankau Dausat Al Amin',
      email: 'Isatdausat@gmail.com',
      password: 'Isat123',
      role: 'Siswa Tingkat Akhir (Jurusan Kejuruan/Informatika)',
      school: 'SMK Pusat Keunggulan',
      major: 'Rekayasa Perangkat Lunak',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    },
  ],
  tasks: [
    {
      id: 'task-isat-1',
      user_id: 'user-isat',
      title: 'Uji Coba Pra-UKK dan Verifikasi Soal Paket 2',
      subtitle: 'Persiapan Uji Kompetensi Keahlian',
      status: 'todo',
      progress_current: 7,
      progress_total: 10,
      due_date: '15 Jan 2027',
      is_urgent: false,
      priority: 'high',
      comments_count: 4,
      attachments_count: 3,
    },
    {
      id: 'task-isat-2',
      user_id: 'user-isat',
      title: 'Simulasi CBT Ujian PSAJ Teori Tahap 1',
      subtitle: 'Penilaian Sumatif Akhir Jenjang',
      status: 'todo',
      progress_current: 4,
      progress_total: 10,
      due_date: '22 Jan 2027',
      is_urgent: true,
      priority: 'urgent',
      comments_count: 6,
      attachments_count: 2,
    },
    {
      id: 'task-isat-3',
      user_id: 'user-isat',
      title: 'Pelaksanaan UKK Mandiri bersama Asesor BNSP',
      subtitle: 'Uji Kompetensi Keahlian Utama',
      status: 'todo',
      progress_current: 2,
      progress_total: 10,
      due_date: '20 Feb 2027',
      is_urgent: true,
      priority: 'urgent',
      comments_count: 8,
      attachments_count: 5,
    },
    {
      id: 'task-isat-4',
      user_id: 'user-isat',
      title: 'Pelaksanaan PSAJ Utama & Pleno Kelulusan',
      subtitle: 'Penilaian Sumatif Akhir Jenjang',
      status: 'todo',
      progress_current: 0,
      progress_total: 10,
      due_date: '12 Mar 2027',
      is_urgent: false,
      priority: 'medium',
      comments_count: 3,
      attachments_count: 1,
    },
    {
      id: 'task-isat-5',
      user_id: 'user-isat',
      title: 'Penyusunan Draf Laporan PKL Industri Bab 1-3',
      subtitle: 'Praktik Kerja Lapangan (PKL)',
      status: 'in_progress',
      progress_current: 5,
      progress_total: 10,
      due_date: '25 Nov 2026',
      is_urgent: true,
      priority: 'urgent',
      comments_count: 7,
      attachments_count: 8,
    },
    {
      id: 'task-isat-6',
      user_id: 'user-isat',
      title: 'Implementasi Modul Proyek Industri Mitra PKL',
      subtitle: 'Praktik Kerja Lapangan (PKL)',
      status: 'in_progress',
      progress_current: 6,
      progress_total: 10,
      due_date: '10 Des 2026',
      is_urgent: false,
      priority: 'high',
      comments_count: 12,
      attachments_count: 14,
    },
    {
      id: 'task-isat-7',
      user_id: 'user-isat',
      title: 'Pengumpulan Portofolio & Tugas PSAJ Mandiri',
      subtitle: 'Penilaian Sumatif Akhir Jenjang',
      status: 'in_progress',
      progress_current: 4,
      progress_total: 10,
      due_date: '18 Des 2026',
      is_urgent: true,
      priority: 'urgent',
      comments_count: 5,
      attachments_count: 4,
    },
    {
      id: 'task-isat-8',
      user_id: 'user-isat',
      title: 'Bimbingan Laporan Akhir bersama Pembimbing PKL',
      subtitle: 'Praktik Kerja Lapangan (PKL)',
      status: 'in_progress',
      progress_current: 3,
      progress_total: 10,
      due_date: '08 Jan 2027',
      is_urgent: false,
      priority: 'medium',
      comments_count: 2,
      attachments_count: 2,
    },
    {
      id: 'task-isat-9',
      user_id: 'user-isat',
      title: 'Penyerahan Surat Pengantar & Masuk Industri PKL',
      subtitle: 'Praktik Kerja Lapangan (PKL)',
      status: 'done',
      progress_current: 10,
      progress_total: 10,
      due_date: '03 Nov 2026',
      is_urgent: false,
      priority: 'high',
      comments_count: 2,
      attachments_count: 4,
    },
    {
      id: 'task-isat-10',
      user_id: 'user-isat',
      title: 'Pendaftaran & Verifikasi Biodata Peserta PSAJ',
      subtitle: 'Penilaian Sumatif Akhir Jenjang',
      status: 'done',
      progress_current: 10,
      progress_total: 10,
      due_date: '07 Nov 2026',
      is_urgent: false,
      priority: 'medium',
      comments_count: 1,
      attachments_count: 2,
    },
    {
      id: 'task-isat-11',
      user_id: 'user-isat',
      title: 'Pemilihan Paket Soal & Pembekalan Teknis UKK',
      subtitle: 'Uji Kompetensi Keahlian (UKK)',
      status: 'done',
      progress_current: 10,
      progress_total: 10,
      due_date: '10 Nov 2026',
      is_urgent: false,
      priority: 'high',
      comments_count: 4,
      attachments_count: 3,
    },
  ],
  events: [
    {
      id: 'evt-isat-1',
      user_id: 'user-isat',
      title: 'Monitoring & Evaluasi PKL Industri Minggu Ke-2',
      category: 'PKL Industri',
      event_date: '2026-11-14',
      time_range: '08:00 AM - 12:00 PM',
      day_num: 14,
      month: 11,
      year: 2026,
    },
    {
      id: 'evt-isat-2',
      user_id: 'user-isat',
      title: 'Simulasi CBT Ujian PSAJ Teori',
      category: 'PSAJ Sekolah',
      event_date: '2026-11-20',
      time_range: '08:00 AM - 11:30 AM',
      day_num: 20,
      month: 11,
      year: 2026,
    },
  ],
}

// ============================================================================
// 1. ENDPOINT AUTENTIKASI (LOGIN & REGISTER)
// ============================================================================

/**
 * POST /api/auth/login
 * Memvalidasi kredensial (username/email dan password) terhadap database MySQL.
 * Mengembalikan data profil user jika berhasil, atau kode 401 jika salah password.
 */
// KATA KUNCI: API ENDPOINT LOGIN - Terima login user dari frontend & verifikasi di tabel users MySQL
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username/email dan kata sandi wajib diisi.',
    })
  }

  try {
    let user = null
    const pool = await getPool()

    // 1. Cari data user di tabel 'users' MySQL (prioritaskan kecocokan persis email/nama lebih dulu)
    if (pool) {
      const exactRows = await query(
        'SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(name) = LOWER(?) LIMIT 1',
        [email, email]
      )
      if (exactRows && exactRows.length > 0) {
        user = exactRows[0]
      } else {
        const fuzzyRows = await query(
          'SELECT * FROM users WHERE name LIKE ? LIMIT 1',
          [`%${email}%`]
        )
        if (fuzzyRows && fuzzyRows.length > 0) {
          user = fuzzyRows[0]
        }
      }
    }

    // 2. Fallback memory jika MySQL offline
    if (!user) {
      user = memoryStore.users.find(
        (u) =>
          u.email.toLowerCase() === (email || '').toLowerCase() ||
          u.name.toLowerCase() === (email || '').toLowerCase() ||
          u.name.toLowerCase().includes((email || '').toLowerCase())
      )
    }

    // Jika user tidak ditemukan
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Username atau email tidak terdaftar.',
      })
    }

    // Validasi kata sandi secara ketat
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Kata sandi tidak sesuai.',
      })
    }

    // Berhasil login: kembalikan data user tanpa memaparkan password
    const { password: _p, ...safeUser } = user
    return res.json({
      success: true,
      message: 'Login berhasil.',
      user: safeUser,
    })
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * POST /api/auth/register
 * Mendaftarkan akun baru dan menyimpannya ke tabel 'users' di MySQL.
 * Ketentuan: Pengguna baru yang baru mendaftar mendapatkan daftar to-do list yang bersih/kosong.
 */
// KATA KUNCI: API ENDPOINT REGISTER - Terima pendaftaran akun baru & simpan ke tabel users MySQL
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Nama, email, dan kata sandi wajib diisi.',
    })
  }

  const newId = req.body.id || `user-${Date.now()}`
  const newUser = {
    id: newId,
    name: name || 'Pengguna Baru',
    email,
    password,
    role: 'Siswa / Anggota Baru',
    school: 'SMK / Sekolah Kejuruan',
    major: 'Umum',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  }

  try {
    const pool = await getPool()
    if (pool) {
      // Masukkan data user baru ke tabel 'users' MySQL
      await query(
        'INSERT INTO users (id, name, email, password, role, school, major, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [newUser.id, newUser.name, newUser.email, newUser.password, newUser.role, newUser.school, newUser.major, newUser.avatar_url]
      )
    }

    memoryStore.users.push(newUser)

    const { password: _p, ...safeUser } = newUser
    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil. To-do list baru Anda dalam keadaan bersih/kosong.',
      user: safeUser,
      tasks: [], // Kosongkan daftar tugas untuk user baru
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email atau username sudah terdaftar di database.' })
    }
    return res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * PUT /api/auth/change-password
 * Memperbarui kata sandi akun pengguna di tabel 'users' MySQL setelah validasi kata sandi lama.
 */
// KATA KUNCI: API ENDPOINT GANTI PASSWORD - Verifikasi kata sandi lama & simpan password baru ke tabel users MySQL
app.put('/api/auth/change-password', async (req, res) => {
  const { userId, email, currentPassword, newPassword } = req.body

  const trimmedCurrent = (currentPassword || '').trim()
  const trimmedNew = (newPassword || '').trim()
  const trimmedUserId = (userId || '').trim()
  const trimmedEmail = (email || '').trim()

  if (!trimmedCurrent || !trimmedNew) {
    return res.status(400).json({
      success: false,
      message: 'Kata sandi saat ini dan kata sandi baru wajib diisi.',
    })
  }

  if (trimmedNew.length < 4) {
    return res.status(400).json({
      success: false,
      message: 'Kata sandi baru minimal 4 karakter.',
    })
  }

  if (trimmedNew === trimmedCurrent) {
    return res.status(400).json({
      success: false,
      message: 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.',
    })
  }

  if (!trimmedUserId && !trimmedEmail) {
    return res.status(400).json({
      success: false,
      message: 'Identitas pengguna tidak valid.',
    })
  }

  try {
    const pool = await getPool()

    if (pool) {
      let userRow = null

      if (trimmedUserId) {
        const rowsById = await query(
          'SELECT id, name, email, password FROM users WHERE id = ? LIMIT 1',
          [trimmedUserId]
        )
        if (rowsById && rowsById.length > 0) {
          userRow = rowsById[0]
        }
      }

      if (!userRow && trimmedEmail) {
        const rowsByEmail = await query(
          'SELECT id, name, email, password FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
          [trimmedEmail]
        )
        if (rowsByEmail && rowsByEmail.length > 0) {
          userRow = rowsByEmail[0]
        }
      }

      if (!userRow) {
        return res.status(404).json({
          success: false,
          message: 'Akun pengguna tidak ditemukan di database MySQL.',
        })
      }

      if (userRow.password !== trimmedCurrent) {
        return res.status(401).json({
          success: false,
          message: 'Kata sandi saat ini tidak sesuai.',
        })
      }

      await query('UPDATE users SET password = ? WHERE id = ?', [trimmedNew, userRow.id])

      // Sinkronkan juga ke memoryStore apabila user berada di cache memori server
      const memUser = memoryStore.users.find(
        (u) =>
          u.id === userRow.id ||
          (u.email && userRow.email && u.email.toLowerCase() === userRow.email.toLowerCase())
      )
      if (memUser) {
        memUser.password = trimmedNew
      }

      return res.json({
        success: true,
        message: 'Kata sandi berhasil diperbarui di database MySQL.',
      })
    }

    // Fallback jika MySQL offline (periksa apakah akun ada di memoryStore)
    const memUser = memoryStore.users.find(
      (u) =>
        (trimmedUserId && u.id === trimmedUserId) ||
        (trimmedEmail && u.email.toLowerCase() === trimmedEmail.toLowerCase())
    )
    if (!memUser) {
      return res.status(503).json({
        success: false,
        message: 'Database MySQL belum terhubung. Pastikan MySQL/Laragon aktif.',
      })
    }
    if (memUser.password !== trimmedCurrent) {
      return res.status(401).json({
        success: false,
        message: 'Kata sandi saat ini tidak sesuai.',
      })
    }
    memUser.password = trimmedNew
    return res.json({
      success: true,
      message: 'Kata sandi berhasil diperbarui pada sesi server.',
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menyimpan kata sandi baru ke database.',
      error: error.message,
    })
  }
})

// ============================================================================
// 2. ENDPOINT TUGAS / KANBAN BOARD (CRUD TASKS)
// ============================================================================

/**
 * GET /api/tasks?userId=...
 * Mengambil seluruh kartu tugas milik user tertentu dari tabel 'tasks' MySQL.
 */
// KATA KUNCI: API ENDPOINT GET TASKS - Ambil daftar semua tugas milik user tertentu dari tabel tasks MySQL
app.get('/api/tasks', async (req, res) => {
  const userId = req.query.userId || 'user-isat'

  try {
    const pool = await getPool()
    if (pool) {
      const rows = await query(
        'SELECT * FROM tasks WHERE user_id = ? ORDER BY order_index ASC, id ASC',
        [userId]
      )
      return res.json({ success: true, tasks: rows })
    }

    // Fallback data memory
    const userTasks = memoryStore.tasks.filter((t) => t.user_id === userId)
    return res.json({ success: true, tasks: userTasks })
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * KATA KUNCI: API VALIDASI TANGGAL DEADLINE - Cek apakah deadline lebih kecil dari hari ini
 * Mendukung format 'YYYY-MM-DD' maupun teks tanggal seperti '25 Nov 2026'.
 */
function isPastDueDate(dueDateStr) {
  const trimmed = String(dueDateStr || '').trim()
  if (!trimmed) return false

  let parsed
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split('-').map(Number)
    parsed = new Date(year, month - 1, day)
  } else {
    parsed = new Date(trimmed)
  }

  if (Number.isNaN(parsed.getTime())) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0) // Jam dinol-kan agar deadline HARI INI tetap diperbolehkan
  parsed.setHours(0, 0, 0, 0)
  return parsed < today
}

// Pastikan kolom 'description' tersedia di tabel tasks MySQL yang sudah ada sebelumnya
let hasCheckedDescriptionCol = false
async function ensureTasksDescriptionColumn() {
  if (hasCheckedDescriptionCol) return
  try {
    const cols = await query("SHOW COLUMNS FROM tasks LIKE 'description'")
    if (!cols || cols.length === 0) {
      await query('ALTER TABLE tasks ADD COLUMN description TEXT NULL AFTER subtitle')
      console.log('[DB Migration] Kolom description berhasil ditambahkan ke tabel tasks.')
    }
    hasCheckedDescriptionCol = true
  } catch (err) {
    console.warn('[DB Migration Warning]', err.message)
  }
}

/**
 * POST /api/tasks
 * Menambahkan tugas baru ke tabel 'tasks' MySQL dengan referensi foreign key user_id.
 */
// KATA KUNCI: API ENDPOINT POST TASKS - Simpan tugas/aktivitas baru ke tabel tasks MySQL
app.post('/api/tasks', async (req, res) => {
  const {
    id,
    userId = 'user-isat',
    title,
    subtitle,
    description = '',
    status = 'todo',
    progressCurrent = 0,
    progressTotal = 10,
    dueDate,
    isUrgent = false,
    priority = 'medium',
  } = req.body

  // Tolak request jika tanggal deadline lebih kecil dari hari ini
  if (dueDate && isPastDueDate(dueDate)) {
    return res.status(400).json({
      success: false,
      message: 'Tanggal deadline tidak boleh sebelum hari ini.',
    })
  }

  const newTask = {
    id: id || `task-${Date.now()}`,
    user_id: userId,
    title,
    subtitle: subtitle || '',
    description: description || '',
    status,
    progress_current: progressCurrent,
    progress_total: progressTotal,
    due_date: dueDate || '',
    is_urgent: isUrgent ? 1 : 0,
    priority,
    comments_count: 0,
    attachments_count: 0,
  }

  try {
    const pool = await getPool()
    if (pool) {
      await ensureTasksDescriptionColumn()

      // Pastikan data user ada di tabel 'users' agar tidak melanggar foreign key constraint
      const existingUser = await query('SELECT id FROM users WHERE id = ?', [newTask.user_id])
      if (!existingUser || existingUser.length === 0) {
        await query(
          'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
          [newTask.user_id, 'Pengguna', `${newTask.user_id}@workspace.local`, 'default123']
        )
      }

      // Masukkan baris baru ke tabel 'tasks' beserta deskripsinya
      await query(
        `INSERT INTO tasks (id, user_id, title, subtitle, description, status, progress_current, progress_total, due_date, is_urgent, priority)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newTask.id,
          newTask.user_id,
          newTask.title,
          newTask.subtitle,
          newTask.description,
          newTask.status,
          newTask.progress_current,
          newTask.progress_total,
          newTask.due_date,
          newTask.is_urgent,
          newTask.priority,
        ]
      )
    }

    memoryStore.tasks.push(newTask)
    return res.status(201).json({ success: true, task: newTask })
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * PUT /api/tasks/:id
 * Memperbarui status kolom Kanban ('todo', 'in_progress', 'done') atau progress tugas di MySQL.
 */
// KATA KUNCI: API ENDPOINT PUT TASKS - Perbarui judul, kolom status, atau slider progress di tabel tasks MySQL
app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params
  const updates = req.body

  try {
    const pool = await getPool()
    if (pool) {
      await ensureTasksDescriptionColumn()

      const prog =
        typeof updates.progress_current === 'number'
          ? updates.progress_current
          : typeof updates.progressCurrent === 'number'
          ? updates.progressCurrent
          : null

      if (updates.status && prog !== null) {
        await query('UPDATE tasks SET status = ?, progress_current = ? WHERE id = ?', [updates.status, prog, id])
      } else if (updates.status) {
        await query('UPDATE tasks SET status = ? WHERE id = ?', [updates.status, id])
      } else if (prog !== null) {
        await query('UPDATE tasks SET progress_current = ? WHERE id = ?', [prog, id])
      }

      if (updates.title) {
        await query('UPDATE tasks SET title = ? WHERE id = ?', [updates.title, id])
      }
      if (updates.subtitle || updates.tag) {
        await query('UPDATE tasks SET subtitle = ? WHERE id = ?', [updates.subtitle || updates.tag, id])
      }
      if (typeof updates.description === 'string') {
        await query('UPDATE tasks SET description = ? WHERE id = ?', [updates.description, id])
      }
      if (updates.priority) {
        await query('UPDATE tasks SET priority = ? WHERE id = ?', [updates.priority, id])
      }
      if (updates.dueDate || updates.due_date) {
        await query('UPDATE tasks SET due_date = ? WHERE id = ?', [updates.dueDate || updates.due_date, id])
      }
    }

    const t = memoryStore.tasks.find((item) => item.id === id)
    if (t) {
      Object.assign(t, updates)
      if (typeof updates.progressCurrent === 'number') {
        t.progress_current = updates.progressCurrent
      }
    }

    return res.json({ success: true, message: 'Tugas diperbarui di MySQL' })
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * DELETE /api/tasks/:id
 * Menghapus kartu tugas dari tabel 'tasks' MySQL secara permanen.
 */
// KATA KUNCI: API ENDPOINT DELETE TASKS - Hapus permanen baris tugas dari tabel tasks MySQL
app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params

  try {
    const pool = await getPool()
    if (pool) {
      await query('DELETE FROM tasks WHERE id = ?', [id])
    }

    memoryStore.tasks = memoryStore.tasks.filter((t) => t.id !== id)
    return res.json({ success: true, message: 'Tugas berhasil dihapus dari MySQL' })
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message })
  }
})

// ============================================================================
// 3. ENDPOINT AGENDA KALENDER & HEALTH CHECK
// ============================================================================

/**
 * GET /api/events?userId=...
 * Mengambil agenda kegiatan akademik (PSAJ, PKL, UKK) dari tabel 'calendar_events'.
 */
// KATA KUNCI: API ENDPOINT GET EVENTS - Ambil daftar agenda kalender milik user dari MySQL
app.get('/api/events', async (req, res) => {
  const userId = req.query.userId || 'user-isat'

  try {
    const pool = await getPool()
    if (pool) {
      const rows = await query(
        'SELECT * FROM calendar_events WHERE user_id = ? ORDER BY event_date ASC',
        [userId]
      )
      return res.json({ success: true, events: rows })
    }

    const userEvents = memoryStore.events.filter((e) => e.user_id === userId)
    return res.json({ success: true, events: userEvents })
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * GET /api/health
 * Endpoint pemeriksaan status kesehatan server dan info koneksi database.
 */
app.get('/api/health', async (req, res) => {
  await getPool()
  res.json({
    status: 'ok',
    serverTime: new Date().toISOString(),
    database: {
      connected: isDbConnected(),
      name: process.env.DB_NAME || 'todolist_db',
      host: process.env.DB_HOST || 'localhost',
    },
  })
})

// Inisialisasi skema database & pool koneksi saat server pertama kali booting jika MySQL aktif
initializeDatabase()
  .then(async () => {
    await getPool()
    await ensureTasksDescriptionColumn()
  })
  .catch(() => {
    console.log('[Server Startup] Mode resilien aktif: fallback memory siap jika database belum online.')
  })

// Menjalankan server Express pada port yang ditentukan (default: 5000)
app.listen(PORT, () => {
  console.log(`[API Server] Server aktif di: http://localhost:${PORT}`)
  console.log(`[API Server] Target MySQL: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`)
})
