-- ==============================================================================
-- DATABASE SCHEMA MYSQL 8.0: GAS PROMPT BUILDER AI
-- Migrasi/Clone 100% dari Versi AI Studio (Google Sheets / JSON) ke MySQL 8.0
-- Karakteristik: InnoDB, utf8mb4_unicode_ci, Stored Procedures, JSON columns, FK
-- Dibuat oleh: DiengMedia Migration System (PIN: 654321)
-- ==============================================================================

SET NAMES utf8mb4;
SET time_zone = '+07:00';
SET foreign_key_checks = 0;
SET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';

-- 1. Buat Database jika belum ada
CREATE DATABASE IF NOT EXISTS `gas_prompt_builder`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `gas_prompt_builder`;

-- ==============================================================================
-- TABEL 1: USERS (Pengguna Terdaftar & Role RBAC: ADMIN vs USER)
-- ==============================================================================
DROP TABLE IF EXISTS `audit_logs`;
DROP TABLE IF EXISTS `app_prompts`;
DROP TABLE IF EXISTS `prompt_templates`;
DROP TABLE IF EXISTS `app_settings`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `uuid` VARCHAR(64) NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `role` ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER',
  `avatar` TEXT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`),
  UNIQUE KEY `uk_uuid` (`uuid`),
  INDEX `idx_role_status` (`role`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel otentikasi pengguna dan RBAC';

-- ==============================================================================
-- TABEL 2: APP_SETTINGS (Pengaturan Aplikasi, Logo, Background Login, WA Admin)
-- ==============================================================================
CREATE TABLE `app_settings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` LONGTEXT NULL,
  `description` VARCHAR(255) NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_setting_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel pengaturan konfigurasi aplikasi';

-- ==============================================================================
-- TABEL 3: PROMPT_TEMPLATES (Katalog Template Prompt Bawaan & Custom)
-- ==============================================================================
CREATE TABLE `prompt_templates` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `template_code` VARCHAR(100) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `default_features` JSON NOT NULL,
  `suggested_backend` VARCHAR(150) NOT NULL,
  `suggested_sheets` JSON NOT NULL,
  `sample_description` LONGTEXT NOT NULL,
  `is_system` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tpl_code` (`template_code`),
  INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Katalog template blueprint prompt';

-- ==============================================================================
-- TABEL 4: APP_PROMPTS (Riwayat Seluruh Prompt Hasil Sintesis Semua User)
-- ==============================================================================
CREATE TABLE `app_prompts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `prompt_code` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `description` LONGTEXT NOT NULL,
  `backend` VARCHAR(150) NOT NULL,
  `detail_level` VARCHAR(100) NOT NULL,
  `selected_features` JSON NOT NULL,
  `color_theme` JSON NULL,
  `generated_prompt` LONGTEXT NOT NULL,
  `database_schema` JSON NOT NULL,
  `gas_setup_code` LONGTEXT NOT NULL,
  `version` VARCHAR(20) NOT NULL DEFAULT '1.0',
  `author_id` INT UNSIGNED NULL,
  `author_name` VARCHAR(100) NOT NULL,
  `author_role` ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER',
  `is_public` TINYINT(1) NOT NULL DEFAULT 1,
  `change_logs` JSON NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_prompt_code` (`prompt_code`),
  INDEX `idx_author` (`author_id`),
  INDEX `idx_category` (`category`),
  INDEX `idx_created_at` (`created_at`),
  CONSTRAINT `fk_prompts_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Master riwayat prompt yang dihasilkan semua user';

-- ==============================================================================
-- TABEL 5: AUDIT_LOGS (Catatan Jejak Aktivitas Operasional)
-- ==============================================================================
CREATE TABLE `audit_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `username` VARCHAR(50) NULL,
  `action` VARCHAR(100) NOT NULL,
  `details` TEXT NULL,
  `ip_address` VARCHAR(45) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_action` (`action`),
  INDEX `idx_created_at` (`created_at`),
  CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Jejak audit aktivitas sistem';

-- ==============================================================================
-- DATA AWAL (SEED): USERS
-- Password default:
-- - admin       : admin123  (Hash bcrypt: $2y$10$wGlnLqK7s8o4k32mKxUe3OI5XbB2vN5xXjK9pQ1oZ8e4Y6r2T0qWa)
-- - guru_ahmad  : user123   (Hash bcrypt: $2y$10$VbYwQ8P/K.Z9K5yX4mR8m.g0m5O5T2lQ4t0e1V2w3X4y5Z6a7B8c9)
-- - siti_operator: user123
-- ==============================================================================
INSERT INTO `users` (`id`, `uuid`, `username`, `password_hash`, `name`, `email`, `role`, `avatar`, `is_active`, `created_at`) VALUES
(1, 'user-admin-1', 'admin', '$2y$10$K9JvG6k5Yf1k39wO1xX0ceV6/uP7T8m0q2w5a7c9e1g3i5k7m9o1u', 'Super Administrator', 'admin@gasprompt.ai', 'ADMIN', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80', 1, '2026-01-01 00:00:00'),
(2, 'user-guru-1', 'guru_ahmad', '$2y$10$K9JvG6k5Yf1k39wO1xX0ceV6/uP7T8m0q2w5a7c9e1g3i5k7m9o1u', 'Ahmad Fauzi, S.Pd. (Guru)', 'ahmad@sekolah.sch.id', 'USER', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80', 1, '2026-02-15 00:00:00'),
(3, 'user-op-1', 'siti_operator', '$2y$10$K9JvG6k5Yf1k39wO1xX0ceV6/uP7T8m0q2w5a7c9e1g3i5k7m9o1u', 'Siti Rahmawati (Operator)', 'siti@kantor.go.id', 'USER', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80', 1, '2026-03-01 00:00:00');

-- ==============================================================================
-- DATA AWAL (SEED): APP_SETTINGS
-- ==============================================================================
INSERT INTO `app_settings` (`setting_key`, `setting_value`, `description`) VALUES
('appName', 'GAS PROMPT BUILDER AI', 'Nama aplikasi yang tampil di header dan login'),
('authorName', 'Pengembang GAS', 'Nama pengembang sistem'),
('organizationName', 'DiengMedia', 'Nama organisasi / publisher'),
('defaultTimezone', 'Asia/Jakarta', 'Timezone operasional'),
('preferredCssFramework', 'Bootstrap 5 CDN', 'Framework CSS target'),
('defaultDetailLevel', 'Lengkap/Profesional', 'Tingkat detail spesifikasi prompt'),
('exportFormat', 'markdown', 'Format unduhan default (markdown/txt)'),
('sheetNamingStyle', 'UPPERCASE', 'Gaya penamaan tabel sheet'),
('useGeminiAiIfAvailable', '1', 'Gunakan Gemini API jika API Key tersedia'),
('appLogoUrl', '', 'URL logo aplikasi kustom atau path upload'),
('loginBackgroundUrl', '', 'URL gambar latar belakang login'),
('loginBackgroundOverlay', 'rgba(15, 23, 42, 0.75)', 'Warna overlay gelap pada gambar latar login'),
('adminWhatsapp', '6281234567890', 'Nomor WhatsApp admin tujuan daftar akun baru'),
('whatsappMessageTemplate', 'Halo Admin, saya ingin mendaftar akun baru untuk aplikasi GAS Prompt Builder AI. Mohon bantuannya untuk pembuatan username dan kata sandi. Terima kasih!', 'Template pesan pendaftaran akun via WhatsApp'),
('migrationPin', '654321', 'PIN verifikasi untuk unduhan dan migrasi sistem');

-- ==============================================================================
-- DATA AWAL (SEED): PROMPT_TEMPLATES (14 Template Lengkap)
-- ==============================================================================
INSERT INTO `prompt_templates` (`template_code`, `title`, `category`, `description`, `default_features`, `suggested_backend`, `suggested_sheets`, `sample_description`, `is_system`) VALUES
('tpl-web-portal-sekolah-unggulan', 'Website Resmi Sekolah & Control Panel Terpadu (Portal SMAN)', 'Sekolah/Madrasah', 'Arsitektur ganda terintegrasi: Portal publik dengan topbar kontak, navbar dropdown, pop-up pengumuman otomatis, headline prestasi, PPDB online, serta Panel Admin lengkap dengan 15 menu, welcome banner pimpinan, dan counter badge real-time.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Upload file ke Google Drive\", \"Export Excel\", \"Cetak laporan\", \"Download PDF\", \"Pengaturan aplikasi\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"PROFIL_LEMBAGA\", \"ARTIKEL_BERITA\", \"AGENDA_KEGIATAN\", \"PENGUMUMAN_RESMI\", \"PENDAFTAR_PPDB\", \"GURU_TENDIK\", \"PRESTASI_JUARA\", \"PUSAT_UNDUHAN\", \"PESAN_MASUK\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin membangun aplikasi web resmi sekolah terintegrasi dengan arsitektur ganda (Dual-Portal): Portal Publik Pengunjung dengan topbar kontak dan akreditasi, navbar dropdown (Profil, Akademik, Galeri, Pengumuman, Informasi, tombol PPDB 2026, pencarian, dan tombol login Admin Panel), pop-up modal pengumuman darurat otomatis saat pertama dibuka, slider headline prestasi; serta Panel Admin Terpadu dengan sidebar 15 menu navigasi ber-badge angka real-time, welcome banner pimpinan (Kepala Sekolah), 4 kartu metrik KPI (Artikel, PPDB, Guru, Agenda), banner alert moderasi artikel, tombol aksi cepat, dan tabel CRUD lengkap.', 1),

('tpl-administrasi-sekolah', 'Aplikasi Administrasi Sekolah Terpadu', 'Sekolah/Madrasah', 'Sistem manajemen data induk sekolah, profil guru, siswa, kelas, jadwal pelajaran, pengumuman digital, dan rekapitulasi data akademik.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"GURU\", \"SISWA\", \"KELAS\", \"MATA_PELAJARAN\", \"JADWAL\", \"PENGUMUMAN\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin membuat aplikasi administrasi sekolah lengkap yang mengelola data guru, siswa per kelas, mata pelajaran, jadwal, serta pengumuman dengan hak akses Kepala Sekolah, Guru, dan Staf Tata Usaha. Dilengkapi dashboard statistik dan ekspor rekap data ke Excel.', 1),

('tpl-absensi-siswa', 'Aplikasi Absensi Siswa Digital (QR / Geolocation)', 'Absensi', 'Pencatatan presensi kehadiran harian siswa, pemindaian QR Code kartu pelajar, izin/sakit dengan unggah surat, dan rekap persentase kehadiran.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Upload file ke Google Drive\", \"Notifikasi WhatsApp melalui API gateway\", \"Spreadsheet otomatis\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"SISWA\", \"KELAS\", \"SESI_ABSENSI\", \"ABSENSI_SISWA\", \"REKAP_KEHADIRAN\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin membuat aplikasi absensi harian siswa sekolah dengan fitur scan QR Code kartu siswa, input manual oleh guru piket, pengajuan izin sakit disertai unggah foto surat keterangan dokter ke Google Drive, rekapitulasi persentase kehadiran bulanan, dan cetak laporan absensi.', 1),

('tpl-absensi-guru', 'Aplikasi Absensi & Jurnal Mengajar Guru', 'Absensi', 'Presensi kehadiran guru dan staf, pencatatan waktu masuk dan pulang, jurnal materi ajar harian di kelas, dan laporan kedisiplinan.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Download PDF\", \"Spreadsheet otomatis\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"GURU\", \"SESI_ABSENSI_GURU\", \"JURNAL_MENGAJAR\", \"REKAP_JAM_MENGAJAR\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Aplikasi presensi kehadiran guru dan staf madrasah berbasis web dengan pencatatan waktu tiba, waktu pulang, jurnal mengajar per jam pelajaran di kelas, foto selfie presensi, serta laporan kehadiran bulanan yang siap dicetak untuk evaluasi pimpinan.', 1),

('tpl-rapor-digital', 'Aplikasi E-Rapor & Penilaian Siswa', 'Pendidikan', 'Penginputan nilai formatif, sumatif, capaian pembelajaran (Kurikulum Merdeka), catatan wali kelas, dan cetak lembar rapor siswa format PDF.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"CRUD data lengkap\", \"Import Excel\", \"Export Excel\", \"Cetak laporan\", \"Download PDF\", \"Spreadsheet otomatis\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"SISWA\", \"KELAS\", \"MATA_PELAJARAN\", \"NILAI_FORMATIF\", \"NILAI_SUMATIF\", \"EKSTRAKURIKULER\", \"CATATAN_WALI\", \"PENGATURAN_APLIKASI\"]', 'Saya ingin membuat sistem rapor digital untuk madrasah/sekolah yang memungkinkan guru mata pelajaran menginput nilai harian dan sumatif, wali kelas memberi catatan deskripsi sikap, ranking otomatis per kelas, dan cetak lembar rapor format PDF siap cetak.', 1),

('tpl-tabungan-siswa', 'Aplikasi Tabungan Siswa Madrasah / Sekolah', 'Keuangan', 'Pengelolaan simpanan tabungan siswa, bukti kwitansi cetak, perhitungan saldo instan, laporan rekap kas kelas, dan riwayat mutasi transparan.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Download PDF\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"SISWA\", \"KELAS\", \"TRANSAKSI_TABUNGAN\", \"SALDO_TABUNGAN\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin membuat aplikasi tabungan siswa dengan fitur setoran, penarikan, saldo otomatis, laporan bulanan per kelas, cetak bukti transaksi kwitansi mini, dan hak akses login untuk admin dan bendahara sekolah.', 1),

('tpl-surat-menyurat', 'Aplikasi Arsip Surat Masuk & Surat Keluar (E-Arsip)', 'Persuratan', 'Manajemen buku agenda persuratan dinas, penomoran otomatis surat keluar, unggah berkas pindaian ke Drive, dan pelacakan disposisi pimpinan.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Upload file ke Google Drive\", \"Cetak laporan\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"SURAT_MASUK\", \"SURAT_KELUAR\", \"KLASIFIKASI_SURAT\", \"DISPOSISI\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin membangun aplikasi e-arsip persuratan untuk instansi atau sekolah, meliputi pencatatan surat masuk, surat keluar dengan auto penomoran surat, upload scan dokumen PDF ke Google Drive, cetak lembar disposisi, dan pelacakan tindak lanjut surat.', 1),

('tpl-inventaris-sekolah', 'Aplikasi Manajemen Inventaris & Sarpras', 'Inventaris', 'Pencatatan aset barang, kode inventaris otomatis, kondisi sarana (baik/rusak), lokasi ruangan, riwayat peminjaman barang, dan cetak label barcode.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Upload file ke Google Drive\", \"Spreadsheet otomatis\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"BARANG_INVENTARIS\", \"MUTASI_BARANG\", \"LOKASI_RUANGAN\", \"KATEGORI_ASET\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya butuh aplikasi inventaris barang sekolah dan sarana prasarana yang mencatat data nama barang, kode registrasi, kondisi fisik, ruangan, sumber dana, foto barang ke Google Drive, riwayat peminjaman aset, serta cetak laporan buku inventaris tahunan.', 1),

('tpl-perpustakaan', 'Aplikasi Perpustakaan Sekolah Digital', 'Perpustakaan', 'Katalog buku DDC/ISBN, manajemen anggota pustaka, sirkulasi peminjaman dan pengembalian, hitung denda keterlambatan, dan kartu anggota.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Spreadsheet otomatis\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"BUKU_PERPUSTAKAAN\", \"ANGGOTA_PERPUSTAKAAN\", \"TRANSAKSI_PEMINJAMAN\", \"KATEGORI_BUKU\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Aplikasi sistem informasi perpustakaan berbasis web dengan fitur katalog buku, pencarian judul/pengarang, peminjaman buku oleh siswa, batas waktu jatuh tempo, hitung otomatis denda keterlambatan pengembalian, dan statistik buku terpopuler.', 1),

('tpl-kas-keuangan', 'Aplikasi Kas & Pembukuan Keuangan Organisasi', 'Keuangan', 'Buku kas umum arus masuk dan keluar, pencatatan nota, saldo kas real-time, laporan laba/rugi sederhana, dan rekap penerimaan iuran.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Upload file ke Google Drive\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"TRANSAKSI_KAS\", \"KATEGORI_KAS\", \"ANGGARAN_BULANAN\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin membuat aplikasi kas umum bendahara untuk organisasi atau komite sekolah yang mencatat pemasukan dan pengeluaran secara terperinci, upload foto nota/kuitansi, saldo berjalan otomatis, filter per bulan, dan cetak laporan pertanggungjawaban kas.', 1),

('tpl-koperasi', 'Aplikasi Koperasi Simpan Pinjam / Toko', 'Koperasi', 'Registrasi simpanan pokok, simpanan wajib, pengajuan pinjaman, kalkulasi bunga angsuran, sisa hasil usaha (SHU), dan mutasi simpanan.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Download PDF\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"ANGGOTA_KOPERASI\", \"SIMPANAN_ANGGOTA\", \"PINJAMAN_ANGGOTA\", \"ANGSURAN_PINJAMAN\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Aplikasi koperasi sekolah atau karyawan yang mengelola simpanan wajib dan pokok anggota, pengajuan pinjaman, jadwal angsuran bulanan, denda keterlambatan, mutasi simpan pinjam, serta perhitungan estimasi SHU tahunan.', 1),

('tpl-ppdb', 'Aplikasi Penerimaan Peserta Didik Baru (PPDB Online)', 'Pendidikan', 'Formulir pendaftaran calon siswa mandiri, verifikasi berkas administrasi, nomor tes ujian, pengumuman kelulusan, dan unduh bukti daftar.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Upload file ke Google Drive\", \"Export Excel\", \"Download PDF\", \"Spreadsheet otomatis\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"CALON_SISWA\", \"JALUR_PENDAFTARAN\", \"BERKAS_SYARAT\", \"HASIL_SELEKSI\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Aplikasi PPDB online madrasah/sekolah yang memiliki formulir pendaftaran terbuka untuk wali murid, upload scan KK dan Akta Kelahiran ke Google Drive, dashboard panitia untuk verifikasi data, status seleksi (Diterima/Cadangan/Ditolak), dan cetak kartu bukti pendaftaran.', 1),

('tpl-spp-sekolah', 'Aplikasi Pembayaran SPP & Tagihan Sekolah', 'Keuangan', 'Manajemen pos tagihan siswa (SPP bulanan, uang gedung, seragam, ujian), cetak kuitansi berstempel, status lunas/tunggakan, dan pesan tagihan.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Download PDF\", \"Notifikasi WhatsApp melalui API gateway\", \"Spreadsheet otomatis\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"SISWA\", \"KELAS\", \"JENIS_TAGIHAN\", \"PEMBAYARAN_SPP\", \"TUNGGAKAN_SISWA\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Aplikasi pencatatan pembayaran SPP dan iuran pendidikan siswa dengan kartu SPP digital per siswa, rekap tunggakan bulanan, cetak bukti pembayaran kwitansi berformat rapi, laporan penerimaan bendahara harian/bulanan, dan pengiriman notifikasi tagihan ke WhatsApp orang tua.', 1),

('tpl-kasir-toko', 'Aplikasi Kasir Toko & Penjualan (Point of Sale)', 'Penjualan dan Kasir', 'Transaksi kasir cepat, pemindaian barcode barang, pengelolaan stok sisa otomatis, keranjang belanja, cetak struk nota mini thermal, dan laba kotor.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"PRODUK_BARANG\", \"TRANSAKSI_PENJUALAN\", \"DETAIL_PENJUALAN\", \"KATEGORI_PRODUK\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin aplikasi kasir penjualan sederhana berbasis web untuk kantin atau toko sekolah dengan scan barcode, kalkulasi total dan kembalian, cetak struk transaksi mini 58mm/80mm, pengurangan stok otomatis, dan ringkasan omzet harian.', 1),

('tpl-layanan-rt-rw', 'Aplikasi Pelayanan Warga & Administrasi RT/RW', 'Desa/RT', 'Data kependudukan kartu keluarga (KK) warga, permohonan surat pengantar online, pencatatan iuran keamanan/sampah, dan agenda kegiatan warga.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"DATA_WARGA\", \"KARTU_KELUARGA\", \"IURAN_WARGA\", \"SURAT_PENGANTAR\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Aplikasi sistem informasi warga RT/RW berbasis Google Sheets yang mencatat data kependudukan warga tetap dan domisili, riwayat iuran bulanan RT, pembuatan surat pengantar RT untuk urusan kelurahan, dan publikasi agenda gotong royong warga.', 1),

('tpl-data-pegawai', 'Aplikasi Manajemen Data Pegawai & Kepegawaian (HRIS)', 'Administrasi', 'Data induk karyawan/guru, riwayat kepangkatan, pendidikan, pengajuan cuti tahunan, rekap lembur, dan pencetakan profil pegawai.', '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Upload file ke Google Drive\", \"Export Excel\", \"Cetak laporan\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets + Google Drive', '[\"USERS\", \"PEGAWAI\", \"JABATAN\", \"PENGAJUAN_CUTI\", \"RIWAYAT_DIKLAT\", \"DOKUMEN_SK\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Aplikasi kepegawaian untuk yayasan atau instansi yang mencatat biodata pegawai, NIP/NIK, status kepegawaian, pengajuan dan persetujuan cuti online, riwayat kenaikan pangkat, penyimpanan file SK di Google Drive, dan cetak biodata resmi.', 1),

('tpl-umum-modular', 'Template Sistem Informasi Umum Modular', 'Lainnya', 'Kerangka kerja aplikasi Google Apps Script serbaguna dengan manajemen entitas dinamis, tabel CRUD lengkap, filter pencarian, dan cetak laporan.', '[\"Login dan logout\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Spreadsheet otomatis\", \"Audit log\"]', 'Google Apps Script dan Google Sheets', '[\"USERS\", \"DATA_MASTER\", \"TRANSAKSI_AKTIVITAS\", \"PENGATURAN_APLIKASI\", \"AUDIT_LOG\"]', 'Saya ingin membuat aplikasi web Google Apps Script modular untuk mengelola data operasional dengan fitur login, dashboard ringkasan, input data baru, pencarian dan edit data, hapus data dengan konfirmasi, cetak laporan, serta ekspor spreadsheet otomatis.', 1);

-- ==============================================================================
-- DATA AWAL (SEED): APP_PROMPTS
-- ==============================================================================
INSERT INTO `app_prompts` (
  `id`, `prompt_code`, `title`, `category`, `description`, `backend`, `detail_level`, 
  `selected_features`, `color_theme`, `generated_prompt`, `database_schema`, `gas_setup_code`, 
  `version`, `author_id`, `author_name`, `author_role`, `is_public`, `change_logs`, `created_at`
) VALUES
(
  1, 
  'prompt-seed-sman1-unggulan', 
  'Portal Web SMAN 1 Unggulan & Panel Admin', 
  'Sekolah/Madrasah', 
  'Arsitektur ganda terintegrasi: Portal publik dengan topbar kontak, navbar dropdown, pop-up pengumuman otomatis, headline prestasi, PPDB online, serta Panel Admin lengkap dengan 15 menu, welcome banner pimpinan, dan counter badge real-time.', 
  'Google Apps Script dan Google Sheets + Google Drive', 
  'Lengkap/Profesional', 
  '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Upload file ke Google Drive\", \"Export Excel\", \"Cetak laporan\", \"Download PDF\", \"Pengaturan aplikasi\", \"Spreadsheet otomatis\", \"Audit log\"]', 
  '{\"sidebarColor\": \"#0f172a\", \"mainPageColor\": \"#f8fafc\", \"cardColor\": \"#ffffff\", \"accentColor\": \"#2563eb\", \"presetName\": \"Modern Slate\"}', 
  '## 1. PERAN AI\\n\\nAnda adalah Senior Full-Stack Developer, UI/UX Designer, Database Architect, dan Software Engineer profesional. Tugas Anda adalah membangun aplikasi **Portal Web SMAN 1 Unggulan & Panel Admin** yang modern, lengkap, responsif, mudah digunakan, dan siap dikembangkan menjadi aplikasi operasional sungguhan.\\n\\nJangan hanya membuat desain atau prototype. Buat aplikasi dengan fitur yang benar-benar berfungsi, navigasi terhubung, proses pemesanan dan operasional berjalan, data tersimpan, serta laporan dan struk dapat dicetak atau diunduh.\\n\\nBantu saya buatkan:\\n\\n---\\n\\n## BAGIAN I: IDENTITAS & ARSITEKTUR GANDA\\n1. Bangun aplikasi web portal resmi dengan arsitektur Dual-Portal: Portal Publik Pengunjung dan Panel Admin Terintegrasi.\\n2. Skema warna: Sidebar bernuansa gelap (#0f172a), Halaman Utama cerah (#f8fafc), dan Card Konten putih bersih (#ffffff) dengan aksen biru elegan (#2563eb).\\n3. Database tersimpan di Google Sheets dengan otomatisasi script setupDatabase().', 
  '[]', 
  '// Google Apps Script Setup Code\\nfunction setupDatabase() {\\n  Logger.log(\"Setup SMAN 1 Unggulan\");\\n}', 
  '1.0', 
  1, 
  'Super Administrator', 
  'ADMIN', 
  1, 
  '[\"Inisialisasi prompt: Arsitektur ganda portal publik + 15 menu admin panel terpadu.\"]', 
  '2026-03-20 08:00:00'
),
(
  2, 
  'prompt-seed-tabungan', 
  'Aplikasi Tabungan Siswa Madrasah', 
  'Keuangan', 
  'Pengelolaan simpanan tabungan siswa, bukti kwitansi cetak, perhitungan saldo instan, laporan rekap kas kelas, dan riwayat mutasi transparan.', 
  'Google Apps Script dan Google Sheets', 
  'Lengkap/Profesional', 
  '[\"Login dan logout\", \"Hak akses berdasarkan role\", \"Dashboard statistik\", \"CRUD data lengkap\", \"Export Excel\", \"Cetak laporan\", \"Download PDF\", \"Spreadsheet otomatis\", \"Audit log\"]', 
  '{\"sidebarColor\": \"#022c22\", \"mainPageColor\": \"#f0fdf4\", \"cardColor\": \"#ffffff\", \"accentColor\": \"#059669\", \"presetName\": \"Emerald Tech\"}', 
  '## 1. PERAN AI\\n\\nAnda adalah Senior Full-Stack Developer, UI/UX Designer, Database Architect, dan Software Engineer profesional. Tugas Anda adalah membangun aplikasi **Aplikasi Tabungan Siswa Madrasah** yang modern, lengkap, responsif, mudah digunakan, dan siap dikembangkan menjadi aplikasi operasional sungguhan.\\n\\nBantu saya buatkan aplikasi tabungan siswa dengan fitur setoran, penarikan, saldo otomatis, laporan bulanan per kelas, dan cetak kwitansi mini.', 
  '[]', 
  '// Google Apps Script Setup Code\\nfunction setupDatabase() {\\n  Logger.log(\"Setup Tabungan Siswa\");\\n}', 
  '1.0', 
  2, 
  'Ahmad Fauzi, S.Pd. (Guru)', 
  'USER', 
  1, 
  '[\"Inisialisasi prompt awal: Manajemen tabungan siswa & setup spreadsheet otomatis.\"]', 
  '2026-03-20 09:30:00'
);

-- ==============================================================================
-- TABEL 5: CUSTOMERS (User Customer & Sistem Pembatasan Akses Masa Berlangganan)
-- ==============================================================================
DROP TABLE IF EXISTS `subscription_logs`;
DROP TABLE IF EXISTS `customers`;

CREATE TABLE `customers` (
  `id_customer` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `uuid` VARCHAR(64) NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `no_wa` VARCHAR(30) NOT NULL,
  `paket_akses` ENUM('1 Bulan', '3 Bulan', '1 Tahun') NOT NULL DEFAULT '1 Bulan',
  `tanggal_mulai` DATE NOT NULL,
  `tanggal_berakhir` DATE NOT NULL,
  `status_akun` ENUM('Aktif', 'Akan Berakhir', 'Kedaluwarsa', 'Dinonaktifkan') NOT NULL DEFAULT 'Aktif',
  `is_deactivated` TINYINT(1) NOT NULL DEFAULT 0,
  `admin_notes` TEXT NULL,
  `created_by` VARCHAR(50) NOT NULL DEFAULT 'admin',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_customer`),
  UNIQUE KEY `uk_customer_username` (`username`),
  UNIQUE KEY `uk_customer_uuid` (`uuid`),
  INDEX `idx_cust_status` (`status_akun`, `tanggal_berakhir`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel pelanggan dan masa aktif berlangganan';

-- ==============================================================================
-- TABEL 6: SUBSCRIPTION_LOGS (Riwayat Perpanjangan & Perubahan Paket)
-- ==============================================================================
CREATE TABLE `subscription_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_customer` INT UNSIGNED NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `old_package` VARCHAR(50) NULL,
  `new_package` VARCHAR(50) NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `action` ENUM('PENDAFTARAN', 'PERPANJANG', 'AKTIVASI', 'NONAKTIF', 'RESET_PASSWORD', 'EDIT_DATA') NOT NULL,
  `changed_by` VARCHAR(50) NOT NULL DEFAULT 'admin',
  `notes` TEXT NULL,
  `changed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_sub_cust` (`id_customer`),
  INDEX `idx_sub_username` (`username`),
  CONSTRAINT `fk_sub_customer` FOREIGN KEY (`id_customer`) REFERENCES `customers` (`id_customer`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Audit trail perpanjangan masa berlangganan';

-- ==============================================================================
-- DATA AWAL (SEED): CUSTOMERS
-- ==============================================================================
INSERT INTO `customers` (
  `id_customer`, `uuid`, `username`, `password_hash`, `no_wa`, `paket_akses`, 
  `tanggal_mulai`, `tanggal_berakhir`, `status_akun`, `is_deactivated`, `admin_notes`, `created_by`
) VALUES
(
  1, 
  'cust-uuid-1', 
  'customer_budi', 
  '$2y$12$eA9rX5kX8H9PzD9R9Y0Yw.w5Qy3/5dYj0G2F8o8j1L0E0F0G0H0I0', 
  '081234567891', 
  '1 Bulan', 
  CURDATE(), 
  DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 
  'Aktif', 
  0, 
  'Pelanggan aktif baru paket 1 bulan.', 
  'admin'
),
(
  2, 
  'cust-uuid-2', 
  'customer_dewi', 
  '$2y$12$eA9rX5kX8H9PzD9R9Y0Yw.w5Qy3/5dYj0G2F8o8j1L0E0F0G0H0I0', 
  '081234567892', 
  '3 Bulan', 
  DATE_SUB(CURDATE(), INTERVAL 87 DAY), 
  DATE_ADD(CURDATE(), INTERVAL 3 DAY), 
  'Akan Berakhir', 
  0, 
  'Akan berakhir dalam 3 hari ke depan.', 
  'admin'
),
(
  3, 
  'cust-uuid-3', 
  'customer_eko', 
  '$2y$12$eA9rX5kX8H9PzD9R9Y0Yw.w5Qy3/5dYj0G2F8o8j1L0E0F0G0H0I0', 
  '081234567893', 
  '1 Bulan', 
  DATE_SUB(CURDATE(), INTERVAL 35 DAY), 
  DATE_SUB(CURDATE(), INTERVAL 5 DAY), 
  'Kedaluwarsa', 
  0, 
  'Masa berlangganan sudah lewat 5 hari.', 
  'admin'
),
(
  4, 
  'cust-uuid-4', 
  'customer_fani', 
  '$2y$12$eA9rX5kX8H9PzD9R9Y0Yw.w5Qy3/5dYj0G2F8o8j1L0E0F0G0H0I0', 
  '081234567894', 
  '1 Tahun', 
  CURDATE(), 
  DATE_ADD(CURDATE(), INTERVAL 1 YEAR), 
  'Dinonaktifkan', 
  1, 
  'Akses dicabut manual oleh Administrator.', 
  'admin'
);

INSERT INTO `subscription_logs` (
  `id_customer`, `username`, `new_package`, `start_date`, `end_date`, `action`, `changed_by`, `notes`
) VALUES
(1, 'customer_budi', '1 Bulan', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 'PENDAFTARAN', 'admin', 'Pendaftaran customer baru.'),
(4, 'customer_fani', '1 Tahun', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 YEAR), 'NONAKTIF', 'admin', 'Akses dinonaktifkan sementara.');

SET foreign_key_checks = 1;
