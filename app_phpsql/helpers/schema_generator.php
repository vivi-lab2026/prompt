<?php
declare(strict_types=1);

/**
 * Generator Skema Database Spreadsheet & Relasional (PHP 8.4)
 * GAS PROMPT BUILDER AI
 */

function generateDatabaseSchema(array $params): array {
    $desc = strtolower($params['description'] ?? '');
    $category = strtolower($params['category'] ?? '');
    $features = $params['selectedFeatures'] ?? [];
    $style = $params['namingStyle'] ?? 'UPPERCASE';

    $formatName = function(string $name) use ($style): string {
        return match ($style) {
            'snake_case' => strtolower($name),
            'CamelCase' => str_replace(' ', '', ucwords(str_replace('_', ' ', strtolower($name)))),
            default => strtoupper($name)
        };
    };

    $schemas = [];

    // 1. USERS Sheet (Always present for RBAC and audit)
    $schemas[] = [
        'name' => $formatName('USERS'),
        'description' => 'Menyimpan kredensial akun pengguna, profil, dan hak akses (role).',
        'primaryKey' => 'id_user',
        'relations' => 'Direferensikan oleh kolom created_by atau user_id di seluruh tabel transaksi dan audit log.',
        'notes' => 'Kata sandi wajib dienkripsi/hash. Kolom status_aktif menentukan apakah akun diizinkan login.',
        'headers' => [
            ['name' => 'id_user', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID unik pengguna (USR-XXXX)', 'sampleValue' => 'USR-001', 'validationRule' => 'Format: USR-[0-9]{3,}'],
            ['name' => 'username', 'type' => 'STRING', 'required' => true, 'description' => 'Nama pengguna otentikasi login', 'sampleValue' => 'admin', 'validationRule' => 'Unik, tanpa spasi'],
            ['name' => 'password_hash', 'type' => 'STRING', 'required' => true, 'description' => 'Hash kata sandi terenkripsi (bcrypt / SHA-256)', 'sampleValue' => '$2y$10$wGlnLqK7s8o4...', 'validationRule' => 'String hash aman'],
            ['name' => 'nama_lengkap', 'type' => 'STRING', 'required' => true, 'description' => 'Nama lengkap personel / petugas', 'sampleValue' => 'Ahmad Dahlan, S.Pd', 'validationRule' => 'Teks max 100 char'],
            ['name' => 'role', 'type' => 'ENUM', 'required' => true, 'description' => 'Tingkatan hak akses', 'sampleValue' => 'Admin', 'validationRule' => 'Admin, Operator, User, Guru'],
            ['name' => 'email', 'type' => 'STRING', 'required' => false, 'description' => 'Alamat email aktif', 'sampleValue' => 'admin@sekolah.sch.id', 'validationRule' => 'Email valid'],
            ['name' => 'no_wa', 'type' => 'STRING', 'required' => false, 'description' => 'Nomor WhatsApp untuk verifikasi', 'sampleValue' => '081234567890', 'validationRule' => 'Format: 08[0-9]{8,12}'],
            ['name' => 'status_aktif', 'type' => 'ENUM', 'required' => true, 'description' => 'Status aktif akun', 'sampleValue' => 'Aktif', 'validationRule' => 'Aktif, Nonaktif'],
            ['name' => 'created_at', 'type' => 'DATETIME', 'required' => true, 'description' => 'Waktu pembuatan akun', 'sampleValue' => '2026-01-01 00:00:00', 'validationRule' => 'YYYY-MM-DD HH:mm:ss']
        ]
    ];

    // Cek domain spesifik
    $isTabungan = str_contains($desc, 'tabung') || str_contains($category, 'keuangan');
    $isAbsensi = str_contains($desc, 'absen') || str_contains($desc, 'presensi') || str_contains($category, 'absensi');
    $isSurat = str_contains($desc, 'surat') || str_contains($desc, 'arsip') || str_contains($category, 'persuratan');
    $isInventaris = str_contains($desc, 'inventaris') || str_contains($desc, 'aset') || str_contains($desc, 'barang') || str_contains($category, 'inventaris');
    $isPerpus = str_contains($desc, 'perpus') || str_contains($desc, 'buku') || str_contains($category, 'perpustakaan');
    $isKas = str_contains($desc, 'kas') || str_contains($desc, 'iuran') || str_contains($desc, 'rt') || str_contains($desc, 'desa');
    $isKoperasi = str_contains($desc, 'koperasi') || str_contains($desc, 'simpan pinjam');
    $isPenjualan = str_contains($desc, 'jual') || str_contains($desc, 'kasir') || str_contains($desc, 'pos') || str_contains($category, 'penjualan');
    $isSiswa = str_contains($desc, 'siswa') || str_contains($desc, 'santri') || str_contains($desc, 'sekolah') || $isTabungan || $isAbsensi;
    $isWebPortal = str_contains($desc, 'website') || str_contains($desc, 'portal') || str_contains($desc, 'sman') || str_contains($category, 'sekolah');

    // 2. KELAS Sheet
    if ($isSiswa || $isWebPortal) {
        $schemas[] = [
            'name' => $formatName('KELAS'),
            'description' => 'Master data tingkatan kelas, rombongan belajar, dan wali kelas.',
            'primaryKey' => 'id_kelas',
            'relations' => 'Direferensikan oleh sheet SISWA dan TRANSAKSI.',
            'notes' => 'Digunakan sebagai filter dropdown cepat pada seluruh laporan.',
            'headers' => [
                ['name' => 'id_kelas', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID unik kelas', 'sampleValue' => 'KLS-7A', 'validationRule' => 'Unik'],
                ['name' => 'nama_kelas', 'type' => 'STRING', 'required' => true, 'description' => 'Nama rombel', 'sampleValue' => 'Kelas 7-A', 'validationRule' => 'Wajib diisi'],
                ['name' => 'tingkat', 'type' => 'STRING', 'required' => true, 'description' => 'Tingkat pendidikan', 'sampleValue' => 'VII', 'validationRule' => 'VII, VIII, IX, X, XI, XII'],
                ['name' => 'wali_kelas', 'type' => 'STRING', 'required' => false, 'description' => 'Nama guru wali kelas', 'sampleValue' => 'Nurul Hidayah, S.Pd', 'validationRule' => 'Teks'],
                ['name' => 'tahun_ajaran', 'type' => 'STRING', 'required' => true, 'description' => 'Tahun pelajaran', 'sampleValue' => '2025/2026', 'validationRule' => 'Format YYYY/YYYY']
            ]
        ];

        // 3. SISWA Sheet
        $schemas[] = [
            'name' => $formatName('SISWA'),
            'description' => 'Data induk peserta didik/siswa lengkap dengan NISN dan nomor kontak orang tua.',
            'primaryKey' => 'id_siswa',
            'relations' => 'Foreign Key id_kelas merujuk ke tabel KELAS.',
            'notes' => 'Menjadi acuan identitas utama untuk seluruh transaksi tabungan, absensi, maupun SPP.',
            'headers' => [
                ['name' => 'id_siswa', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID unik siswa', 'sampleValue' => 'SIS-2026001', 'validationRule' => 'Unik'],
                ['name' => 'nisn', 'type' => 'STRING', 'required' => true, 'description' => 'Nomor Induk Siswa Nasional', 'sampleValue' => '0089123456', 'validationRule' => '10 digit angka'],
                ['name' => 'nama_lengkap', 'type' => 'STRING', 'required' => true, 'description' => 'Nama lengkap peserta didik', 'sampleValue' => 'Muhammad Rizky Pratama', 'validationRule' => 'Wajib diisi'],
                ['name' => 'id_kelas', 'type' => 'STRING', 'required' => true, 'isForeignKey' => true, 'description' => 'Relasi ke KELAS', 'sampleValue' => 'KLS-7A', 'validationRule' => 'Merujuk ke tabel KELAS'],
                ['name' => 'jenis_kelamin', 'type' => 'ENUM', 'required' => true, 'description' => 'Jenis kelamin', 'sampleValue' => 'L', 'validationRule' => 'L atau P'],
                ['name' => 'no_wa_ortu', 'type' => 'STRING', 'required' => false, 'description' => 'WhatsApp orang tua', 'sampleValue' => '081298765432', 'validationRule' => 'Format WA aktif'],
                ['name' => 'status_siswa', 'type' => 'ENUM', 'required' => true, 'description' => 'Status aktif siswa', 'sampleValue' => 'Aktif', 'validationRule' => 'Aktif, Lulus, Pindah']
            ]
        ];
    }

    // Tabungan Transaksi
    if ($isTabungan) {
        $schemas[] = [
            'name' => $formatName('TRANSAKSI_TABUNGAN'),
            'description' => 'Buku mutasi arus transaksi setoran dan penarikan tabungan siswa.',
            'primaryKey' => 'no_transaksi',
            'relations' => 'Relasi id_siswa merujuk ke tabel SISWA, id_petugas merujuk ke USERS.',
            'notes' => 'Saldo mutasi dihitung otomatis atau divalidasi dengan histori sebelumnya.',
            'headers' => [
                ['name' => 'no_transaksi', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'Nomor kuitansi transaksi', 'sampleValue' => 'TRX-TBG-20260320-001', 'validationRule' => 'Unik'],
                ['name' => 'tanggal', 'type' => 'DATE', 'required' => true, 'description' => 'Tanggal transaksi', 'sampleValue' => '2026-03-20', 'validationRule' => 'YYYY-MM-DD'],
                ['name' => 'id_siswa', 'type' => 'STRING', 'required' => true, 'isForeignKey' => true, 'description' => 'ID siswa penabung', 'sampleValue' => 'SIS-2026001', 'validationRule' => 'Tabel SISWA'],
                ['name' => 'jenis_transaksi', 'type' => 'ENUM', 'required' => true, 'description' => 'Jenis mutasi', 'sampleValue' => 'SETOR', 'validationRule' => 'SETOR atau TARIK'],
                ['name' => 'nominal', 'type' => 'CURRENCY', 'required' => true, 'description' => 'Nominal uang rupiah', 'sampleValue' => '50000', 'validationRule' => 'Nominal > 0'],
                ['name' => 'saldo_berjalan', 'type' => 'CURRENCY', 'required' => true, 'description' => 'Saldo akhir siswa setelah transaksi', 'sampleValue' => '350000', 'validationRule' => 'Angka >= 0'],
                ['name' => 'keterangan', 'type' => 'STRING', 'required' => false, 'description' => 'Catatan transaksi', 'sampleValue' => 'Setoran rutin pekanan', 'validationRule' => 'Teks'],
                ['name' => 'id_petugas', 'type' => 'STRING', 'required' => true, 'isForeignKey' => true, 'description' => 'ID petugas penerima', 'sampleValue' => 'USR-001', 'validationRule' => 'Tabel USERS']
            ]
        ];
    }

    // Absensi Siswa
    if ($isAbsensi) {
        $schemas[] = [
            'name' => $formatName('ABSENSI_SISWA'),
            'description' => 'Rekam presensi harian kehadiran siswa lengkap dengan status dan bukti.',
            'primaryKey' => 'id_absensi',
            'relations' => 'Relasi id_siswa merujuk ke SISWA.',
            'notes' => 'Status: Hadir, Izin, Sakit, Alpa.',
            'headers' => [
                ['name' => 'id_absensi', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID absensi harian', 'sampleValue' => 'ABS-20260320-001', 'validationRule' => 'Unik'],
                ['name' => 'tanggal', 'type' => 'DATE', 'required' => true, 'description' => 'Tanggal presensi', 'sampleValue' => '2026-03-20', 'validationRule' => 'YYYY-MM-DD'],
                ['name' => 'id_siswa', 'type' => 'STRING', 'required' => true, 'isForeignKey' => true, 'description' => 'ID siswa', 'sampleValue' => 'SIS-2026001', 'validationRule' => 'Tabel SISWA'],
                ['name' => 'status', 'type' => 'ENUM', 'required' => true, 'description' => 'Status kehadiran', 'sampleValue' => 'Hadir', 'validationRule' => 'Hadir, Izin, Sakit, Alpa'],
                ['name' => 'jam_masuk', 'type' => 'STRING', 'required' => false, 'description' => 'Waktu presensi', 'sampleValue' => '06:45', 'validationRule' => 'Format HH:mm'],
                ['name' => 'keterangan', 'type' => 'STRING', 'required' => false, 'description' => 'Catatan izin/sakit', 'sampleValue' => 'Surat dokter terlampir', 'validationRule' => 'Teks']
            ]
        ];
    }

    // Portal Web & Berita
    if ($isWebPortal) {
        $schemas[] = [
            'name' => $formatName('ARTIKEL_BERITA'),
            'description' => 'Publikasi artikel, berita prestasi, dan liputan kegiatan sekolah di portal publik.',
            'primaryKey' => 'id_artikel',
            'relations' => 'id_penulis ke USERS.',
            'notes' => 'Status tayang: Publish, Draft, Terjadwal.',
            'headers' => [
                ['name' => 'id_artikel', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID artikel', 'sampleValue' => 'ART-001', 'validationRule' => 'Unik'],
                ['name' => 'judul', 'type' => 'STRING', 'required' => true, 'description' => 'Judul berita', 'sampleValue' => 'Siswa Raih Juara 1 OSN', 'validationRule' => 'Teks max 150'],
                ['name' => 'kategori', 'type' => 'ENUM', 'required' => true, 'description' => 'Kategori artikel', 'sampleValue' => 'Prestasi', 'validationRule' => 'Akademik, Prestasi, Berita, PPDB'],
                ['name' => 'isi_konten', 'type' => 'TEXTAREA', 'required' => true, 'description' => 'Konten lengkap berita', 'sampleValue' => 'Rangkaian lomba berjalan lancar...', 'validationRule' => 'Konten teks lengkap'],
                ['name' => 'gambar_cover_url', 'type' => 'URL', 'required' => false, 'description' => 'URL cover gambar', 'sampleValue' => 'https://example.com/cover.jpg', 'validationRule' => 'URL gambar'],
                ['name' => 'status', 'type' => 'ENUM', 'required' => true, 'description' => 'Status publikasi', 'sampleValue' => 'Publish', 'validationRule' => 'Publish, Draft'],
                ['name' => 'tanggal_publish', 'type' => 'DATETIME', 'required' => true, 'description' => 'Waktu publish', 'sampleValue' => '2026-03-20 08:00:00', 'validationRule' => 'YYYY-MM-DD HH:mm:ss']
            ]
        ];
    }

    // Surat Masuk & Keluar
    if ($isSurat) {
        $schemas[] = [
            'name' => $formatName('SURAT_MASUK'),
            'description' => 'Agenda pencatatan surat masuk, nomor agenda, asal instansi, dan link file.',
            'primaryKey' => 'id_surat',
            'relations' => 'Direferensikan oleh lembar disposisi.',
            'notes' => 'Dokumen fisik dipindai dan disimpan di Drive.',
            'headers' => [
                ['name' => 'id_surat', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID surat masuk', 'sampleValue' => 'SM-2026-001', 'validationRule' => 'Unik'],
                ['name' => 'nomor_surat', 'type' => 'STRING', 'required' => true, 'description' => 'Nomor resmi surat pengirim', 'sampleValue' => '005/DISDIK/III/2026', 'validationRule' => 'Wajib diisi'],
                ['name' => 'pengirim', 'type' => 'STRING', 'required' => true, 'description' => 'Instansi / pihak pengirim', 'sampleValue' => 'Dinas Pendidikan', 'validationRule' => 'Teks'],
                ['name' => 'perihal', 'type' => 'STRING', 'required' => true, 'description' => 'Perihal inti surat', 'sampleValue' => 'Undangan Rapat Koordinasi', 'validationRule' => 'Teks'],
                ['name' => 'tanggal_surat', 'type' => 'DATE', 'required' => true, 'description' => 'Tanggal pada surat', 'sampleValue' => '2026-03-18', 'validationRule' => 'YYYY-MM-DD'],
                ['name' => 'tanggal_terima', 'type' => 'DATE', 'required' => true, 'description' => 'Tanggal diterima', 'sampleValue' => '2026-03-20', 'validationRule' => 'YYYY-MM-DD'],
                ['name' => 'url_dokumen', 'type' => 'URL', 'required' => false, 'description' => 'Link scan file di Google Drive', 'sampleValue' => 'https://drive.google.com/file/d/...', 'validationRule' => 'URL Drive']
            ]
        ];
    }

    // Kas Keuangan Organisasi
    if ($isKas && !$isTabungan) {
        $schemas[] = [
            'name' => $formatName('TRANSAKSI_KAS'),
            'description' => 'Buku kas umum pencatatan penerimaan dan pengeluaran dana operasional.',
            'primaryKey' => 'id_kas',
            'relations' => 'id_petugas ke USERS.',
            'notes' => 'Menghitung saldo kas riil secara otomatis.',
            'headers' => [
                ['name' => 'id_kas', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID transaksi kas', 'sampleValue' => 'KAS-202603-001', 'validationRule' => 'Unik'],
                ['name' => 'tanggal', 'type' => 'DATE', 'required' => true, 'description' => 'Tanggal kas', 'sampleValue' => '2026-03-20', 'validationRule' => 'YYYY-MM-DD'],
                ['name' => 'tipe', 'type' => 'ENUM', 'required' => true, 'description' => 'Tipe mutasi kas', 'sampleValue' => 'MASUK', 'validationRule' => 'MASUK atau KELUAR'],
                ['name' => 'kategori', 'type' => 'STRING', 'required' => true, 'description' => 'Kategori pos kas', 'sampleValue' => 'Iuran Warga', 'validationRule' => 'Pilihan pos kas'],
                ['name' => 'uraian', 'type' => 'STRING', 'required' => true, 'description' => 'Keterangan transaksi', 'sampleValue' => 'Iuran keamanan Maret 2026', 'validationRule' => 'Teks'],
                ['name' => 'nominal', 'type' => 'CURRENCY', 'required' => true, 'description' => 'Jumlah rupiah', 'sampleValue' => '1500000', 'validationRule' => 'Nominal > 0'],
                ['name' => 'bukti_nota_url', 'type' => 'URL', 'required' => false, 'description' => 'Foto bukti nota / struk', 'sampleValue' => 'https://drive.google.com/...', 'validationRule' => 'URL Gambar']
            ]
        ];
    }

    // Default Fallback Sheet jika belum ada tabel transaksi
    if (count($schemas) === 1) {
        $schemas[] = [
            'name' => $formatName('DATA_UTAMA'),
            'description' => 'Master data operasional utama entitas aplikasi.',
            'primaryKey' => 'id_data',
            'relations' => 'Terkoneksi dengan user pembuat di tabel USERS.',
            'notes' => 'Tabel utama untuk pencatatan dan pelaporan.',
            'headers' => [
                ['name' => 'id_data', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID record', 'sampleValue' => 'REC-001', 'validationRule' => 'Unik'],
                ['name' => 'kode', 'type' => 'STRING', 'required' => true, 'description' => 'Kode unik entitas', 'sampleValue' => 'KD-01', 'validationRule' => 'Wajib diisi'],
                ['name' => 'nama_item', 'type' => 'STRING', 'required' => true, 'description' => 'Nama item / transaksi', 'sampleValue' => 'Contoh Catatan Operasional', 'validationRule' => 'Teks'],
                ['name' => 'kategori', 'type' => 'STRING', 'required' => true, 'description' => 'Kategori data', 'sampleValue' => 'Umum', 'validationRule' => 'Teks'],
                ['name' => 'status', 'type' => 'ENUM', 'required' => true, 'description' => 'Status record', 'sampleValue' => 'Aktif', 'validationRule' => 'Aktif, Nonaktif'],
                ['name' => 'keterangan', 'type' => 'TEXTAREA', 'required' => false, 'description' => 'Catatan pendukung', 'sampleValue' => 'Keterangan data...', 'validationRule' => 'Teks'],
                ['name' => 'created_at', 'type' => 'DATETIME', 'required' => true, 'description' => 'Waktu dibuat', 'sampleValue' => '2026-03-20 08:00:00', 'validationRule' => 'YYYY-MM-DD HH:mm:ss']
            ]
        ];
    }

    // PENGATURAN_APLIKASI Sheet
    $schemas[] = [
        'name' => $formatName('PENGATURAN_APLIKASI'),
        'description' => 'Menyimpan konfigurasi parameter nama instansi, logo, dan preferensi aplikasi.',
        'primaryKey' => 'kunci_pengaturan',
        'relations' => 'Dibaca oleh fungsi inisialisasi aplikasi saat pertama dimuat.',
        'notes' => 'Format key-value berpasangan.',
        'headers' => [
            ['name' => 'kunci_pengaturan', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'Kunci parameter', 'sampleValue' => 'NAMA_INSTANSI', 'validationRule' => 'Unik'],
            ['name' => 'nilai_pengaturan', 'type' => 'STRING', 'required' => true, 'description' => 'Nilai konfigurasi', 'sampleValue' => 'SMAN 1 Unggulan DiengMedia', 'validationRule' => 'Wajib diisi'],
            ['name' => 'keterangan', 'type' => 'STRING', 'required' => false, 'description' => 'Deskripsi setting', 'sampleValue' => 'Nama instansi di kop surat', 'validationRule' => 'Teks']
        ]
    ];

    // AUDIT_LOG Sheet
    $schemas[] = [
        'name' => $formatName('AUDIT_LOG'),
        'description' => 'Mencatat riwayat aktivitas login, penambahan data, update, dan penghapusan data penting.',
        'primaryKey' => 'id_log',
        'relations' => 'Kolom id_user merujuk ke tabel USERS.',
        'notes' => 'Tabel append-only (hanya tambah data, tidak boleh diedit atau dihapus manual).',
        'headers' => [
            ['name' => 'id_log', 'type' => 'STRING', 'required' => true, 'isPrimaryKey' => true, 'description' => 'ID log aktivitas', 'sampleValue' => 'LOG-20260320-001', 'validationRule' => 'Unik'],
            ['name' => 'waktu', 'type' => 'DATETIME', 'required' => true, 'description' => 'Waktu presisi eksekusi', 'sampleValue' => '2026-03-20 08:15:32', 'validationRule' => 'YYYY-MM-DD HH:mm:ss'],
            ['name' => 'id_user', 'type' => 'STRING', 'required' => true, 'description' => 'ID pengguna pelaksana', 'sampleValue' => 'USR-001', 'validationRule' => 'Tabel USERS'],
            ['name' => 'aksi', 'type' => 'STRING', 'required' => true, 'description' => 'Jenis tindakan', 'sampleValue' => 'TAMBAH_DATA', 'validationRule' => 'LOGIN, TAMBAH, EDIT, HAPUS'],
            ['name' => 'rincian', 'type' => 'STRING', 'required' => true, 'description' => 'Rincian aksi yang dijalankan', 'sampleValue' => 'Menambahkan data baru dengan ID: SIS-2026001', 'validationRule' => 'Teks log lengkap'],
            ['name' => 'ip_address', 'type' => 'STRING', 'required' => false, 'description' => 'IP jaringan pengguna', 'sampleValue' => '192.168.1.100', 'validationRule' => 'Alamat IP']
        ]
    ];

    return $schemas;
}
