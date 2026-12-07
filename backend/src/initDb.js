/**
 * ============================================================================
 * MODUL INISIALISASI STRUKTUR DATABASE (DATABASE INITIALIZER)
 * ============================================================================
 * File: backend/src/initDb.js
 * Deskripsi:
 * Modul ini berfungsi menjalankan skrip migrasi SQL (`database/schema.sql`)
 * secara otomatis ketika server backend pertama kali dijalankan.
 *
 * Konsep untuk Penjelasan Ujian / Asesor:
 * 1. Database Migration: Membuat database `todolist_db` dan tabel-tabelnya
 *    (users, tasks, projects, calendar_events, reminders) secara otomatis
 *    tanpa perlu membuat tabel manual satu per satu di phpMyAdmin.
 * 2. Data Seeding: Mengisi data awal akun utama (Muhammad Jankau) dan agenda
 *    kegiatan akademik (PSAJ, PKL, UKK) agar sistem langsung siap digunakan.
 * ============================================================================
 */

const fs = require('fs')
const path = require('path')
const mysql = require('mysql2/promise')
const dotenv = require('dotenv')

dotenv.config({ path: path.join(__dirname, '../.env') })

/**
 * initializeDatabase()
 * Membuka koneksi multi-statement ke MySQL, membaca file schema.sql,
 * lalu mengeksekusi DDL (Data Definition Language) dan DML (Data Manipulation Language).
 */
async function initializeDatabase() {
  console.log('[DB Init] Memulai proses inisialisasi skema MySQL...')
  const host = process.env.DB_HOST || 'localhost'
  const user = process.env.DB_USER || 'root'
  const password = process.env.DB_PASSWORD || ''
  const port = Number(process.env.DB_PORT) || 3306
  const dbName = process.env.DB_NAME || 'todolist_db'

  try {
    // 1. Buat koneksi langsung ke MySQL Server dengan multipleStatements diaktifkan
    const connection = await mysql.createConnection({
      host,
      user,
      password,
      port,
      multipleStatements: true, // Mengizinkan eksekusi banyak query SQL dalam satu skrip file
    })

    console.log(`[DB Init] Terhubung ke MySQL server (${host}:${port})`)

    // 2. Baca file skrip SQL (schema.sql) dari folder database
    const schemaPath = path.join(__dirname, '../../database/schema.sql')
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`File skema database tidak ditemukan di: ${schemaPath}`)
    }

    const sqlScript = fs.readFileSync(schemaPath, 'utf8')
    console.log(`[DB Init] Mengeksekusi 'schema.sql' ke database '${dbName}'...`)

    // 3. Jalankan seluruh perintah SQL pembuatan tabel dan seeding data
    await connection.query(sqlScript)
    console.log('[DB Init] ✓ Database & tabel berhasil dibuat serta diisi data awal!')
    console.log('[DB Init] Akun utama aktif: Muhammad Jankau Dausat Al Amin (Isatdausat@gmail.com)')

    await connection.end()
    return true
  } catch (error) {
    console.error('[DB Init Error] Gagal menginisialisasi database:', error.message)
    return false
  }
}

// Jika dijalankan langsung via terminal: `node src/initDb.js`
if (require.main === module) {
  initializeDatabase().then(() => process.exit(0))
}

module.exports = { initializeDatabase }
