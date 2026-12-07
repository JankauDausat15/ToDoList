/**
 * ============================================================================
 * MODUL KONEKSI DATABASE MYSQL (DATABASE CONNECTION MODULE)
 * ============================================================================
 * File: backend/src/db.js
 * Deskripsi:
 * Modul ini bertanggung jawab mengelola koneksi ke database MySQL (Laragon/phpMyAdmin).
 * Menggunakan library 'mysql2/promise' agar mendukung asynchronous (async/await)
 * serta Connection Pooling untuk performa tinggi dan efisiensi memori.
 *
 * Konsep untuk Penjelasan Ujian / Asesor:
 * 1. Connection Pool: Menampung kumpulan koneksi siap pakai agar server tidak perlu
 *    membuka-tutup koneksi berulang kali setiap kali ada request.
 * 2. Prepared Statements (`activePool.execute(sql, params)`): Mengamankan database
 *    dari serangan SQL Injection dengan memisahkan kode SQL dari input data user.
 * ============================================================================
 */

const mysql = require('mysql2/promise')
const dotenv = require('dotenv')
const path = require('path')

// Membaca file konfigurasi environment (.env)
dotenv.config({ path: path.join(__dirname, '../.env') })

/**
 * Konfigurasi Koneksi MySQL
 * - host: alamat server database (default: localhost)
 * - user: username database MySQL (default: root)
 * - password: password database (default: kosong pada Laragon/XAMPP)
 * - database: nama database yang digunakan ('todolist_db')
 * - port: port standar MySQL (3306)
 * - connectionLimit: batas maksimal koneksi paralel dalam pool (10)
 */
// KATA KUNCI: DATABASE KONEKSI MYSQL - Konfigurasi host, port, user, password, dan database todolist_db
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'todolist_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
}

// Variabel penyimpan instance pool dan status koneksi
let pool = null
let isConnected = false

/**
 * getPool()
 * Fungsi untuk mendapatkan atau menginisialisasi Connection Pool MySQL.
 * Jika pool belum ada, fungsi ini akan mengecek koneksi ke MySQL server,
 * memastikan database 'todolist_db' sudah dibuat, lalu membuat pool.
 */
// KATA KUNCI: DATABASE POOL MYSQL - Membuat database otomatis (jika belum ada) & membuka pool koneksi mysql2
async function getPool() {
  if (pool) return pool

  try {
    // 1. Buat koneksi administratif awal untuk memastikan database target tersedia
    const adminConnection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      port: dbConfig.port,
    })

    // Buat database jika belum ada dengan charset UTF-8 Indonesia & internasional
    await adminConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    )
    await adminConnection.end()

    // 2. Buat connection pool yang langsung mengarah ke database 'todolist_db'
    pool = mysql.createPool(dbConfig)
    isConnected = true
    console.log(`[MySQL] Terhubung sukses ke database: ${dbConfig.database} pada port ${dbConfig.port}`)
    return pool
  } catch (err) {
    console.warn(`[MySQL Warning] Gagal terhubung ke MySQL lokal (${dbConfig.host}:${dbConfig.port}): ${err.message}`)
    isConnected = false
    return null
  }
}

/**
 * query(sql, params)
 * Helper serbaguna untuk mengeksekusi perintah SQL secara aman.
 * Menggunakan metode execute() (Prepared Statements) untuk menangkal SQL Injection.
 *
 * @param {string} sql - Perintah query SQL (misal: "SELECT * FROM tasks WHERE user_id = ?")
 * @param {Array} params - Array parameter pengganti tanda tanya "?" (misal: ['user-isat'])
 * @returns {Promise<Array>} Array data hasil query
 */
async function query(sql, params = []) {
  try {
    const activePool = await getPool()
    if (!activePool) {
      throw new Error('MySQL connection pool tidak tersedia. Pastikan Laragon/MySQL berjalan.')
    }
    // activePool.execute memproses query dengan teknik prepared statement
    const [rows] = await activePool.execute(sql, params)
    return rows
  } catch (err) {
    console.error(`[DB Query Error] Query gagal: ${err.message}`)
    throw err
  }
}

module.exports = {
  getPool,
  query,
  dbConfig,
  isDbConnected: () => isConnected,
}
