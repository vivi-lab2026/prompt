# GAS PROMPT BUILDER AI & DATABASE GENERATOR
## Kloning Lengkap 100% Versi PHP Native 8.4 & MySQL 8.0
**Dihasilkan oleh Sistem Migrasi DiengMedia**  
**PIN Verifikasi Download & Migrasi:** `654321`

---

## 🚀 Ringkasan Proyek
Aplikasi ini adalah hasil migrasi dan kloning 100% fitur aplikasi Google AI Studio ke dalam arsitektur **PHP Native 8.4** dan database relasional **MySQL 8.0**. Seluruh fitur bawaan, tata letak antarmuka, kontrol hak akses (RBAC), skema generator, serta logika bisnis telah dipindahkan tanpa ada yang tertinggal.

---

## 🛠️ Fitur-Fitur yang Tersedia (100% Identik)
1. **Otentikasi & Role RBAC (Multi-User)**:
   - **Administrator (Full Akses)**: Akses ke seluruh menu, termasuk Generator Skema Spreadsheet, Kustomisasi Logo Aplikasi & Background Login, Pengaturan Kontak WA Admin, serta Manajemen Pengguna.
   - **User Umum**: Mengakses Dashboard Ringkasan, Formulir Pembuatan Prompt, Katalog Template Siap Pakai, dan Riwayat Prompt yang telah dibuat oleh seluruh pengguna terdaftar.
2. **Halaman Login Terstruktur Sesuai Spesifikasi**:
   - Logo Aplikasi (kustom atau bawaan)
   - Nama Aplikasi
   - Subteks: *"Silakan masukkan kredensial akun terdaftar Anda untuk melanjutkan."*
   - Field Username & Kata Sandi (dengan tombol sembunyikan/tampilkan)
   - Tombol Login
   - *"Belum memiliki akun terdaftar? Daftar Akun Baru"* yang terhubung langsung ke WhatsApp Admin
   - Pintasan akun pengujian instan
   - Catatan kaki: `by DiengMedia`
   - Dukungan background gambar kustom dengan dark overlay
3. **Sidebar Navigasi Modern**:
   - Layout sidebar vertikal di sebelah kiri (`bg-slate-900`) dengan kontras elegan terhadap konten utama.
   - Indikator menu aktif, counter badge jumlah riwayat prompt.
   - Kartu profil pengguna aktif dan tombol Logout di bagian bawah sidebar.
   - Catatan kaki `by DiengMedia`.
   - Drawer responsif untuk tampilan layar seluler/tablet.
4. **Dashboard Statistik**:
   - Kartu metrik total prompt, total template, kategori aktif, dan status hak akses.
   - Banner pintasan cepat dan daftar 6 prompt terbaru.
5. **Buat Prompt Spesifikasi GAS**:
   - Pilihan 14+ Kategori, opsi arsitektur backend, tingkat detail.
   - 16 checklist fitur lengkap.
   - Preset skema warna kontras serasi (Modern Slate, Corporate Navy, Emerald Tech, dll.) dengan color picker individual untuk Sidebar Menu, Halaman Utama, dan Card Konten.
   - Sintesis puluhan poin spesifikasi terstruktur, skema sheet lengkap, dan kode Google Apps Script mandiri `setupDatabase()`.
6. **Master Hasil Prompt (Prompt Result)**:
   - Tampilan format Markdown rapi.
   - Salin ke clipboard 1-klik.
   - Unduh file `.md` atau `.txt`.
   - Fitur revisi prompt dengan penambahan catatan versi otomatis (v1.0 -> v1.1).
   - Penampil visual skema sheet database dan kode `setupDatabase()`.
7. **Katalog 14 Template Prompt Siap Pakai**:
   - Pencarian real-time dan filter kategori.
   - Tombol *"Gunakan Template Ini"* yang langsung memuat formulir pembuatan.
8. **Riwayat Prompt**:
   - Daftar seluruh prompt tersimpan di MySQL 8.0 dengan pencarian keyword, preview, salin, dan hapus (dengan proteksi izin).
9. **Generator Skema Spreadsheet (Admin Only)**:
   - Visualisasi tabel, header kolom, tipe data, validasi, dan contoh data.
   - Ekspor kode Google Apps Script `setupDatabase()`.
   - Ekspor DDL SQL MySQL 8.0 `CREATE TABLE`.
10. **Pengaturan & Manajemen Pengguna (Admin Only)**:
    - Kustomisasi nama aplikasi, organisasi, nomor WhatsApp admin, template pesan WhatsApp.
    - Upload file logo aplikasi & background login ke folder `/uploads`.
    - Tambah user baru, ubah role (ADMIN/USER), toggle status aktif/nonaktif, dan hapus user.

---

## 🔑 Kredensial Akun Bawaan (Default Seed)
| Role | Username | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin` | `admin123` | Super Administrator (Full Akses) |
| **USER** | `guru_ahmad` | `user123` | User Umum (Guru) |
| **USER** | `siti_operator` | `user123` | User Umum (Operator) |

---

## ⚙️ Panduan Instalasi Cepat

### Metode 1: Menggunakan Web Migration Wizard (`migrate.php`)
1. Salin seluruh isi folder `app_phpsql` ke web root server Anda:
   - **XAMPP**: `C:\xampp\htdocs\app_phpsql\`
   - **Laragon**: `C:\laragon\www\app_phpsql\`
   - **Linux / VPS**: `/var/www/html/app_phpsql/`
2. Pastikan layanan Apache dan MySQL sudah berjalan.
3. Buka browser dan kunjungi:
   `http://localhost/app_phpsql/migrate.php`
4. Masukkan parameter koneksi MySQL Anda (Host: `127.0.0.1`, User: `root`, Password dikosongkan jika default XAMPP).
5. Masukkan **PIN Verifikasi:** `654321`.
6. Klik **"Jalankan Migrasi & Setup Database MySQL 8.0"**.
7. Sistem akan otomatis membuat database `gas_prompt_builder`, seluruh tabel, dan mengisi data awal.
8. Klik link login dan masuk dengan username `admin` dan password `admin123`.

### Metode 2: Impor Manual via phpMyAdmin
1. Buka phpMyAdmin di browser (`http://localhost/phpmyadmin`).
2. Buat database baru bernama `gas_prompt_builder`.
3. Klik menu **Import**, pilih file `database.sql` yang ada di dalam folder `app_phpsql/`.
4. Klik **Go / Kirim** untuk mengeksekusi impor.
5. Buka `http://localhost/app_phpsql/` di browser.

### Metode 3: Command Line (CLI)
```bash
cd /path/to/app_phpsql
mysql -u root -p < database.sql
php -S localhost:8000
```
Buka browser pada `http://localhost:8000`.

---

## 📂 Struktur Berkas Proyek
```text
app_phpsql/
├── config/
│   ├── database.php          # Koneksi PDO MySQL 8.0
│   ├── auth.php              # Otentikasi sesi & otorisasi RBAC (ADMIN vs USER)
│   └── config.php            # Loader pengaturan sistem dari tabel MySQL app_settings
├── helpers/
│   ├── prompt_generator.php  # Generator sintesis master prompt GAS 50-poin
│   ├── schema_generator.php  # Generator skema tabel Google Sheets & MySQL
│   ├── gas_generator.php     # Generator kode Google Apps Script setupDatabase()
│   └── utils.php             # Utilitas keamanan, sanitasi, upload file
├── includes/
│   ├── header.php            # Template HTML Header, Tailwind CSS & Lucide Icons
│   ├── sidebar.php           # Sidebar navigasi modern Dark Slate (bg-slate-900)
│   ├── topbar.php            # Bar atas halaman dengan indikator user
│   └── footer.php            # Catatan kaki "by DiengMedia"
├── api/
│   └── generate_prompt.php   # API endpoint sintesis prompt AJAX
├── uploads/                  # Direktori penyimpanan logo dan background yang diunggah
├── database.sql              # Master skema MySQL 8.0 + seluruh data seed
├── migrate.php               # Skrip migrasi web/CLI dengan verifikasi PIN 654321
├── index.php                 # Halaman Dashboard
├── login.php                 # Halaman Login sesuai spesifikasi card
├── logout.php                # Proses keluar akun
├── create.php                # Halaman Buat Prompt Baru & Palet Warna
├── result.php                # Halaman Hasil Prompt, Revisi, dan Unduh
├── templates.php             # Katalog 14 Template Prompt
├── history.php               # Riwayat Prompt Semua User
├── spreadsheet.php           # Generator Skema Spreadsheet & SQL DDL
├── settings.php              # Pengaturan Administrator & Manajemen User
├── .env.example              # Template konfigurasi environment
└── README.md                 # Dokumentasi panduan ini
```

---
**Catatan Kaki**: Dibuat dan dikembangkan oleh **DiengMedia** &bull; 2026
