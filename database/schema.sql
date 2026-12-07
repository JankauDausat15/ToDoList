-- ========================================================================
-- DATABASE SCHEMA: Academic & Vocational Task Management System (Monochrome)
-- Target RDBMS: MySQL 8.0+ / MariaDB (Laragon, XAMPP, or standalone MySQL)
-- ========================================================================

CREATE DATABASE IF NOT EXISTS `todolist_db` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `todolist_db`;

-- ------------------------------------------------------------------------
-- 1. Table: users
-- Menyimpan data akun pengguna, autentikasi, serta profil
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(100) DEFAULT 'Siswa / Mahasiswa',
  `school` VARCHAR(150) DEFAULT 'SMK / Kejuruan',
  `major` VARCHAR(100) DEFAULT 'Rekayasa Perangkat Lunak / Teknik Informatika',
  `avatar_url` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 2. Table: projects
-- Menyimpan kategori proyek besar (misal: PSAJ, PKL, UKK)
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `projects` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `color_code` VARCHAR(20) DEFAULT '#18181B',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 3. Table: tasks
-- Menyimpan kartu Kanban (To Do, In Progress, Done)
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `project_id` VARCHAR(64) NULL,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `status` ENUM('todo', 'in_progress', 'done') NOT NULL DEFAULT 'todo',
  `progress_current` INT DEFAULT 0,
  `progress_total` INT DEFAULT 10,
  `due_date` VARCHAR(50) NULL,
  `is_urgent` BOOLEAN DEFAULT FALSE,
  `priority` ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  `comments_count` INT DEFAULT 0,
  `attachments_count` INT DEFAULT 0,
  `order_index` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 4. Table: calendar_events
-- Menyimpan agenda kegiatan (PSAJ, PKL, UKK) dari November s/d Maret
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `calendar_events` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `event_date` DATE NOT NULL,
  `time_range` VARCHAR(100) NOT NULL,
  `day_num` INT NOT NULL,
  `month` INT NOT NULL,
  `year` INT NOT NULL,
  `status` ENUM('scheduled', 'in_progress', 'completed') DEFAULT 'scheduled',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 5. Table: reminders
-- Menyimpan catatan pengingat cepat di sidebar
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `reminders` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `text` VARCHAR(255) NOT NULL,
  `completed` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 6. Table: notifications
-- Menyimpan riwayat pemberitahuan pengguna
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `time_ago` VARCHAR(50) DEFAULT 'Baru saja',
  `is_unread` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================================================
-- SEED DATA: Akun Khusus Muhammad Jankau Dausat Al Amin
-- Email: Isatdausat@gmail.com
-- Password: Isat123
-- Kegiatan: PSAJ, PKL, UKK (Rentang November 2026 s/d Maret 2027)
-- ========================================================================

-- A. Insert User Profile
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `school`, `major`, `avatar_url`)
VALUES (
  'user-isat',
  'Muhammad Jankau Dausat Al Amin',
  'Isatdausat@gmail.com',
  'Isat123',
  'Siswa Tingkat Akhir (Jurusan Kejuruan/Informatika)',
  'SMK Pusat Keunggulan',
  'Rekayasa Perangkat Lunak',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'
)
ON DUPLICATE KEY UPDATE 
  `name` = VALUES(`name`);

-- B. Insert Projects for Muhammad Jankau Dausat Al Amin
INSERT INTO `projects` (`id`, `user_id`, `name`, `description`, `color_code`)
VALUES
  ('proj-psaj', 'user-isat', 'PSAJ (Penilaian Sumatif Akhir Jenjang)', 'Ujian akhir penentu kelulusan tingkat akhir jenjang sekolah', '#18181B'),
  ('proj-pkl', 'user-isat', 'PKL (Praktik Kerja Lapangan)', 'Pelaksanaan praktik kerja industri dan penyusunan laporan teknis', '#27272A'),
  ('proj-ukk', 'user-isat', 'UKK (Uji Kompetensi Keahlian)', 'Uji sertifikasi keahlian kejuruan standar BNSP / LSP-P1', '#09090B')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- C. Insert Kanban Tasks (November 2026 s/d Maret 2027)
-- Catatan: Pengguna baru yang mendaftar TIDAK AKAN memiliki tasks ini (tasks kosong)
INSERT INTO `tasks` (`id`, `user_id`, `project_id`, `title`, `subtitle`, `status`, `progress_current`, `progress_total`, `due_date`, `is_urgent`, `priority`, `comments_count`, `attachments_count`, `order_index`)
VALUES
  -- TO DO COLUMN (Tugas Mendatang)
  ('task-isat-1', 'user-isat', 'proj-ukk', 'Uji Coba Pra-UKK dan Verifikasi Soal Paket 2', 'Persiapan Uji Kompetensi Keahlian', 'todo', 7, 10, '15 Jan 2027', 0, 'high', 4, 3, 1),
  ('task-isat-2', 'user-isat', 'proj-psaj', 'Simulasi CBT Ujian PSAJ Teori Tahap 1', 'Penilaian Sumatif Akhir Jenjang', 'todo', 4, 10, '22 Jan 2027', 1, 'urgent', 6, 2, 2),
  ('task-isat-3', 'user-isat', 'proj-ukk', 'Pelaksanaan UKK Mandiri bersama Asesor BNSP', 'Uji Kompetensi Keahlian Utama', 'todo', 2, 10, '20 Feb 2027', 1, 'urgent', 8, 5, 3),
  ('task-isat-4', 'user-isat', 'proj-psaj', 'Pelaksanaan PSAJ Utama & Pleno Kelulusan', 'Penilaian Sumatif Akhir Jenjang', 'todo', 0, 10, '12 Mar 2027', 0, 'medium', 3, 1, 4),

  -- IN PROGRESS COLUMN (Tugas Sedang Berjalan - November/Desember 2026)
  ('task-isat-5', 'user-isat', 'proj-pkl', 'Penyusunan Draf Laporan PKL Industri Bab 1-3', 'Praktik Kerja Lapangan (PKL)', 'in_progress', 5, 10, '25 Nov 2026', 1, 'urgent', 7, 8, 1),
  ('task-isat-6', 'user-isat', 'proj-pkl', 'Implementasi Modul Proyek Industri Mitra PKL', 'Praktik Kerja Lapangan (PKL)', 'in_progress', 6, 10, '10 Des 2026', 0, 'high', 12, 14, 2),
  ('task-isat-7', 'user-isat', 'proj-psaj', 'Pengumpulan Portofolio & Tugas PSAJ Mandiri', 'Penilaian Sumatif Akhir Jenjang', 'in_progress', 4, 10, '18 Des 2026', 1, 'urgent', 5, 4, 3),
  ('task-isat-8', 'user-isat', 'proj-pkl', 'Bimbingan Laporan Akhir bersama Pembimbing PKL', 'Praktik Kerja Lapangan (PKL)', 'in_progress', 3, 10, '08 Jan 2027', 0, 'medium', 2, 2, 4),

  -- DONE COLUMN (Tugas yang Telah Selesai - November 2026)
  ('task-isat-9', 'user-isat', 'proj-pkl', 'Penyerahan Surat Pengantar & Masuk Industri PKL', 'Praktik Kerja Lapangan (PKL)', 'done', 10, 10, '03 Nov 2026', 0, 'high', 2, 4, 1),
  ('task-isat-10', 'user-isat', 'proj-psaj', 'Pendaftaran & Verifikasi Biodata Peserta PSAJ', 'Penilaian Sumatif Akhir Jenjang', 'done', 10, 10, '07 Nov 2026', 0, 'medium', 1, 2, 2),
  ('task-isat-11', 'user-isat', 'proj-ukk', 'Pemilihan Paket Soal & Pembekalan Teknis UKK', 'Uji Kompetensi Keahlian (UKK)', 'done', 10, 10, '10 Nov 2026', 0, 'high', 4, 3, 3)
ON DUPLICATE KEY UPDATE 
  `title` = VALUES(`title`),
  `status` = VALUES(`status`),
  `due_date` = VALUES(`due_date`);

-- D. Insert Calendar Events (November 2026 s/d Maret 2027)
INSERT INTO `calendar_events` (`id`, `user_id`, `title`, `category`, `event_date`, `time_range`, `day_num`, `month`, `year`, `status`)
VALUES
  -- November 2026
  ('evt-isat-1', 'user-isat', 'Monitoring & Evaluasi PKL Industri Minggu Ke-2', 'PKL Industri', '2026-11-14', '08:00 AM - 12:00 PM', 14, 11, 2026, 'scheduled'),
  ('evt-isat-2', 'user-isat', 'Simulasi CBT Ujian PSAJ Teori', 'PSAJ Sekolah', '2026-11-20', '08:00 AM - 11:30 AM', 20, 11, 2026, 'scheduled'),
  ('evt-isat-3', 'user-isat', 'Batas Pengumpulan Draf Laporan PKL', 'PKL Industri', '2026-11-25', '11:59 PM', 25, 11, 2026, 'scheduled'),
  
  -- Desember 2026
  ('evt-isat-4', 'user-isat', 'Kunjungan Guru Pembimbing ke Industri PKL', 'PKL Industri', '2026-12-10', '09:00 AM - 02:00 PM', 10, 12, 2026, 'scheduled'),
  ('evt-isat-5', 'user-isat', 'Penilaian Kinerja Industri PKL Tengah Periode', 'PKL Industri', '2026-12-22', '01:00 PM - 03:30 PM', 22, 12, 2026, 'scheduled'),

  -- Januari 2027
  ('evt-isat-6', 'user-isat', 'Verifikasi Portofolio & Uji Coba Pra-UKK', 'UKK Kejuruan', '2027-01-15', '08:30 AM - 03:00 PM', 15, 1, 2027, 'scheduled'),
  ('evt-isat-7', 'user-isat', 'Ujian Praktik PSAJ Kejuruan Tahap 1', 'PSAJ Sekolah', '2027-01-26', '08:00 AM - 01:00 PM', 26, 1, 2027, 'scheduled'),

  -- Februari 2027
  ('evt-isat-8', 'user-isat', 'Penarikan Siswa PKL & Sidang Seminar Laporan', 'PKL Industri', '2027-02-06', '08:00 AM - 04:00 PM', 6, 2, 2027, 'scheduled'),
  ('evt-isat-9', 'user-isat', 'Uji Kompetensi Keahlian (UKK) Mandiri & BNSP', 'UKK Kejuruan', '2027-02-20', '08:00 AM - 04:30 PM', 20, 2, 2027, 'scheduled'),

  -- Maret 2027
  ('evt-isat-10', 'user-isat', 'Pelaksanaan PSAJ Utama Tingkat Akhir', 'PSAJ Sekolah', '2027-03-08', '07:30 AM - 12:30 PM', 8, 3, 2027, 'scheduled'),
  ('evt-isat-11', 'user-isat', 'Verifikasi Nilai Pleno Kelulusan UKK & PSAJ', 'PSAJ & UKK', '2027-03-22', '09:00 AM - 02:00 PM', 22, 3, 2027, 'scheduled')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- E. Insert Quick Reminders
INSERT INTO `reminders` (`id`, `user_id`, `text`, `completed`)
VALUES
  ('rem-isat-1', 'user-isat', 'Tandatangan lembar pengesahan laporan PKL ke pembimbing', 0),
  ('rem-isat-2', 'user-isat', 'Cetak kartu peserta PSAJ 2026/2027', 0),
  ('rem-isat-3', 'user-isat', 'Siapkan alat & bahan untuk uji paket keahlian UKK', 1),
  ('rem-isat-4', 'user-isat', 'Periksa logbook kegiatan harian industri PKL', 0)
ON DUPLICATE KEY UPDATE `text` = VALUES(`text`);

-- F. Insert Initial Notifications
INSERT INTO `notifications` (`id`, `user_id`, `title`, `description`, `time_ago`, `is_unread`)
VALUES
  ('notif-isat-1', 'user-isat', 'Jadwal PKL & PSAJ Diperbarui', 'Jadwal rangkaian kegiatan PSAJ, PKL, dan UKK November-Maret telah disinkronkan ke kalender.', '10 mnt lalu', 1),
  ('notif-isat-2', 'user-isat', 'Verifikasi Data Siswa Sukses', 'Profil akun Muhammad Jankau Dausat Al Amin telah terverifikasi di pangkalan data.', '1 jam lalu', 1)
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);
